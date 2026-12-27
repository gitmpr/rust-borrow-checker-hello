# rust-borrow-checker-hello

Read it online: https://gitmpr.github.io/rust-borrow-checker-hello/

An interactive book for learning the Rust borrow checker, built with
[mdBook](https://rust-lang.github.io/mdBook/). Every code block in the book is
editable in the browser and has a Run button that compiles it on the official Rust
Playground, so you can read, run, break, and fix code without leaving the page.

Each chapter shows a working program, then one or more "Break it" blocks that
fail with a specific compiler error. Fix tabs above each broken block load a
solution and run it, and the change against the broken code is highlighted in the
editor and in a diff panel.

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
python3 scripts/check_error_codes.py # stated error codes, and fix block placement/labels
```

Stable rustdoc ignores the error code in `compile_fail,E0502`, which is why the
second check exists.

## Writing a fix

Put a `rust,fix` block directly after a `compile_fail` block. The first line is the
tab label, and it is removed from the code shown:

````markdown
```rust,fix
// fix: clone
fn main() { /* fixed code */ }
```
````

`mdbook test` compiles every fix, so a fix that doesn't actually fix the error
fails the build.

## Theme tweaks

- `theme/wide.css` widens the text column (mdBook defaults to 750px).
- `theme/rustc-output.js` colors compiler errors in the Run output the way rustc does
  in a terminal, and links error codes to their documentation. The Playground API only
  returns plain text ([rust-playground#900](https://github.com/rust-lang/rust-playground/issues/900)),
  so the colors are recreated client side.
- `theme/fixes.js` / `theme/fixes.css` turn `rust,fix` blocks into tabs, with in-editor
  change highlights and a diff panel; the `diff` button in the top bar toggles each.
- `theme/tooltips.js` / `theme/tooltips.css` turn `<abbr title="...">` into styled
  tooltips that also work on tap and with the keyboard.
- Extra color themes (Catppuccin Latte/Frappe/Macchiato/Mocha, Rose Pine, Rose Pine Dawn, Tokyo Night, Synthwave):
  `theme/index.hbs` is a copy of mdBook's page template with the extra menu entries
  (mdBook has no config option for this yet,
  [mdBook#2594](https://github.com/rust-lang/mdBook/pull/2594)); regenerate it with
  `mdbook init --theme` after upgrading mdBook. `theme/catppuccin.css` is the vendored
  [catppuccin/mdBook](https://github.com/catppuccin/mdBook) v4.0.0 stylesheet (MIT),
  `theme/palettes.css` holds Rose Pine and Tokyo Night plus code colors for all six,
  and `theme/code-colors.css` applies those to the code editor.
  `theme/synthwave.css` is a neon theme designed for this book.

## Publishing

`.github/workflows/pages.yml` runs the checks, builds the book with the same
`nix develop` toolchain, and deploys it to GitHub Pages on every push to `main`.
