# A borrow ends at its last use

A borrow lives from where it is created to where it is **last used**, not to the end
of the block. This is called *non-lexical lifetimes* (NLL), and it is why a lot of
code that looks like it overlaps borrows still compiles.

```rust,editable
fn main() {
    let mut v = vec![1, 2, 3];

    let first = &v[0];
    println!("first = {first}"); // last use of `first`: the shared borrow ends here

    v.push(4); // so a mutable borrow is fine now
    println!("v = {v:?}");
}
```

## Break it: use the reference after the push (E0502)

Same code, but `first` is used after `push`:

```rust,editable,compile_fail,E0502
fn main() {
    let mut v = vec![1, 2, 3];
    let first = &v[0];
    v.push(4);
    println!("first = {first}");
}
```

This isn't just pedantry. `push` may need more room and **reallocate** the vector's
buffer to a new address, which would leave `first` pointing at freed memory. In C++,
this exact bug is iterator invalidation.

**Fix it** in two ways: move the `println!` above the `push`. Or copy the value out
with `let first = v[0];`, since `i32` is `Copy`, so there is no borrow at all.

## Break it: any mention counts as a use (E0502)

```rust,editable,compile_fail,E0502
fn main() {
    let mut v = vec![1, 2, 3];
    let first = &v[0];
    v.push(4);
    let _keep = first; // looks harmless, but it is a use, so the borrow is still alive
}
```

## Scopes still work

You can also end a borrow by letting the reference go out of scope:

```rust,editable
fn main() {
    let mut v = vec![1, 2, 3];
    {
        let m = &mut v;
        m.push(4);
    } // `m` is gone
    println!("v = {v:?}");
}
```
