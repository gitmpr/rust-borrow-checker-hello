# Ownership and moves

Every value in Rust has exactly **one owner**. When the owner goes out of scope, the
value is **dropped** (its memory is freed).

<abbr title="For example let b = a; which binds the value to a new name.">Assigning</abbr>
or <abbr title="For example calling shout(a), which hands the value to the function's parameter.">passing</abbr>
a value that owns <abbr title="Memory allocated at runtime whose size can change, such as the text of a String. The variable itself lives on the stack and holds a pointer to it, plus a length and capacity.">heap</abbr>
memory (`String`, `Vec`, `Box`) **moves** it: only the small pointer part is copied,
the heap data stays where it is, and the old name is dead. That way the data can never
be freed twice. Small, plain types such as integers, `bool` and `char` implement
`Copy`, so they are duplicated instead of moved.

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

## Mutability is opt-in

Bindings are immutable by default. Once `let x = 5;` has run, `x` stays `5`. To change
a value after creating it, declare the binding with `let mut`:

```rust,editable
fn main() {
    let mut count = 0;
    count += 1;
    println!("count = {count}");

    let mut greeting = String::from("hello");
    greeting.push_str(", world");
    println!("{greeting}");
}
```

## Break it: changing an immutable binding (E0384)

```rust,editable,compile_fail,E0384
fn main() {
    let x = 5;
    x = x + 1;
    println!("x = {x}");
}
```

```rust,fix
// fix: add mut
fn main() {
    let mut x = 5;
    x = x + 1;
    println!("x = {x}");
}
```

```rust,fix
// fix: shadow with let
fn main() {
    let x = 5;
    let x = x + 1;
    println!("x = {x}");
}
```

The two fixes are different things. `mut` changes the existing variable. Writing
`let x` again is called **shadowing**: it creates a new variable that happens to have
the same name, and the old one simply can't be reached anymore.

## `mut` belongs to the binding, not the value

Whether something can change is decided by whoever owns it. Move a value into a
`mut` binding and the new owner can change it, even though the old binding couldn't:

```rust,editable
fn main() {
    let s = String::from("hello"); // s cannot change it
    let mut t = s;                 // move: t is the owner now
    t.push_str(" world");          // and t chose to be mutable
    println!("{t}");
}
```

Keep `let mut x` (a binding you can change) apart from `&mut x` (a mutable borrow,
chapter 3). They are related, though: a method like `push_str` takes a mutable borrow
behind the scenes, so calling it on a binding without `mut` fails with E0596 ("cannot
borrow as mutable") rather than E0384.
