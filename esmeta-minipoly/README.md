# ESMeta with MiniPoly

A copy of [ESMeta](https://github.com/es-meta/esmeta) extended with the MiniPoly
polyfill generator. `VENDORED` records the source revision. The artifact uses
only the `gen-poly` command and the specification extraction it builds on. The
other ESMeta commands are included but not used.

## Where to look

| Path | Contents |
|---|---|
| `src/main/scala/esmeta/es/util/polyfill/` | Generator: translation, completion analysis, state-machine lowering, rewrite rules, and packaging |
| `src/main/resources/polyfill/blacklist.yaml` | Abstract operations that are not generated |
| `src/main/resources/polyfill/rules/` | Rewrite rules |
| `src/main/resources/polyfill/runtime/` | Manually written abstract operations and the runtime library |
| `ecma262/`, `ecma262.bundle` | ECMA-262 sources and a git bundle with the needed versions |

## Running it

The Docker image compiles ESMeta and runs it, so nothing has to be built by hand.
To run the generator alone:

```sh
docker run --rm --network none minipoly:artifact sh -c \
  'cd esmeta && bin/esmeta gen-poly -extract:target=es2026 -gen-poly:out=/tmp/out -silent && ls /tmp/out'
```

| Option | Meaning |
|---|---|
| `-extract:target=<version>` | `es2026` or `es2026-proposals` |
| `-gen-poly:out=<dir>` | Output directory |
| `-gen-poly:opt` | Apply the rewrite rules |
| `-gen-poly:no-sm` | Disable the state-machine lowering (RQ6) |

To build it outside Docker, use JDK 17 and sbt. Run
`../scripts/prepare-ecma262-git.sh`, set `ESMETA_HOME` to this directory, and run
`sbt assembly`, which writes `bin/esmeta`.

## License

BSD 3-Clause, see `LICENSE.md`.
