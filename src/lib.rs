//! Compiler-verified versions of the "TRY THIS" snippets in `examples/`.
//!
//! Each block below is marked `compile_fail`, so `cargo test` PASSES only
//! if the snippet really is rejected by the borrow checker. If you change
//! one so that it compiles, the test fails, which tells you that you found
//! a valid version.
//!
//! Run: cargo test --doc

/// Use after move.
///
/// ```compile_fail,E0382
/// let s1 = String::from("hello");
/// let s2 = s1;
/// println!("{s1} {s2}");
/// ```
pub mod use_after_move {}

/// Two mutable borrows alive at once.
///
/// ```compile_fail,E0499
/// let mut s = String::new();
/// let a = &mut s;
/// let b = &mut s;
/// a.push('a');
/// b.push('b');
/// ```
pub mod double_mut_borrow {}

/// Mutating while a shared borrow is still used later.
///
/// ```compile_fail,E0502
/// let mut v = vec![1, 2, 3];
/// let first = &v[0];
/// v.push(4);
/// println!("{first}");
/// ```
pub mod shared_then_mut {}

/// Mutating a collection while iterating over it.
///
/// ```compile_fail,E0502
/// let mut v = vec![1, 2, 3];
/// for x in &v {
///     if *x == 2 { v.push(99); }
/// }
/// ```
pub mod mutate_while_iterating {}

/// Returning a reference to a local.
///
/// ```compile_fail,E0515
/// fn dangle<'a>() -> &'a str {
///     let s = String::from("temporary");
///     &s
/// }
/// ```
pub mod dangling_reference {}

/// A borrowed value does not live long enough.
///
/// ```compile_fail,E0597
/// fn longest<'a>(x: &'a str, y: &'a str) -> &'a str { if x.len() >= y.len() { x } else { y } }
/// let a = String::from("long string");
/// let result;
/// {
///     let b = String::from("short");
///     result = longest(&a, &b);
/// }
/// println!("{result}");
/// ```
pub mod does_not_live_long_enough {}

/// Moving a value while a struct still borrows it.
///
/// ```compile_fail,E0505
/// struct Excerpt<'a> { part: &'a str }
/// let novel = String::from("Call me Ishmael.");
/// let ex = Excerpt { part: &novel[..4] };
/// drop(novel);
/// println!("{}", ex.part);
/// ```
pub mod move_while_borrowed {}

/// Two mutable borrows into the same Vec by index.
///
/// ```compile_fail,E0499
/// let mut nums = vec![1, 2, 3, 4];
/// let a = &mut nums[0];
/// let b = &mut nums[3];
/// std::mem::swap(a, b);
/// ```
pub mod two_indexes_mut {}

/// A thread closure borrowing a local without `move`.
///
/// ```compile_fail,E0373
/// let data = vec![1, 2, 3];
/// let h = std::thread::spawn(|| data.iter().sum::<i32>());
/// h.join().unwrap();
/// ```
pub mod thread_needs_move {}
