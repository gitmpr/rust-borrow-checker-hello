# rust-borrow-checker-hello

An interactive playbook for learning the Rust borrow checker, built with
[mdBook](https://rust-lang.github.io/mdBook/). Every code block in the book is
editable in the browser and has a Run button that compiles it on the official Rust
Playground, so you can read, run, break, and fix code without leaving the page.

Each chapter shows a working program, then one or more "Break it" blocks that
fail with a specific compiler error, then a "Fix it" challenge.

## Usage

```sh
nix develop          # or: direnv allow
mdbook serve --open  # http://localhost:3000, reloads when you edit src/*.md
```

The Run button needs internet access: code is sent to play.rust-lang.org.

## Chapters

1. Ownership and moves
2. Shared borrows (`&T`)
3. Mutable borrows (`&mut T`): aliasing XOR mutation
4. A borrow ends at its last use (non-lexical lifetimes)
5. Lifetimes in functions
6. Lifetimes in structs
7. Classic fights: iterating while mutating, `split_at_mut`, two-phase borrows, closures, threads

Plus a cheat sheet of the rules and error codes.

## Verifying the book

```sh
mdbook test                          # working blocks compile, compile_fail blocks fail
python3 scripts/check_error_codes.py # compile_fail blocks fail with the stated error code
```

Stable rustdoc ignores the error code in `compile_fail,E0502`, which is why the
second check exists.

## Theme tweaks

- `theme/wide.css` widens the text column (mdBook defaults to 750px).
- `theme/rustc-output.js` colors compiler errors in the Run output the way rustc does
  in a terminal, and links error codes to their documentation. The Playground API only
  returns plain text ([rust-playground#900](https://github.com/rust-lang/rust-playground/issues/900)),
  so the colors are recreated client side.
