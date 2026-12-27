# Shared borrows (`&T`)

A <abbr title="A pointer to a value that is guaranteed valid: the compiler checks it can never outlive the value or dangle.">reference</abbr>
lets you **use** a value without **owning** it. Creating one is called
<abbr title="Taking a reference with &x or &mut x. The owner keeps ownership; the borrow just has to end before the owner moves or drops the value.">borrowing</abbr>.
A shared reference `&T` is read-only, so you can have as many of them at once as you
like: nobody can change the value out from under the others.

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

```rust,fix
// fix: borrow mutably
fn add_world(s: &mut String) {
    s.push_str(" world");
}

fn main() {
    let mut s = String::from("hello");
    add_world(&mut s);
    println!("{s}");
}
```

The fix needs two changes: the function asks for `&mut String`, and the call site
passes `&mut s`. The next chapter covers the rules that come with `&mut`.
