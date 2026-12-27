# Cheat sheet

## The rules

1. Each value has exactly one owner. When the owner goes out of scope, the value is dropped.
2. Assigning or passing a non-`Copy` value moves it. The old name can't be used afterwards.
3. At any moment a value has either many `&T` or one `&mut T`, never both.
4. A borrow lasts until its last use, not until the end of the block.
5. A reference can never outlive the value it points to. Lifetimes name that constraint;
   they cannot extend it.

## Error codes you met

| Code  | Meaning | Usual fix |
|-------|---------|-----------|
| E0382 | Use of a moved value | Borrow (`&x`) instead, or `.clone()` |
| E0384 | Assigning twice to an immutable binding | Declare it `let mut`, or shadow it with a new `let` |
| E0499 | Two `&mut` at once | Finish with the first before taking the second; `split_at_mut` |
| E0502 | `&` and `&mut` overlap | Reorder so the shared borrow's last use comes first |
| E0596 | Mutating through `&` or a non-`mut` binding | Use `&mut`, add `mut` to the `let` |
| E0106 | Missing lifetime specifier | Add `<'a>` and tie the output to the right input |
| E0597 | Borrowed value does not live long enough | Use the reference while the owner is alive, or own the data |
| E0505 | Move out while borrowed | Stop using the borrow before the move, or clone |
| E0515 | Returning a reference to a local | Return the owned value |
| E0373 | Closure may outlive borrowed value | `move` the data into the closure |

## When you are stuck

- Can you **own** instead of borrow? Cloning a small `String` is cheap compared to
  your time.
- Can you **reorder** so the borrow's last use comes before the conflicting action?
- Can you **split** the borrow (separate fields, `split_at_mut`, iterating indexes)?
- Read all three places the error points to: where the borrow starts, the conflict,
  and the later use.
