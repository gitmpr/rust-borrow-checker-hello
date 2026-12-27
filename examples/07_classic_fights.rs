//! Lesson 7: the fights everyone has with the borrow checker, and the fixes.
//!
//! Run: cargo run --example 07_classic_fights

#[derive(Debug)]
struct Player {
    name: String,
    score: u32,
}

fn main() {
    // Fight 1: mutating a collection while iterating over it.
    let mut v = vec![1, 2, 3];
    // TRY THIS: uncomment. Expected error: E0502.
    // for x in &v { if *x == 2 { v.push(99); } }
    // Fix: collect what to change first, then mutate.
    let extra: Vec<i32> = v.iter().filter(|x| **x == 2).map(|_| 99).collect();
    v.extend(extra);
    println!("fight 1: {v:?}");

    // Fight 2: borrowing two fields of a struct mutably is fine...
    let mut p = Player {
        name: "ann".into(),
        score: 0,
    };
    let name = &mut p.name;
    let score = &mut p.score;
    name.make_ascii_uppercase();
    *score += 10;
    println!("fight 2: {p:?}");
    // ...but borrowing two elements of a Vec mutably by index is not,
    // because the compiler cannot prove the indexes differ.
    let mut nums = vec![1, 2, 3, 4];
    // TRY THIS: uncomment. Expected error: E0499.
    // let a = &mut nums[0]; let b = &mut nums[3]; std::mem::swap(a, b);
    // Fix: split_at_mut proves the halves do not overlap.
    let (left, right) = nums.split_at_mut(2);
    std::mem::swap(&mut left[0], &mut right[1]);
    println!("fight 2b: {nums:?}");

    // Fight 3: holding a reference into a Vec while pushing to it.
    let mut players = vec![Player {
        name: "bo".into(),
        score: 1,
    }];
    // This compiles thanks to "two-phase borrows": the arguments are evaluated
    // before the `&mut players` borrow for push() becomes active.
    players.push(Player {
        name: players[0].name.clone(),
        score: players.len() as u32,
    });
    // TRY THIS: uncomment. Expected error: E0502. `first` is still used after push.
    // let first = &players[0];
    // players.push(Player { name: "x".into(), score: 0 });
    // println!("{first:?}");
    println!("fight 3: {players:?}");

    // Fight 4: closures borrow what they capture.
    let mut counter = 0;
    let mut inc = || counter += 1; // mutable borrow of `counter` lives as long as `inc` is used
    inc();
    inc();
    // TRY THIS: uncomment, then call inc() once more after it. Expected error: E0503/E0502.
    // println!("{counter}");
    println!("fight 4: {counter}");

    // Fight 5: a thread may outlive the stack frame, so it needs owned data.
    let data: Vec<i32> = (1..=3).collect(); // heap-owned, so it can be moved into the thread
    // TRY THIS: remove `move`. Expected error: E0373 (closure may outlive borrowed value).
    let handle = std::thread::spawn(move || data.iter().sum::<i32>());
    println!("fight 5: sum = {}", handle.join().unwrap());
}
