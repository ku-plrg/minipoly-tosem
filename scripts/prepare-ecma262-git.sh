#!/usr/bin/env sh
set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
PROJECT_ROOT=$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)
ESMETA_DIR="${1:-$PROJECT_ROOT/esmeta-minipoly}"
ECMA262_DIR="$ESMETA_DIR/ecma262"
BUNDLE="$ESMETA_DIR/ecma262.bundle"
DEFAULT_REF="${ECMA262_CHECKOUT:-es2026}"

if [ ! -d "$ECMA262_DIR" ]; then
  echo "missing ECMA-262 working tree: $ECMA262_DIR" >&2
  exit 1
fi

if [ ! -f "$BUNDLE" ]; then
  echo "missing ECMA-262 git bundle: $BUNDLE" >&2
  exit 1
fi

is_ecma262_repo() {
  [ -e "$ECMA262_DIR/.git" ] &&
    [ "$(git -C "$ECMA262_DIR" rev-parse --show-toplevel 2>/dev/null || true)" = "$ECMA262_DIR" ]
}

if [ -e "$ECMA262_DIR/.git" ] && ! is_ecma262_repo; then
  echo "invalid ECMA-262 git metadata: $ECMA262_DIR/.git" >&2
  exit 1
fi

initialized=0
if ! is_ecma262_repo; then
  git -C "$ECMA262_DIR" init -q
  # HEAD must not point at a branch the bundle provides (e.g. master with
  # git's default init.defaultBranch), or the fetch below is refused on
  # non-bare repos. Park it on a name the bundle never contains; the final
  # checkout detaches HEAD, so this unborn branch never materializes.
  git -C "$ECMA262_DIR" symbolic-ref HEAD refs/heads/_bundle_init
  initialized=1
fi

if ! git -C "$ECMA262_DIR" show-ref --verify -q refs/tags/es2025 ||
   ! git -C "$ECMA262_DIR" show-ref --verify -q refs/tags/0e14b03 ||
   ! git -C "$ECMA262_DIR" show-ref --verify -q refs/tags/es2026 ||
   ! git -C "$ECMA262_DIR" show-ref --verify -q refs/tags/es2026-proposals; then
  git -C "$ECMA262_DIR" fetch -q "$BUNDLE" \
    '+refs/heads/*:refs/heads/*' \
    '+refs/tags/*:refs/tags/*'
fi

if [ "$initialized" -eq 1 ]; then
  git -C "$ECMA262_DIR" checkout -q -f "$DEFAULT_REF"
fi

echo "ECMA-262 git metadata is ready: $ECMA262_DIR"
