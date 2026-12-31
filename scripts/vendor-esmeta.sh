#!/usr/bin/env bash
# Vendor ESMeta (the minipoly-ext fork) into esmeta-minipoly/.
#
#   scripts/vendor-esmeta.sh                 # working tree of ../minipoly-ext
#   scripts/vendor-esmeta.sh -r feat-compl-typing   # a committed ref instead
#   scripts/vendor-esmeta.sh -n              # dry run: list what would change
#   scripts/vendor-esmeta.sh --build         # also rebuild esmeta-minipoly/bin/esmeta
#
# Options:
#   -s DIR    source checkout (default: $MINIPOLY_EXT, else ../minipoly-ext)
#   -r REF    vendor REF via `git archive` instead of the working tree. The
#             working tree mode takes tracked files as they are on disk plus
#             untracked files that are not ignored, so uncommitted work is
#             vendored too.
#   -n        dry run
#   --build   rebuild the local assembly (sbt assembly). The Docker image
#             compiles its own assembly, so this matters for local runs only.
#
# What is mirrored (files missing from the source are deleted here):
#   src/main/, build.sbt, .jvmopts, .scalafmt.conf,
#   project/build.properties, project/plugins.sbt
#
# What is kept as the artifact's own:
#   src/main/resources/manuals/bugfix/  patches are keyed by ECMA-262 commit,
#     and the artifact's spec commits (ecma262.bundle) differ from the fork's.
#     A source patch is copied only when its commit is in the artifact's
#     ecma262 repository; a patch both sides have is reported if they differ.
#   README.md, LICENSE.md, ecma262/, ecma262.bundle, bin/
#
# Provenance is written to esmeta-minipoly/VENDORED.
set -euo pipefail

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
DEST="$ROOT/esmeta-minipoly"
SRC="${MINIPOLY_EXT:-$ROOT/../minipoly-ext}"
REF=""
DRY=0
BUILD=0

while [ $# -gt 0 ]; do
  case "$1" in
    -s) SRC="$2"; shift 2 ;;
    -r) REF="$2"; shift 2 ;;
    -n) DRY=1; shift ;;
    --build) BUILD=1; shift ;;
    -h|--help) sed -n '2,32p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "unknown option: $1" >&2; exit 2 ;;
  esac
done

SRC=$(CDPATH= cd -- "$SRC" && pwd)
git -C "$SRC" rev-parse --git-dir >/dev/null 2>&1 || { echo "not a git checkout: $SRC" >&2; exit 1; }
[ -f "$SRC/build.sbt" ] && [ -d "$SRC/src/main/scala/esmeta" ] || { echo "not an ESMeta checkout: $SRC" >&2; exit 1; }

BUGFIX=src/main/resources/manuals/bugfix
FILES=(build.sbt .jvmopts .scalafmt.conf project/build.properties project/plugins.sbt)

# ---- stage a clean copy of the source --------------------------------------
STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT

if [ -n "$REF" ]; then
  COMMIT=$(git -C "$SRC" rev-parse --verify "$REF^{commit}")
  git -C "$SRC" archive "$COMMIT" -- src/main "${FILES[@]}" | tar -x -C "$STAGE"
  DIRTY=""
else
  COMMIT=$(git -C "$SRC" rev-parse HEAD)
  ( cd "$SRC" && git ls-files -z --cached --others --exclude-standard -- src/main "${FILES[@]}" ) |
    ( cd "$SRC" && while IFS= read -r -d '' f; do [ -e "$f" ] && printf '%s\0' "$f"; done ) |
    rsync -a --from0 --files-from=- "$SRC/" "$STAGE/"
  DIRTY=$(git -C "$SRC" status --porcelain -- src/main "${FILES[@]}")
fi

# ---- mirror ------------------------------------------------------------------
RSYNC=(rsync -a --checksum --itemize-changes)
[ "$DRY" -eq 1 ] && RSYNC+=(--dry-run)

echo ">> src/main"
"${RSYNC[@]}" --delete --exclude "/resources/manuals/bugfix/" \
  "$STAGE/src/main/" "$DEST/src/main/" | grep -v '^\.' || true
for f in "${FILES[@]}"; do
  [ -f "$STAGE/$f" ] || { echo "missing in source: $f" >&2; exit 1; }
  "${RSYNC[@]}" "$STAGE/$f" "$DEST/$f" | grep -v '^\.' | sed "s|^|$f: |" || true
done

# ---- bugfix patches ----------------------------------------------------------
echo ">> $BUGFIX"
ECMA="$DEST/ecma262"
for p in "$STAGE/$BUGFIX"/*.patch; do
  [ -e "$p" ] || continue
  name=$(basename "$p"); sha=${name%.patch}
  if [ -f "$DEST/$BUGFIX/$name" ]; then
    cmp -s "$p" "$DEST/$BUGFIX/$name" || echo "   DIFFERS (kept the artifact's): $name"
  elif git -C "$ECMA" cat-file -e "$sha^{commit}" 2>/dev/null; then
    echo "   new: $name"
    [ "$DRY" -eq 1 ] || cp "$p" "$DEST/$BUGFIX/$name"
  else
    echo "   skipped (commit not in the artifact's ecma262): $name"
  fi
done

[ "$DRY" -eq 1 ] && { echo ">> dry run: nothing written"; exit 0; }

# ---- provenance --------------------------------------------------------------
{
  echo "source:  $(git -C "$SRC" remote get-url origin 2>/dev/null || echo unknown)"
  echo "commit:  $COMMIT"
  echo "subject: $(git -C "$SRC" log -1 --format=%s "$COMMIT")"
  echo "date:    $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  if [ -n "$DIRTY" ]; then
    echo "uncommitted changes vendored:"
    printf '%s\n' "$DIRTY" | sed 's/^/  /'
  fi
} > "$DEST/VENDORED"
echo ">> wrote esmeta-minipoly/VENDORED (commit ${COMMIT:0:8}${DIRTY:+, with uncommitted changes})"

# ---- assembly ----------------------------------------------------------------
if [ "$BUILD" -eq 1 ]; then
  echo ">> sbt assembly"
  ( cd "$DEST" && ESMETA_HOME="$PWD" sbt -batch assembly )
elif [ -f "$DEST/bin/esmeta" ]; then
  echo "note: esmeta-minipoly/bin/esmeta is now stale for local runs (rerun with --build)."
  echo "      The Docker image compiles its own; scripts/build-artifact.sh rebuilds the image."
fi

echo ">> summary"
git -C "$ROOT" status --short --untracked-files=all -- esmeta-minipoly/src "${FILES[@]/#/esmeta-minipoly/}" esmeta-minipoly/VENDORED || true

# A vendored file that git ignores would silently miss from commits and clones.
IGNORED=$(git -C "$ROOT" ls-files --others --ignored --exclude-standard -- esmeta-minipoly/src "${FILES[@]/#/esmeta-minipoly/}")
if [ -n "$IGNORED" ]; then
  echo "WARNING: these vendored files are ignored by git and would not be committed:" >&2
  printf '%s\n' "$IGNORED" | sed 's/^/  /' >&2
fi
