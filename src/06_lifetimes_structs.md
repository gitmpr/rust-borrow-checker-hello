# Lifetimes in structs

If a struct stores a reference, the struct cannot outlive the thing it points to.
The lifetime parameter makes that dependency part of the type.

```rust,editable
struct Excerpt<'a> {
    part: &'a str,
}

fn main() {
    let novel = String::from("Call me Ishmael. Some years ago...");
    let first = novel.split('.').next().unwrap_or("");
    let ex = Excerpt { part: first };
    println!("excerpt: {}", ex.part);
}
```

## Break it: leaving out the lifetime (E0106)

```rust,editable,compile_fail,E0106
struct Excerpt {
    part: &str,
}

fn main() {
    let ex = Excerpt { part: "hi" };
    println!("{}", ex.part);
}
```

```rust,fix
// fix: add a lifetime
struct Excerpt<'a> {
    part: &'a str,
}

fn main() {
    let ex = Excerpt { part: "hi" };
    println!("{}", ex.part);
}
```

```rust,fix
// fix: own the data
struct Excerpt {
    part: String,
}

fn main() {
    let ex = Excerpt { part: "hi".to_string() };
    println!("{}", ex.part);
}
```

## Break it: freeing the data while the struct still points at it (E0505)

```rust,editable,compile_fail,E0505
struct Excerpt<'a> {
    part: &'a str,
}

fn main() {
    let novel = String::from("Call me Ishmael. Some years ago...");
    let ex = Excerpt { part: &novel[..15] };
    drop(novel);
    println!("{}", ex.part);
}
```

```rust,fix
// fix: drop after the last use
struct Excerpt<'a> {
    part: &'a str,
}

fn main() {
    let novel = String::from("Call me Ishmael. Some years ago...");
    let ex = Excerpt { part: &novel[..15] };
    println!("{}", ex.part);
    drop(novel);
}
```

```rust,fix
// fix: own the data
struct Excerpt {
    part: String,
}

fn main() {
    let novel = String::from("Call me Ishmael. Some years ago...");
    let ex = Excerpt { part: novel[..15].to_string() };
    drop(novel);
    println!("{}", ex.part);
}
```

Owned data has no lifetime constraints, so `own the data` is often the simplest fix.
Borrowing in structs is worth it when copying is expensive, or when the struct is a
short-lived "view", like a parser over an input string.
