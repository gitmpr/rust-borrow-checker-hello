# Mutable borrows (`&mut T`)

This is **the** rule of the borrow checker. At any point, a value can have either:

- any number of shared borrows (`&T`), **or**
- exactly one mutable borrow (`&mut T`),

but never both at the same time. A short way to remember it:
**<abbr title="Aliasing means several references point at the same value. Mutation means changing it. Rust allows either one at a time, never both, which rules out whole classes of bugs.">aliasing XOR mutation</abbr>**.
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

```rust,fix
// fix: finish with a first
fn main() {
    let mut s = String::from("hello");
    let a = &mut s;
    a.push('a');
    let b = &mut s;
    b.push('b');
    println!("{s}");
}
```

Moving one line is enough, because `a` is no longer used once `b` exists. Why that
counts is the topic of the next chapter.

## Break it: reading while someone is writing (E0502)

```rust,editable,compile_fail,E0502
fn main() {
    let mut s = String::from("hello");
    let r = &s;
    s.push_str(" again");
    println!("{r}");
}
```

```rust,fix
// fix: read before writing
fn main() {
    let mut s = String::from("hello");
    let r = &s;
    println!("{r}");
    s.push_str(" again");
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

```rust,fix
// fix: add mut
fn main() {
    let mut s = String::from("hello");
    let m = &mut s;
    m.push('!');
    println!("{m}");
}
```

Why the rule exists: if one part of your code could change a value while another part
holds a reference into it, that reference could end up pointing at freed or
reallocated memory. A
<abbr title="Two threads accessing the same memory at the same time, at least one of them writing, without synchronization. The result depends on timing and is undefined behavior in C and C++.">data race</abbr>
between threads is the same problem, and the same rule prevents it.
