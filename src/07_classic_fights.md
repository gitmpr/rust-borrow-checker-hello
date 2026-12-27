# Classic fights

These are the borrow checker errors almost everyone runs into, and the usual fixes.

## Changing a collection while looping over it (E0502)

```rust,editable,compile_fail,E0502
fn main() {
    let mut v = vec![1, 2, 3];
    for x in &v {
        if *x == 2 {
            v.push(99);
        }
    }
    println!("{v:?}");
}
```

```rust,fix
// fix: collect, then extend
fn main() {
    let mut v = vec![1, 2, 3];
    let extra: Vec<i32> = v.iter().filter(|x| **x == 2).map(|_| 99).collect();
    v.extend(extra);
    println!("{v:?}");
}
```

```rust,fix
// fix: loop over indexes
fn main() {
    let mut v = vec![1, 2, 3];
    let len = v.len();
    for i in 0..len {
        if v[i] == 2 {
            v.push(99);
        }
    }
    println!("{v:?}");
}
```

The loop holds a shared borrow of `v` for its whole duration. Either gather the
changes first and apply them afterwards, or loop over indexes, so that each `v[i]`
borrow is short-lived. The index loop uses a fixed `len`, so it doesn't visit the
elements it adds.

## Two mutable borrows into one Vec (E0499)

```rust,editable,compile_fail,E0499
fn main() {
    let mut nums = vec![1, 2, 3, 4];
    let a = &mut nums[0];
    let b = &mut nums[3];
    std::mem::swap(a, b);
    println!("{nums:?}");
}
```

```rust,fix
// fix: split_at_mut
fn main() {
    let mut nums = vec![1, 2, 3, 4];
    let (left, right) = nums.split_at_mut(2);
    std::mem::swap(&mut left[0], &mut right[1]);
    println!("{nums:?}");
}
```

```rust,fix
// fix: built-in swap
fn main() {
    let mut nums = vec![1, 2, 3, 4];
    nums.swap(0, 3);
    println!("{nums:?}");
}
```

The compiler doesn't reason about index values, so as far as it knows `0` and `3`
could be the same slot. `split_at_mut` proves the two halves don't overlap.

Struct fields, by contrast, **are** tracked separately, so this compiles:

```rust,editable
#[derive(Debug)]
struct Player {
    name: String,
    score: u32,
}

fn main() {
    let mut p = Player { name: "ann".into(), score: 0 };
    let name = &mut p.name;
    let score = &mut p.score; // a different field: no conflict
    name.make_ascii_uppercase();
    *score += 10;
    println!("{p:?}");
}
```

## Surprise: this one compiles

`v.push(...)` needs `&mut v`, yet the argument reads `v`. It still compiles thanks to
<abbr title="A mutable borrow for a method call is first reserved, and only activated once the arguments have been evaluated, so the arguments may still read the value.">two-phase borrows</abbr>:
the arguments are evaluated before the mutable borrow becomes active.

```rust,editable
fn main() {
    let mut v = vec![1, 2, 3];
    v.push(v.len());
    println!("{v:?}");
}
```

## Closures borrow what they capture (E0502)

```rust,editable,compile_fail,E0502
fn main() {
    let mut counter = 0;
    let mut inc = || counter += 1; // mutably borrows `counter` while `inc` is in use
    inc();
    println!("{counter}");
    inc();
}
```

```rust,fix
// fix: finish calling inc first
fn main() {
    let mut counter = 0;
    let mut inc = || counter += 1;
    inc();
    inc();
    println!("{counter}");
}
```

## Threads need owned data (E0373)

```rust,editable,compile_fail,E0373
fn main() {
    let data = vec![1, 2, 3];
    let handle = std::thread::spawn(|| data.iter().sum::<i32>());
    println!("sum = {}", handle.join().unwrap());
}
```

```rust,fix
// fix: move
fn main() {
    let data = vec![1, 2, 3];
    let handle = std::thread::spawn(move || data.iter().sum::<i32>());
    println!("sum = {}", handle.join().unwrap());
}
```

A spawned thread might outlive `main`'s stack frame, so it cannot borrow from it.
`move` transfers ownership of `data` into the thread instead.
