# Stack · Rust

## Detection signature

Any of these is a positive Rust signal:

- `Cargo.toml` in repo root or subdirectory (workspace)
- `Cargo.lock` (application vs library indicator — libraries typically gitignore it)
- `rust-toolchain.toml` or `rust-toolchain` (pinned toolchain)
- `src/lib.rs` (library) or `src/main.rs` (binary)
- Workspace: root `Cargo.toml` with `[workspace]` and no `[package]`

Strong signal: `Cargo.toml`. Confirm crate name with `cargo metadata --no-deps --format-version=1 | jq -r '.packages[].name'`.

## Method table

| Method | Tool | Command | Tier | Counter-metric |
|---|---|---|---|---|
| Compile check | `cargo check` | `cargo check --all-targets --all-features` | T0 | No `#[cfg(any())]` disabling compilation of a whole module |
| Lint | `cargo clippy` | `cargo clippy --all-targets --all-features -- -D warnings` | T0 | No new `#[allow(clippy::...)]` without a linked issue and comment |
| Format check | `rustfmt` | `cargo fmt --all -- --check` | T0 | Zero drift; `rustfmt.toml` versioned |
| Unit + integration tests | `cargo test` | `cargo test --all-features --workspace` | T0/T1 | `cargo test --release` also passes (catches debug-only assumptions) |
| Coverage | [`cargo-llvm-cov`](https://github.com/taiki-e/cargo-llvm-cov) or [`cargo-tarpaulin`](https://github.com/xd009642/tarpaulin) | `cargo llvm-cov --workspace --lcov --output-path lcov.info` | T1 | Mutation score on changed crates via `cargo-mutants` |
| Snapshot / golden | [`insta`](https://insta.rs) | `INSTA_UPDATE=no cargo test` (fail on drift); refresh via `cargo insta review` | T1 | Snapshot diffs reviewed, never `cargo insta accept` in CI |
| Property-based | [`proptest`](https://proptest-rs.github.io/proptest/) or [`quickcheck`](https://github.com/BurntSushi/quickcheck) | Test uses `proptest! { |(x in any::<u32>())| { ... } }` | T2 | Shrinker output committed as a regression seed |
| Bench + regression | [`criterion`](https://bheisler.github.io/criterion.rs/book/) | `cargo bench -- --save-baseline before` … `cargo bench -- --baseline before` | T2 | `p < 0.05` for regression claims; realistic fixture |
| UB / memory model | [`miri`](https://github.com/rust-lang/miri) | `cargo +nightly miri test --workspace` | T2 | Every `unsafe` block has a `SAFETY:` comment (clippy `undocumented_unsafe_blocks`) |
| Fuzz | [`cargo-fuzz`](https://rust-fuzz.github.io/book/cargo-fuzz.html) (libFuzzer) or [`afl.rs`](https://github.com/rust-fuzz/afl.rs) | `cargo +nightly fuzz run <target> -- -max_total_time=60` | T3 | Corpus committed under `fuzz/corpus/`; crashes become unit tests |
| Mutation | [`cargo-mutants`](https://mutants.rs) | `cargo mutants --workspace --in-place --timeout 60` | T3 | Surviving mutants triaged; equivalent list in `.mutants-allow` |
| Vulnerability scan | [`cargo-audit`](https://github.com/rustsec/rustsec/tree/main/cargo-audit) | `cargo audit --deny warnings` | T1 | Every advisory ignore has a `Cargo.lock`-anchored rationale in `.cargo/audit.toml` |
| Supply-chain | [`cargo-deny`](https://embarkstudios.github.io/cargo-deny/) | `cargo deny check` | T1 | `deny.toml` reviewed on every dependency PR |
| Doc build | `cargo doc` | `RUSTDOCFLAGS="-D warnings" cargo doc --no-deps --all-features` | T1 | No broken intradoc links; every public API has an example |
| Long-run soundness | `miri` under stress | `MIRIFLAGS="-Zmiri-strict-provenance" cargo +nightly miri test` | T2 | Runs weekly on CI, not per-PR |

## Exact commands the harness scaffolds

Minimal set (any Rust repo):

```sh
cargo check --all-targets --all-features
cargo clippy --all-targets --all-features -- -D warnings
cargo fmt --all -- --check
cargo test --all-features --workspace
```

Recommended additions (proposed via ask_user):

```sh
cargo llvm-cov --workspace --lcov --output-path lcov.info
cargo audit --deny warnings
cargo deny check
RUSTDOCFLAGS="-D warnings" cargo doc --no-deps --all-features
```

## Counter-metric pairings (summary)

| Gate | Primary claim | Counter that must also hold |
|---|---|---|
| Compile clean | `cargo check` exit 0 | No `#[cfg(any())]` gate hiding broken code |
| Tests pass | `cargo test` exit 0 | `cargo test --release` also passes (no debug-only asserts leaking behavior) |
| Coverage ≥ threshold | `cargo llvm-cov` shows N% | `cargo mutants` on changed crates ≥ M% mutation score |
| Clippy clean | `cargo clippy -- -D warnings` exit 0 | No new `#[allow]` without linked issue |
| `unsafe` used | Compiles under normal test | `cargo miri test` clean; every `unsafe` block has `SAFETY:` comment |
| Fuzz clean | `cargo fuzz run` no crashes | Every historical crash promoted to a unit test in `tests/regression/` |
| No vulns | `cargo audit` clean | Every advisory ignore documents a specific version-pin rationale |

## Known gotchas

- **`-D warnings` under nightly**: clippy on nightly can add new lints overnight, breaking green CI. Pin the toolchain in `rust-toolchain.toml` and update in a dedicated PR.
- **`cargo test --release`**: debug builds enable `debug_assertions!`. Production release builds skip them. Running tests in release mode catches assumptions that were "assured" only by debug asserts.
- **Feature flag combinatorics**: `--all-features` masks feature-gate bugs (feature A alone breaks, but A+B works). Consider `cargo hack --feature-powerset check` for critical crates.
- **`insta` in CI**: `cargo insta accept` in CI silently rewrites snapshots. Set `INSTA_UPDATE=no` in CI env; use `cargo insta review` locally.
- **`cargo-mutants` speed**: mutating a full workspace takes hours. Restrict to changed files: `cargo mutants --file $(git diff --name-only | grep '\.rs$')`.
- **`miri` unsupported crates**: FFI, some proc-macros, and `std::os` calls are unsupported. Use `#[cfg(miri)]` to skip; do not disable miri wholesale.
- **`proptest` shrinker fatigue**: default 256 cases can miss rare failures. For high-value invariants, bump `ProptestConfig::default().cases = 4096` on the specific test; commit the seed of any failure as a regression.
- **`cargo fuzz` requires nightly**: pin nightly in a separate `rust-toolchain.toml` under `fuzz/` to avoid forcing whole-repo nightly.
- **`Cargo.lock` in libraries**: usually gitignored, but committing lets `cargo audit` gate a reproducible dep tree. Decide once per repo and document.
- **`build.rs` invalidation**: a `build.rs` that reads env vars without declaring `cargo:rerun-if-env-changed` breaks incremental builds. Any harness that runs `cargo check` twice for baseline vs candidate must clear the target dir.

## Method → tier map

```
T0: cargo check, clippy -D warnings, fmt --check, cargo test (unit)
T1: coverage (llvm-cov / tarpaulin), snapshot (insta), audit, deny, doc build with warnings-as-errors
T2: proptest / quickcheck, criterion benches, miri
T3: cargo fuzz, cargo-mutants
T4: (no Rust-specific; use language-agnostic — record/replay via rr on Linux for stateful bugs)
T5: differential (custom); formal via Kani / Prusti / Creusot for critical subsets
```
