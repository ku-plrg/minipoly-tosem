# Third-Party Notices

The root [LICENSE](./LICENSE.md) applies to the original MiniPoly artifact code,
configuration, documentation, and experiments. Components listed below retain
their own copyright notices and license terms; the root license does not
replace them.

| Component | Location in the source artifact | License information |
| --- | --- | --- |
| ESMeta | `esmeta-minipoly/` | `esmeta-minipoly/LICENSE.md` (BSD 3-Clause) |
| ECMA-262 specification sources | `esmeta-minipoly/ecma262/` | `esmeta-minipoly/ecma262/LICENSE.md` (Ecma/TC39 terms) |
| Test262 (subset) | `test262/` | `test262/LICENSE` and notices within that tree |
| Test262 (newer subset for RQ4) | `test262-proposals/` | `test262-proposals/LICENSE` and notices within that tree |
| npm dependencies | `node_modules/` in the container | Each package's `package.json` and bundled license file |
| RQ5 library test suites and dependencies | `rq5/libs/` in the container | Each library/package's bundled license file and metadata |
| Base container and OS packages | Docker image layers | Their upstream licenses and `/usr/share/doc/*/copyright` |

The RQ5 libraries are Lodash, Underscore, Ramda, Axios, Async, Express, and
`ws`, at the exact revisions recorded in `config/rq5_libraries.yaml`. The
JavaScript comparison implementations and build dependencies are pinned in
`package-lock.json` and the `Dockerfile`. These materials are redistributed
only under their respective upstream terms.
