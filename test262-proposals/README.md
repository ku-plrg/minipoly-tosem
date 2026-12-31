# Test262 for RQ4 (proposals)

A subset of [Test262](https://github.com/tc39/test262) at commit
`b0f0d0972a66d8d35665c16edba725889faef15b` (2026-12-04): the harness and the
tests of the proposals RQ4 evaluates, which the main vendored copy (`test262/`)
predates or covers only partly.

- Joint Iteration: `test/built-ins/Iterator/{zip,zipKeyed}`
- Iterator Chunking: `test/built-ins/Iterator/prototype/{chunks,windows}`
- Await Dictionary: `test/built-ins/Promise/{allKeyed,allSettledKeyed}`

The PROPOSALS preset (`config/presets.yaml`) runs against this directory; all
other experiments use `test262/`.
