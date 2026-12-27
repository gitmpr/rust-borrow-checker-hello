# Lifetimes in functions

A **lifetime** (written `'a`) is a name for "how long a borrow is valid". Writing one
never makes data live longer. It only describes how the inputs and outputs of a
function relate, so the compiler can check every caller.

When a function takes exactly one reference and returns a reference, Rust assumes the
output borrows from that input. That's called *lifetime elision*, and it's why you
rarely write lifetimes:

```rust,editable
fn first_word(s: &str) -> &str {
    s.split_whitespace().next().unwrap_or("")
}

fn main() {
    let sentence = String::from("hello borrow checker");
    println!("{}", first_word(&sentence));
}
```

## Break it: two inputs, which one does the output borrow from? (E0106)

```rust,editable,compile_fail,E0106
fn longest(x: &str, y: &str) -> &str {
    if x.len() >= y.len() { x } else { y }
}

fn main() {
    println!("{}", longest("apple", "fig"));
}
```

**Fix it**: tell the compiler the result lives no longer than **both** inputs:
`fn longest<'a>(x: &'a str, y: &'a str) -> &'a str`.

## Break it: the caller keeps the result too long (E0597)

With the correct signature in place, the compiler now checks callers:

```rust,editable,compile_fail,E0597
fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() >= y.len() { x } else { y }
}

fn main() {
    let a = String::from("long string");
    let result;
    {
        let b = String::from("short");
        result = longest(&a, &b);
    } // `b` is dropped here, but `result` might point into it
    println!("longest = {result}");
}
```

The compiler doesn't know which branch ran, so it has to assume `result` might point
into `b`. **Fix it** by moving the `println!` inside the inner block.

If a function only ever returns its first argument, say so. Then the second argument
no longer constrains the result:

```rust,editable
fn always_first<'a>(x: &'a str, _y: &str) -> &'a str {
    x
}

fn main() {
    let a = String::from("kept");
    let result;
    {
        let b = String::from("short-lived");
        result = always_first(&a, &b);
    }
    println!("{result}"); // fine: tied only to `a`
}
```

## Break it: returning a reference to a local (E0515)

```rust,editable,compile_fail,E0515
fn make_greeting<'a>(name: &str) -> &'a str {
    let s = format!("hello, {name}");
    &s
} // `s` is dropped here

fn main() {
    println!("{}", make_greeting("ferris"));
}
```

No lifetime annotation can fix this, because the data really does die. **Fix it** by
returning the owned value: `-> String` and `s`.
