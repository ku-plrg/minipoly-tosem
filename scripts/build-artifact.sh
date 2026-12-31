#!/usr/bin/env bash
# Build the self-contained minipoly artifact image and (optionally) export it as
# a gzipped tarball for submission.
#
#   scripts/build-artifact.sh            # build image  minipoly:artifact
#   scripts/build-artifact.sh --save     # build + save minipoly-artifact.tar.gz
set -euo pipefail
cd "$(dirname "$0")/.."

IMAGE="minipoly:artifact"

# the image bakes in the prebuilt trimmed-ESMeta assembly; build it if missing
sh scripts/prepare-ecma262-git.sh

if [ ! -f esmeta-minipoly/bin/esmeta ]; then
  echo ">> building esmeta assembly (esmeta-minipoly/bin/esmeta) ..."
  ( cd esmeta-minipoly && ESMETA_HOME="$PWD" sbt -batch assembly )
fi

echo ">> docker build -t $IMAGE ."
docker build -t "$IMAGE" .

if [ "${1:-}" = "--save" ]; then
  echo ">> exporting minipoly-artifact.tar.gz ..."
  docker save "$IMAGE" | gzip > minipoly-artifact.tar.gz
  ls -lh minipoly-artifact.tar.gz
fi

echo ">> done. run with:  docker run --rm $IMAGE"
