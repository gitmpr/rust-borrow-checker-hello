//! Lesson 1: every value has exactly one owner.
//!
//! Assigning or passing a heap-owning value (String, Vec, Box) MOVES it.
//! After a move, the old name is dead. Types that are `Copy` (integers,
//! bools, chars, tuples of Copy types) are duplicated instead of moved.
//!
//! Run: cargo run --example 01_ownership_move

fn take_ownership(s: String) {
    println!("take_ownership got: {s}");
} // `s` goes out of scope here, so the String's memory is freed.

fn give_back(s: String) -> String {
    s // ownership moves out to the caller
}

fn main() {
    // Copy types: both names stay usable.
    let a = 5;
    let b = a;
    println!("a = {a}, b = {b}");

    // Move: `s1` is no longer usable after this line.
    let s1 = String::from("hello");
    let s2 = s1;
    println!("s2 = {s2}");

    // TRY THIS: uncomment the next line. Expected error: E0382 (borrow of moved value).
    // println!("s1 = {s1}");

    // Passing to a function moves too.
    take_ownership(s2);
    // TRY THIS: uncomment. Same error, E0382.
    // println!("s2 = {s2}");

    // Getting it back: move in, move out.
    let s3 = give_back(String::from("round trip"));
    println!("s3 = {s3}");

    // Explicit deep copy when you really want two owners of two values.
    let s4 = s3.clone();
    println!("s3 = {s3}, s4 = {s4}");
}
