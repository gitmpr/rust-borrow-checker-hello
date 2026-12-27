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

The loop holds a shared borrow of `v` for its whole duration. A fix is to collect what
to add first, then change the vector:

```rust,editable
fn main() {
    let mut v = vec![1, 2, 3];
    let extra: Vec<i32> = v.iter().filter(|x| **x == 2).map(|_| 99).collect();
    v.extend(extra);
    println!("{v:?}");
}
```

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

The compiler doesn't reason about index values, so as far as it knows `0` and `3`
could be the same slot. `split_at_mut` proves the two halves don't overlap:

```rust,editable
fn main() {
    let mut nums = vec![1, 2, 3, 4];
    let (left, right) = nums.split_at_mut(2);
    std::mem::swap(&mut left[0], &mut right[1]);
    println!("{nums:?}");
    // For this specific case there is also a built-in: nums.swap(0, 3);
}
```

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

## Surprise: this one compiles (two-phase borrows)

`v.push(...)` needs `&mut v`, yet the argument reads `v`. It still compiles,
because the arguments are evaluated before the mutable borrow becomes active:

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

**Fix it**: finish all calls to `inc` before reading `counter`.

## Threads need owned data (E0373)

```rust,editable,compile_fail,E0373
fn main() {
    let data = vec![1, 2, 3];
    let handle = std::thread::spawn(|| data.iter().sum::<i32>());
    println!("sum = {}", handle.join().unwrap());
}
```

A spawned thread might outlive `main`'s stack frame, so it cannot borrow from it.
**Fix it**: add `move` before the closure (`move || ...`) to transfer ownership of
`data` into the thread.
