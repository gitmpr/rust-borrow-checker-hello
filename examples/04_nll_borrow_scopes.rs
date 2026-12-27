//! Lesson 4: a borrow lasts until its LAST USE, not until the end of the block.
//!
//! This is called Non-Lexical Lifetimes (NLL). Much code that "looks"
//! like it overlaps borrows is fine, because the earlier borrow is dead
//! by the time the later one starts.
//!
//! Run: cargo run --example 04_nll_borrow_scopes

fn main() {
    let mut v = vec![1, 2, 3];

    let first = &v[0];
    println!("first = {first}"); // last use of `first`: shared borrow ends here

    v.push(4); // so a mutable borrow is fine now
    println!("v = {v:?}");

    // Same code, but the shared borrow is used AFTER the push.
    // TRY THIS: uncomment all three lines. Expected error: E0502.
    // Why it matters: push may reallocate the Vec, leaving `first` dangling.
    // Note that ANY later mention of `first` counts as a use, even `let _x = first;`.
    // let first = &v[0];
    // v.push(5);
    // println!("first = {first}");

    // Explicit blocks are another way to end a borrow early.
    {
        let m = &mut v;
        m.push(6);
    } // `m` is gone
    println!("v = {v:?}");
}
