# Lifetimes in functions

A <abbr title="The region of code during which a reference is valid. Lifetimes are checked at compile time and cost nothing at runtime.">lifetime</abbr>
(written `'a`) is a name for "how long a borrow is valid". Writing one never makes data
live longer. It only describes how the inputs and outputs of a function relate, so the
compiler can check every caller.

When a function takes exactly one reference and returns a reference, Rust assumes the
output borrows from that input. That's called
<abbr title="Rules that let you leave out lifetime annotations in common cases. With one reference input, the output gets its lifetime. With a &self method, the output gets the lifetime of self.">lifetime elision</abbr>,
and it's why you rarely write lifetimes:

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

```rust,fix
// fix: name the lifetime
fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() >= y.len() { x } else { y }
}

fn main() {
    println!("{}", longest("apple", "fig"));
}
```

The signature now says: the result lives no longer than **both** inputs.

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

```rust,fix
// fix: use it while b lives
fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() >= y.len() { x } else { y }
}

fn main() {
    let a = String::from("long string");
    let result;
    {
        let b = String::from("short");
        result = longest(&a, &b);
        println!("longest = {result}");
    }
}
```

The compiler doesn't know which branch ran, so it has to assume `result` might point
into `b`. If a function only ever returns its first argument, say so. Then the second
argument no longer constrains the result:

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

```rust,fix
// fix: return the String
fn make_greeting(name: &str) -> String {
    let s = format!("hello, {name}");
    s
}

fn main() {
    println!("{}", make_greeting("ferris"));
}
```

No lifetime annotation can fix this, because the data really does die at the end of
the function. Returning the owned value hands it to the caller instead.
