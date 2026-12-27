//! Lesson 2: shared borrows (`&T`).
//!
//! A reference lets you use a value without taking ownership.
//! You can have as many `&T` at the same time as you like, because
//! nobody can change the value through them.
//!
//! Run: cargo run --example 02_shared_borrows

fn length(s: &str) -> usize {
    s.len()
} // the borrow ends; the caller still owns the String

fn main() {
    let s = String::from("hello");

    let len = length(&s);
    println!("'{s}' has length {len}"); // `s` is still ours

    // Many shared borrows at once: fine.
    let r1 = &s;
    let r2 = &s;
    let r3 = r1; // copying a `&T` is cheap and allowed
    println!("{r1} {r2} {r3}");

    // TRY THIS: uncomment. Expected error: E0596 (cannot borrow as mutable),
    // because `&T` is read-only.
    // r1.push_str(" world");
}
