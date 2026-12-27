# Ownership and moves

Every value in Rust has exactly **one owner**. When the owner goes out of scope,
the value is dropped (its memory is freed).

Assigning or passing a value that owns heap memory (`String`, `Vec`, `Box`) **moves**
it. After a move, the old name is dead. Small, plain types such as integers, `bool`,
and `char` implement `Copy`, so they are duplicated instead of moved.

```rust,editable
fn main() {
    // Copy types: both names stay usable.
    let a = 5;
    let b = a;
    println!("a = {a}, b = {b}");

    // A String owns heap memory, so assignment moves it.
    let s1 = String::from("hello");
    let s2 = s1;
    println!("s2 = {s2}");
}
```

## Break it: use after move (E0382)

```rust,editable,compile_fail,E0382
fn main() {
    let s1 = String::from("hello");
    let s2 = s1;
    println!("s1 = {s1}, s2 = {s2}");
}
```

Why: if both `s1` and `s2` owned the same heap buffer, both would try to free it at
the end of `main`. Rust prevents this "double free" at compile time.

**Fix it**, in two different ways:

- `let s2 = s1.clone();` makes a second, independent String.
- `let s2 = &s1;` borrows instead of moving (next chapter).

## Break it: functions take ownership too (E0382)

```rust,editable,compile_fail,E0382
fn shout(s: String) {
    println!("{}!", s.to_uppercase());
} // `s` is dropped here

fn main() {
    let name = String::from("ferris");
    shout(name);
    shout(name);
}
```

**Fix it**: change `shout` to take `&str` (or `&String`) and call it as `shout(&name)`.
Or keep the signature and have `shout` return the String so the caller gets it back.
That works, but it is clumsy, and it's the reason borrowing exists.
