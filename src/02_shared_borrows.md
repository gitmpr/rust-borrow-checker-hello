# Shared borrows (`&T`)

A reference lets you **use** a value without **owning** it. A shared reference `&T`
is read-only, so you can have as many of them at once as you like: nobody can change
the value out from under the others.

```rust,editable
fn length(s: &str) -> usize {
    s.len()
} // the borrow ends here; the caller still owns the String

fn main() {
    let s = String::from("hello");

    let len = length(&s);
    println!("'{s}' has length {len}"); // `s` is still ours

    let r1 = &s;
    let r2 = &s;
    let r3 = r1; // copying a reference is cheap and allowed
    println!("{r1} {r2} {r3}");
}
```

## Break it: writing through a shared reference (E0596)

```rust,editable,compile_fail,E0596
fn add_world(s: &String) {
    s.push_str(" world");
}

fn main() {
    let mut s = String::from("hello");
    add_world(&s);
    println!("{s}");
}
```

**Fix it**: the function needs a `&mut String`, and the call site needs `&mut s`.
Change both, then move on to the next chapter to see the rules that come with `&mut`.
