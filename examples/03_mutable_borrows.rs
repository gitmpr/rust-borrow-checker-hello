//! Lesson 3: mutable borrows (`&mut T`) and the core rule.
//!
//! THE RULE: at any point, a value may have EITHER
//!   - any number of shared borrows (`&T`), OR
//!   - exactly one mutable borrow (`&mut T`)
//!
//! but never both.
//! Think "aliasing XOR mutation".
//!
//! Run: cargo run --example 03_mutable_borrows

fn append_world(s: &mut String) {
    s.push_str(" world");
}

fn main() {
    // The binding itself must be `mut` to hand out `&mut`.
    let mut s = String::from("hello");
    append_world(&mut s);
    println!("{s}");

    // One mutable borrow at a time.
    let m1 = &mut s;
    m1.push('!');
    println!("{m1}");

    // TRY THIS: uncomment both lines. Expected error: E0499
    // (cannot borrow `s` as mutable more than once at a time).
    // let m2 = &mut s;
    // m1.push('?'); m2.push('?');

    // Shared and mutable cannot overlap either.
    let r = &s;
    // TRY THIS: uncomment. Expected error: E0502
    // (cannot borrow `s` as mutable because it is also borrowed as immutable).
    // s.push_str(" again");
    println!("{r}");

    // TRY THIS: remove `mut` from `let mut s` above. Expected error: E0596.
}
