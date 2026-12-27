# A borrow ends at its last use

A borrow lives from where it is created to where it is **last used**, not to the end
of the block. This is called
<abbr title="Non-lexical lifetimes, added in Rust 2018. Before NLL, a borrow lasted until the end of the enclosing block, which rejected a lot of correct code.">non-lexical lifetimes</abbr>
(NLL), and it is why a lot of code that looks like it overlaps borrows still compiles.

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

```rust,fix
// fix: use it before the push
fn main() {
    let mut v = vec![1, 2, 3];
    let first = &v[0];
    println!("first = {first}");
    v.push(4);
}
```

```rust,fix
// fix: copy the value
fn main() {
    let mut v = vec![1, 2, 3];
    let first = v[0];
    v.push(4);
    println!("first = {first}");
}
```

This isn't just pedantry. `push` may need more room and
<abbr title="Allocate a bigger buffer, copy the elements over, and free the old one. Any reference into the old buffer would now point at freed memory.">reallocate</abbr>
the vector's buffer to a new address, which would leave `first` pointing at freed
memory. In C++ this exact bug is called
<abbr title="Using an iterator, pointer or reference into a container after an operation (like push_back) that may have moved the container's elements.">iterator invalidation</abbr>.
The `copy the value` fix works because `i32` is `Copy`: `first` holds its own number,
not a reference into the vector.

## Break it: any mention counts as a use (E0502)

```rust,editable,compile_fail,E0502
fn main() {
    let mut v = vec![1, 2, 3];
    let first = &v[0];
    v.push(4);
    let _keep = first; // looks harmless, but it is a use, so the borrow is still alive
}
```

```rust,fix
// fix: drop the late use
fn main() {
    let mut v = vec![1, 2, 3];
    let first = &v[0];
    let _keep = first;
    v.push(4);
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
