# syntax=docker/dockerfile:1
#
# Self-contained artifact image for the *minipoly* paper.
# Build:  docker build -t minipoly:artifact .
# Run:    docker run --rm minipoly:artifact rq1        # (likewise rq2 … rq5)
#         docker run --rm minipoly:artifact            # print usage
# See INSTALL.md for details.

# ---- Stage 1: prune test262 to only what the benchmark evaluates -------------
FROM node:26.15.1-bookworm-slim AS test262-prune
WORKDIR /prep
RUN npm install --no-save js-yaml@4
COPY scripts/prune-test262.js ./scripts/prune-test262.js
COPY src/target-loader.js ./src/target-loader.js
COPY config ./config
COPY test262 ./test262
RUN node scripts/prune-test262.js ./test262 ./config /pruned-test262

# ---- Stage 2: pre-fetch the RQ5 real-world libraries --------------------------
# Clone + npm-install + build the seven RQ5 library suites so the `rq5` mode
# never downloads dependencies at run time. Four unchanged Axios tests still
# contact public DNS/HTTPS endpoints. Native dev-dependencies (e.g. ws's bufferutil)
# compile via node-gyp, so this stage carries python3/make/g++ — keeping that
# toolchain out of the runtime image. Build with `--build-arg RQ5_LIBS=0` to
# skip the vendoring (smaller image; `rq5` then clones/installs online on demand).
FROM node:26.15.1-bookworm-slim AS rq5-libs
ARG RQ5_LIBS=1
RUN apt-get update && apt-get install -y --no-install-recommends \
      git ca-certificates python3 make g++ && \
    rm -rf /var/lib/apt/lists/*
WORKDIR /artifact
RUN npm install --no-save js-yaml@4
COPY config/rq5_libraries.yaml ./config/rq5_libraries.yaml
COPY src/rq5-setup.js ./src/rq5-setup.js
COPY scripts/prepare-rq5-libs.js ./scripts/prepare-rq5-libs.js
RUN mkdir -p rq5/libs && \
    if [ "$RQ5_LIBS" = "1" ]; then node scripts/prepare-rq5-libs.js; fi

# ---- Stage 3: build the trimmed ESMeta assembly ------------------------------
# Compile esmeta-minipoly into the self-contained `bin/esmeta` executable jar.
# The base image pins JDK 17 and sbt 1.10.11 (project/build.properties); sbt
# fetches the Scala version build.sbt names (3.9.0). Dependencies are resolved in a
# separate layer (`sbt update`) so editing Scala sources doesn't re-download the
# whole dependency set on rebuild.
FROM sbtscala/scala-sbt:eclipse-temurin-17.0.15_6_1.10.11_3.3.6 AS esmeta-build
WORKDIR /esmeta
COPY esmeta-minipoly/build.sbt ./build.sbt
COPY esmeta-minipoly/.scalafmt.conf ./.scalafmt.conf
COPY esmeta-minipoly/.jvmopts ./.jvmopts
COPY esmeta-minipoly/project ./project
RUN sbt update
COPY esmeta-minipoly/src ./src
# assembly / assemblyOutputPath in build.sbt writes /esmeta/bin/esmeta
RUN sbt assembly

# ---- Stage 4: runtime -------------------------------------------------------
FROM node:26.15.1-bookworm-slim

# JRE 17 runs the prebuilt esmeta assembly; git resolves ECMA-262 versions;
# patch applies the per-version spec patches (manuals/bugfix/<hash>.patch).
RUN apt-get update && apt-get install -y --no-install-recommends \
      openjdk-17-jre-headless git ca-certificates patch && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /artifact

# --- trimmed ESMeta toolchain, placed at the path the pipeline expects --------
# (ESMeta reads $ESMETA_HOME/src/main/resources and $ESMETA_HOME/ecma262 from
#  the filesystem; the compiled code lives in the self-contained bin/esmeta jar
#  built in the esmeta-build stage above.)
COPY --from=esmeta-build /esmeta/bin/esmeta /artifact/esmeta/bin/esmeta
COPY esmeta-minipoly/src/main/resources    /artifact/esmeta/src/main/resources
COPY esmeta-minipoly/ecma262               /artifact/esmeta/ecma262
COPY esmeta-minipoly/ecma262.bundle        /artifact/esmeta/ecma262.bundle
COPY scripts/prepare-ecma262-git.sh        /artifact/scripts/prepare-ecma262-git.sh
RUN sh /artifact/scripts/prepare-ecma262-git.sh /artifact/esmeta
RUN chmod +x /artifact/esmeta/bin/esmeta
ENV ESMETA_HOME=/artifact/esmeta
ENV ESMETA_CMD=/artifact/esmeta/bin/esmeta

# --- minibench pipeline + node deps ------------------------------------------
COPY package.json package-lock.json ./
# drop the `postinstall` git-submodule hook (content is vendored, no .git here);
# dependency build scripts still run normally.
RUN npm pkg delete scripts.postinstall && npm ci
RUN npm install cross-env mocha
# Pre-vendor the core-js versions used by the presets so experiments need no
# network (run-pipeline.js switches to node_modules/core-js-<version> offline).
RUN npm install --no-save \
      core-js-3.47.0@npm:core-js@3.47.0 \
      core-js-3.52.0@npm:core-js@3.52.0
COPY src ./src
COPY config ./config
COPY scripts ./scripts
COPY test ./test
COPY Dockerfile README.md INSTALL.md REQUIREMENTS.md LICENSE.md THIRD_PARTY-NOTICES.md ./

# --- pruned test262 from stage 1 ---------------------------------------------
COPY --from=test262-prune /pruned-test262 ./test262
# a newer Test262 subset for RQ4 (the PROPOSALS preset)
COPY test262-proposals ./test262-proposals

# --- pre-vendored RQ5 libraries from stage 2 (empty when RQ5_LIBS=0) ----------
COPY --from=rq5-libs /artifact/rq5/libs ./rq5/libs

# git must trust the (root-owned) ecma262 repo used by `extract`
RUN git config --global --add safe.directory '*'

COPY scripts/docker-entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
CMD ["help"]
