# Changelog

All notable changes to the Live Layer Protocol. Versions follow [VERSIONING.md](VERSIONING.md): `0.x` until the spec is stable, patch bumps for small changes.

## [Unreleased]

## [0.1.0] - 2026-11-28

First numbered release. Spec: LLP 0.1. Manifests: `"llp": 1`. Everything below was built before versions were numbered.

### Versioning
- VERSIONING.md, this changelog, a version number at the top of SPEC.md and a Versions section (section 15), `tools/version.mjs check` in `npm test`, and a `release` workflow that tags and publishes a GitHub Release when a new version reaches main.

### Protocol and hosts
- The spec, host core, publisher, local service, layers and tests; the AI publishing loop; a time- and memory-limited worker per layer.
- Fleet operations: channels, percentage rollouts, convergence, key rotation (#4).
- Server and edge host: one signed stream, server slots for shared data, secrets and heavy compute (#3, #5).
- Red-team review (#8) and its fixes: fail closed without keys, app pinning, version ranges (#9); durable server state (#10); fleet host authentication (#11); per-slot key rules (#12); safer reverts and size limits (#13); declared capabilities and read rules (#14); protocol version, key custody, effect records (#15); service, pairing and fleet trust hardening (#16).
- A second, independent host in Go and the shared conformance suite (#17).
- Release channels on the server host, per-person export and erase, encryption at rest (#18).
- Text typed into a field survives a swap in flight (#34).

### Evidence and docs
- Shipping-speed benchmark (#1), case studies of five outages (#7), the handoff model backend (#6).
- Demo GIF and clips recorded from real runs (#19 to #24), the "How LLP works" diagram (#25 to #29).
- Apache-2.0 and public release (#30), the research paper (#31) and its citation (#32, #33), links to FLOW (#35, #36), CI on push and pull requests (#37), README tidy (#38).

[Unreleased]: https://github.com/nik190799/live-layer-protocol/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/nik190799/live-layer-protocol/releases/tag/v0.1.0
