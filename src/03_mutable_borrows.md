# Mutable borrows (`&mut T`)

This is **the** rule of the borrow checker. At any point, a value can have either:

- any number of shared borrows (`&T`), **or**
- exactly one mutable borrow (`&mut T`),

but never both at the same time. A short way to remember it: **aliasing XOR mutation**.
You can share, or you can change, but not both at once.

```rust,editable
fn append_world(s: &mut String) {
    s.push_str(" world");
}

fn main() {
    let mut s = String::from("hello"); // the binding must be `mut` to lend `&mut`
    append_world(&mut s);
    println!("{s}");

    let m = &mut s;
    m.push('!');
    println!("{m}");
}
```

## Break it: two mutable borrows at once (E0499)

```rust,editable,compile_fail,E0499
fn main() {
    let mut s = String::from("hello");
    let a = &mut s;
    let b = &mut s;
    a.push('a');
    b.push('b');
    println!("{s}");
}
```

**Fix it**: finish using `a` before creating `b`. Move `a.push('a');` up one line.
Why does that work? See the next chapter.

## Break it: reading while someone is writing (E0502)

```rust,editable,compile_fail,E0502
fn main() {
    let mut s = String::from("hello");
    let r = &s;
    s.push_str(" again");
    println!("{r}");
}
```

## Break it: forgetting `mut` on the binding (E0596)

```rust,editable,compile_fail,E0596
fn main() {
    let s = String::from("hello");
    let m = &mut s;
    m.push('!');
    println!("{m}");
}
```

Why the rule exists: if one part of your code could change a value while another part
holds a reference into it, that reference could end up pointing at freed or
reallocated memory. Data races between threads are the same problem.
