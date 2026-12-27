//! Lesson 5: lifetimes in function signatures.
//!
//! A lifetime ('a) is a NAME for "how long a borrow is valid". You never
//! make data live longer by writing one; you only describe relationships
//! so the compiler can check callers.
//!
//! Run: cargo run --example 05_lifetimes_functions

// Elision: one input reference, so the output borrows from it. No annotation needed.
fn first_word(s: &str) -> &str {
    s.split_whitespace().next().unwrap_or("")
}

// Two input references: the compiler cannot guess which one the result
// borrows from, so we say "the result lives no longer than both inputs".
fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() >= y.len() { x } else { y }
}

// The result only borrows from `x`, so `y` can have an unrelated lifetime.
fn always_first<'a>(x: &'a str, _y: &str) -> &'a str {
    x
}

// TRY THIS: uncomment. Expected error: E0106 (missing lifetime specifier),
// and if you add one, E0515 (cannot return reference to local variable).
// You cannot return a borrow of something that dies at the end of the function.
// Return an owned `String` instead.
// fn dangle() -> &str {
//     let s = String::from("temporary");
//     &s
// }

fn main() {
    println!("{}", first_word("hello borrow checker"));

    let a = String::from("long string");
    let result;
    {
        let b = String::from("short");
        result = longest(&a, &b);
        println!("longest = {result}"); // fine: `b` still alive here
    }
    // TRY THIS: move the println above to here. Expected error: E0597
    // (`b` does not live long enough), because `result` might point into `b`.

    let kept;
    {
        let b = String::from("short");
        kept = always_first(&a, &b);
    }
    println!("always_first = {kept}"); // fine: result is tied only to `a`
}
