# MiniPoly Artifact Requirements

## Hardware

- CPU: 64-bit x86. An ARM64 build has not been tested for this version.
- Memory: 4 GB for running the image, 8 GB recommended for building it
- Storage: 10 GB of free space for the build. The image itself takes about 3 GB.
- No GPU or other special hardware

Performance depends on the CPU, host load, and Docker resource limits. Run RQ3
on an otherwise idle machine, and never under CPU emulation. To check which
architecture an image has:

```sh
docker image inspect minipoly:artifact --format '{{.Os}}/{{.Architecture}}'
```

## Software

- Docker Engine 24 or newer, or a current Docker Desktop release
- A POSIX-compatible shell for the documented commands

Nothing else is needed on the host. The image contains:

- Node.js 26.15.1
- OpenJDK 17 (JRE)
- core-js 3.47.0 for RQ1–RQ3, RQ5, and RQ6
- core-js 3.52.0 for RQ4
- the es-shims packages pinned in `package.json`
- the ECMA-262 and Test262 versions selected by `config/presets.yaml`

The build stage uses sbt 1.10.11 and Scala 3.9.0 to compile ESMeta. The
`Dockerfile`, `package-lock.json`, and `esmeta-minipoly/build.sbt` are the
machine-readable dependency descriptions.

## Network

The smoke test, RQ1–RQ4, and RQ6 need no network, and the documented commands
use `--network none` to show this. In RQ5, four unmodified tests of Axios 1.7.9
contact `www.google.com` and `postman-echo.com`. Without network access these
four tests fail for every implementation, including Native.

Building the image from source needs internet access to download base images,
Java, Scala, and npm dependencies, and the RQ5 libraries.

No credentials, API keys, or commercial services are used.

## Expected duration

Times on our server, except for the smoke test and RQ2, which we timed on a
workstation:

| Mode | Time |
|---|---|
| `smoke` | under 1 minute |
| `rq1` | about 10 minutes |
| `rq2` | under 1 minute |
| `rq3` | 1 to 2 hours |
| `rq4` | about 1 minute |
| `rq5` | about 10 minutes |
| `rq6` | about 20 minutes |

Every mode prints its progress.
