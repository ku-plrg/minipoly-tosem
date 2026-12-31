#!/usr/bin/env bash
# Copy what belongs in the repository from a results directory of run-all.sh.
#
#   scripts/collect-results.sh [--allow-missing-status] <results-dir> [<dest>]
#                                                         (default: results/)
#
# Only experiments that finished with exit code 0 are copied, each replacing its
# previous copy in <dest>. The logs of failed Test262 tests are not copied: they
# repeat the whole test source, and tests/*.tsv has every result and message.
#
# --allow-missing-status also copies experiments without a recorded exit code
# (not run through run-all.sh). Check their logs first. An experiment with a
# recorded failure is never copied.
set -euo pipefail

allow_missing=0
if [ "${1:-}" = --allow-missing-status ]; then allow_missing=1; shift; fi
[ $# -ge 1 ] || { sed -n '2,13p' "$0"; exit 2; }
SRC=$(cd "$1" && pwd)
DEST="${2:-$(cd "$(dirname "$0")/.." && pwd)/results}"
mkdir -p "$DEST"
missing=0

plain() { sed 's/\x1b\[[0-9;]*m//g' "$1"; }

for q in rq1 rq2 rq3 rq4 rq5 rq6; do
  if [ ! -d "$SRC/$q" ]; then echo "$q: not in $SRC, skipped"; missing=1; continue; fi
  status=$(grep "^$q exit " "$SRC/status.txt" 2>/dev/null | tail -1 || true)
  if [ -z "$status" ] && [ $allow_missing = 1 ]; then
    echo "$q: no recorded exit status, copied anyway"
  elif [ "$status" != "$q exit 0" ]; then echo "$q: NOT copied (${status:-no exit status})"; missing=1; continue; fi

  rm -rf "${DEST:?}/$q"
  mkdir -p "$DEST/$q"
  cp -R "$SRC/$q/output/." "$DEST/$q/"
  plain "$SRC/$q.log" > "$DEST/$q/run.txt"
  # the table is the last part of the log
  n=${q#rq}
  sed -n "/^RQ$n:/,\$p" "$DEST/$q/run.txt" > "$DEST/$q/table.txt"
  [ -s "$DEST/$q/table.txt" ] || { echo "$q: no table in the log" >&2; exit 1; }
  if [ -s "$SRC/$q/environment.json" ]; then
    cp "$SRC/$q/environment.json" "$DEST/$q/"
  else
    echo "$q: no environment.json"
  fi
  if [ -d "$SRC/$q/polyfill" ]; then
    case "$q" in
      rq4) name=es2026-proposals ;;
      rq6) name=es2026 ;; # includes the code of rq1, plus minipoly-nosm
      *) name= ;;
    esac
    if [ -n "$name" ]; then
      rm -rf "${DEST:?}/polyfill/$name"
      mkdir -p "$DEST/polyfill/$name"
      cp -R "$SRC/$q/polyfill/." "$DEST/polyfill/$name/"
    fi
  fi
  echo "$q: copied"
done

if [ -d "$SRC/rq1/polyfill" ] && [ -d "$SRC/rq6/polyfill" ]; then
  for c in minipoly minipoly-opt; do
    diff -rq "$SRC/rq1/polyfill/$c" "$SRC/rq6/polyfill/$c" > /dev/null ||
      { echo "WARNING: rq1 and rq6 generated different $c code"; missing=1; }
  done
fi
exit $missing
