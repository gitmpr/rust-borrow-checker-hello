# Introduction

## What the borrow checker is

The borrow checker is the part of the Rust compiler that checks how your program uses
memory. Every value has one owner, and every reference to it must follow a small set
of rules: it can never outlive the value, and it can never be used to change the value
while someone else is reading it. The compiler checks this when it builds your
program. If the code breaks a rule, it doesn't compile. If it compiles, the check
costs nothing at runtime.

## Why it exists

Most memory bugs come down to a reference pointing at something that is no longer
there, or is being changed underneath it:

- **use after free**: reading memory that has already been released
- **double free**: releasing the same memory twice
- **dangling pointers**: a pointer to a value that went out of scope
- **data races**: two threads touching the same data at once, at least one writing

In C and C++ you manage memory yourself, and nothing stops these bugs from compiling;
they show up later as crashes, corrupted data or security holes. Garbage-collected
languages such as Java, Go, Python or JavaScript avoid most of them, but pay with a
runtime collector, and you don't decide when memory is freed.

Rust takes a third route: it proves at compile time that these bugs can't happen, with
no garbage collector. The price is that you have to write code the compiler can verify,
and the borrow checker is where you learn what that means.

## Who this is for

You know at least one other programming language: variables, functions, loops and the
idea of a reference or pointer. You don't need any Rust experience. Everything runs in
your browser, so there is nothing to install.

## The little Rust you need

The examples use only a handful of Rust features. This block covers all of them; press
Run to see the output.

```rust,editable
fn main() {
    // `let` declares a variable. Types are usually inferred.
    let year = 2015;

    // println! prints. `{name}` inserts a variable, `{name:?}` prints its debug form.
    println!("Rust 1.0 was released in {year}");

    // A string literal is fixed text baked into the program (type &str).
    let literal = "hello";

    // A String is a growable string that owns its text on the heap.
    let owned = String::from("hello");
    println!("{literal} and {owned} look the same, but are different types");

    // vec! creates a Vec, a growable list.
    let numbers = vec![1, 2, 3];
    println!("{numbers:?}");

    // Functions declare parameter and return types; the last expression is returned.
    fn double(x: i32) -> i32 {
        x * 2
    }
    println!("{}", double(21));
}
```

## What you'll be able to do afterwards

- Read a borrow checker error by finding its three points: where a borrow **starts**,
  the conflicting **action**, and the **later use** that keeps the borrow alive.
- Pick a fix that fits: reorder the code so the borrow ends first, borrow instead of
  moving, clone, own the data instead of referencing it, or split one borrow into
  several smaller ones.

## Chapters

1. [Ownership and moves](01_ownership.md): one owner per value, moves, `mut`
2. [Shared borrows](02_shared_borrows.md): reading through `&T`
3. [Mutable borrows](03_mutable_borrows.md): the core rule, many readers or one writer
4. [A borrow ends at its last use](04_nll.md): why some overlapping code still compiles
5. [Lifetimes in functions](05_lifetimes_functions.md): `'a` and what it does and doesn't mean
6. [Lifetimes in structs](06_lifetimes_structs.md): structs that hold references
7. [Classic fights](07_classic_fights.md): the errors everyone runs into, and their fixes

The [cheat sheet](cheatsheet.md) collects the rules and every error code in one place.
Start with [How to use this playbook](intro.md).
