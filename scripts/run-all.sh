#!/usr/bin/env bash
# Run experiments one after another and keep everything they produce.
#
#   scripts/run-all.sh <results-dir> [rq1 rq2 ...]     (default: all six)
#
# For each experiment: <rq>.log, <rq>/output, <rq>/logs, <rq>/environment.json,
# the generated code in <rq>/polyfill (rq1, rq4, rq6), and one line in
# status.txt. Rerunning an experiment replaces its previous results.
# Set IMAGE to use an image other than minipoly:artifact.
set -uo pipefail

IMAGE="${IMAGE:-minipoly:artifact}"
[ $# -ge 1 ] || { sed -n '2,10p' "$0"; exit 2; }
mkdir -p "$1" || exit 1
R=$(cd "$1" && pwd); shift
[ $# -gt 0 ] || set -- rq1 rq2 rq3 rq4 rq5 rq6
for q in "$@"; do
  case "$q" in rq[1-6]) ;; *) echo "unknown experiment: $q" >&2; exit 2 ;; esac
done

IMAGE_ID=$(docker image inspect "$IMAGE" --format '{{.Id}}') || exit 1
HOST_OS=$(. /etc/os-release 2>/dev/null && echo "$PRETTY_NAME")
HOST_DOCKER=$(docker version --format '{{.Server.Version}}')

failed=0
for q in "$@"; do
  if [ -e "$R/$q" ]; then
    # files of an earlier run belong to root, so remove them in a container
    docker run --rm --network none -v "$R:/results" --entrypoint rm "$IMAGE" -rf "/results/$q" || exit 1
  fi
  mkdir -p "$R/$q/output" "$R/$q/logs"
  dir=/artifact; net=(--network none); extra=()
  case "$q" in
    rq5) dir=/artifact/rq5; net=() ;;
    rq1|rq4|rq6) mkdir -p "$R/$q/polyfill"; extra=(-v "$R/$q/polyfill:/artifact/polyfill") ;;
  esac
  docker run --rm --network none -e HOST_OS="$HOST_OS" -e HOST_DOCKER="$HOST_DOCKER" \
    -e HOST_IMAGE_ID="$IMAGE_ID" "$IMAGE" environment > "$R/$q/environment.json"
  echo "$(date '+%F %T') $q started"
  docker run --rm ${net[@]+"${net[@]}"} ${extra[@]+"${extra[@]}"} \
    -v "$R/$q/output:$dir/output" -v "$R/$q/logs:$dir/logs" \
    "$IMAGE" "$q" > "$R/$q.log" 2>&1
  code=$?
  [ $code -eq 0 ] || failed=1
  echo "$q exit $code" >> "$R/status.txt"
  echo "$(date '+%F %T') $q exit $code"
done
exit $failed
