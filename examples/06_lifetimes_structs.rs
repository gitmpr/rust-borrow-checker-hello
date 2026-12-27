//! Lesson 6: structs that hold references.
//!
//! If a struct stores a `&T`, the struct cannot outlive the thing it points to.
//! The lifetime parameter makes that visible in the type.
//!
//! Run: cargo run --example 06_lifetimes_structs

struct Excerpt<'a> {
    part: &'a str,
}

impl<'a> Excerpt<'a> {
    fn part(&self) -> &'a str {
        self.part
    }
}

// Often the simplest fix is to own the data instead of borrowing it.
struct OwnedExcerpt {
    part: String,
}

fn main() {
    let novel = String::from("Call me Ishmael. Some years ago...");
    let first = novel.split('.').next().unwrap_or("");
    let ex = Excerpt { part: first };
    println!("excerpt: {}", ex.part());

    // TRY THIS: uncomment. Expected error: E0505 (cannot move out of `novel`
    // because it is borrowed), since `ex` still points into `novel` below.
    // drop(novel);
    println!("still valid: {}", ex.part);

    let owned = OwnedExcerpt {
        part: first.to_string(),
    };
    drop(novel); // fine: `owned` has its own copy and `ex` is no longer used
    println!("owned: {}", owned.part);
}
