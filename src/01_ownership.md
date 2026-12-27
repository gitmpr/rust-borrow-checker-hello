# Ownership and moves

Every value in Rust has exactly **one
<abbr title="The variable responsible for a value. Only the owner can give it away, and when the owner goes out of scope the value is freed.">owner</abbr>**.
When the owner goes out of scope, the value is
<abbr title="Dropping runs the value's cleanup code and frees its memory. Rust inserts this automatically at the end of the owner's scope; there is no garbage collector and no manual free.">dropped</abbr>
(its memory is freed).

<abbr title="Writing let b = a; binds the value to a new name. For types that own heap memory this is a move: a becomes unusable.">Assigning</abbr>
or <abbr title="Calling f(a) hands the value to the function's parameter. For types that own heap memory this is also a move: the caller can no longer use a.">passing</abbr>
a value that owns <abbr title="Memory allocated at runtime, whose size can grow or shrink, such as the text of a String. The variable itself (on the stack) only holds a pointer, a length and a capacity.">heap</abbr>
memory (`String`, `Vec`, `Box`)
**<abbr title="A move transfers ownership. Only the small pointer/length/capacity part is copied; the heap data stays where it is. The old name is then invalid, so the data is never freed twice.">moves</abbr>**
it. After a move, the old name is dead. Small, plain types such as integers, `bool`
and `char` implement
<abbr title="A marker trait for types that are safe to duplicate bit for bit, such as integers, bool, char, and tuples of those. Assigning or passing them copies instead of moving, so the original stays usable.">Copy</abbr>,
so they are duplicated instead of moved.

```rust,editable
fn main() {
    // Copy types: both names stay usable.
    let a = 5;
    let b = a;
    println!("a = {a}, b = {b}");

    // A String owns heap memory, so assignment moves it.
    let s1 = String::from("hello");
    let s2 = s1;
    println!("s2 = {s2}");
}
```

## Break it: use after move (E0382)

```rust,editable,compile_fail,E0382
fn main() {
    let s1 = String::from("hello");
    let s2 = s1;
    println!("s1 = {s1}, s2 = {s2}");
}
```

```rust,fix
// fix: clone
fn main() {
    let s1 = String::from("hello");
    let s2 = s1.clone();
    println!("s1 = {s1}, s2 = {s2}");
}
```

```rust,fix
// fix: borrow
fn main() {
    let s1 = String::from("hello");
    let s2 = &s1;
    println!("s1 = {s1}, s2 = {s2}");
}
```

Why: if both `s1` and `s2` owned the same heap buffer, both would try to free it at the
end of `main`. Rust prevents this "double free" at compile time.

**Fix it** yourself first, then compare with the fix tabs: `clone` makes a second,
independent String, and `borrow` lends `s1` without moving it (next chapter).

## Break it: functions take ownership too (E0382)

```rust,editable,compile_fail,E0382
fn shout(s: String) {
    println!("{}!", s.to_uppercase());
} // `s` is dropped here

fn main() {
    let name = String::from("ferris");
    shout(name);
    shout(name);
}
```

```rust,fix
// fix: borrow
fn shout(s: &str) {
    println!("{}!", s.to_uppercase());
}

fn main() {
    let name = String::from("ferris");
    shout(&name);
    shout(&name);
}
```

```rust,fix
// fix: give it back
fn shout(s: String) -> String {
    println!("{}!", s.to_uppercase());
    s
}

fn main() {
    let name = String::from("ferris");
    let name = shout(name);
    shout(name);
}
```

The `give it back` fix works, but threading ownership in and out of every function
gets clumsy fast. That is exactly the problem borrowing solves.
