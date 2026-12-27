# rust-borrow-checker-hello

A small, hands-on playground for learning the Rust borrow checker. Every lesson
compiles and runs as-is, and contains `TRY THIS` comments: uncomment a line,
rebuild, and read the compiler error. The expected error code is written next
to each one, so you can look it up with `rustc --explain E0502`.

## Setup

No system-wide Rust install needed:

```sh
nix develop        # or: direnv allow
```

## Lessons

| Example | Topic |
|---------|-------|
| `01_ownership_move` | One owner per value, moves vs `Copy`, `clone()` |
| `02_shared_borrows` | `&T`: many readers at once |
| `03_mutable_borrows` | `&mut T` and the core rule: aliasing XOR mutation |
| `04_nll_borrow_scopes` | A borrow ends at its last use (non-lexical lifetimes) |
| `05_lifetimes_functions` | `'a` in signatures, elision, dangling references |
| `06_lifetimes_structs` | Structs that hold references, and when to own instead |
| `07_classic_fights` | Iterating while mutating, `split_at_mut`, two-phase borrows, closures, threads |

```sh
cargo run --example 01_ownership_move
```

## Compiler-verified failures

`src/lib.rs` holds the broken snippets as `compile_fail` doctests. `cargo test`
passes only if each one is still rejected with the stated error code. Edit one
until it compiles and its test turns red: that means you fixed it.

```sh
cargo test --doc
```

## The rules in one place

1. Each value has exactly one owner. When the owner goes out of scope, the value is dropped.
2. Assigning or passing a non-`Copy` value moves it; the old name can no longer be used.
3. At any moment you may have either many `&T` or one `&mut T` to a value, never both.
4. A borrow lasts until its last use, not until the end of the block.
5. A reference can never outlive the value it points to. Lifetimes are names for that constraint, not a way to extend it.

## Useful commands

```sh
rustc --explain E0499    # full explanation of any error code
cargo clippy --all-targets
```
