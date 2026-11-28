# Versioning

Three things in this repository carry a version. They move separately.

| What | Form | Where it lives | Git tag |
|---|---|---|---|
| The code (JS package and the Go host module) | `MAJOR.MINOR.PATCH`, e.g. `0.1.0` | `package.json` `version` | `v0.1.0` and, for the Go module, `impl/go/v0.1.0` |
| The specification | `MAJOR.MINOR`, e.g. `0.1` | top of [SPEC.md](SPEC.md) | `spec-v0.1` |
| Wire numbers | integers | inside documents: the manifest's `"llp": 1`, keyring numbers | none |

Wire numbers change only when old hosts must refuse new documents. They never change because a version above did.

## The rules

1. **Stay on 0.x.** 1.0 is cut only when the maintainer decides the spec is stable. No amount or size of changes moves a version to 1.0 on its own.
2. **Small changes are patch bumps.** A bug fix, a small improvement, docs, tests, tooling, a refactor: `0.1.0` → `0.1.1`. This is the normal case.
3. **Minor bumps are rare.** `0.1.x` → `0.2.0` only when a new spec version ships (new rules and vectors) or when code built on this package must change to keep working.
4. **Not every pull request is a release.** Changes collect under `## [Unreleased]` in [CHANGELOG.md](CHANGELOG.md). A release is cut when an iteration is worth pinning.
5. **The spec has its own number.** Wording fixes keep it. New or changed rules make it `0.2` and come with new conformance vectors; the existing vectors keep passing.
6. **Hosts prove what they pass.** The JavaScript host and the Go host (`impl/go`) both run the shared vectors in `conformance/` (see [docs/CONFORMANCE.md](docs/CONFORMANCE.md)).

## Cutting a release

1. Move the `Unreleased` notes in CHANGELOG.md under a new heading `## [0.1.1] - YYYY-MM-DD`.
2. `npm version patch --no-git-tag-version` (or `minor`, rarely) to set the same number in `package.json` and `package-lock.json`.
3. Open a pull request; `npm test` checks that the version, the changelog and the spec number agree (`tools/version.mjs check`).
4. Merge. The `release` workflow sees a version with no tag yet, tags the merge commit `v0.1.1` and `impl/go/v0.1.1`, tags `spec-v<spec>` if that spec version is new, and publishes a GitHub Release whose notes are that version's changelog section.

## Going back to an iteration

```
git checkout v0.1.0
npm ci && npm test
```

Projects built on LLP, such as [FLOW](https://github.com/nik190799/flow), can pin a release tag or a commit.
