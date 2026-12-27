# How to use this book

Every code block on these pages is a live, editable Rust program.

- **Run** (the play button in the top right of a block) compiles and runs the code on
  the official Rust Playground and shows the output, or the compiler error, right
  under the block.
- **Edit** by clicking into a block and typing. Run again to see what changes.
- **Undo** (the circular arrow) restores the original code.

Each chapter follows the same pattern:

1. A working program that shows the idea.
2. One or more **Break it** blocks. These are meant to fail. Press Run and read the
   error. The heading tells you which error code to expect, and each error code in
   the output links to its full explanation.
3. **Fix tabs** above each broken block. Clicking a `Fix:` tab loads that solution and
   runs it, and `Broken` takes you back. You can also edit and run the code yourself
   at any point; your version is kept under a `Mine` tab, so you can switch between
   it and the fixes.

A tip for reading borrow checker errors: they nearly always point at three places.
That's where the borrow **starts**, the conflicting **action**, and the **later use** that
keeps the first borrow alive. Find all three before you change anything.
