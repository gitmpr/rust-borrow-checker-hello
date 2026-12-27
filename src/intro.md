# How to use this playbook

Every code block on these pages is a live, editable Rust program.

- **Run** (the play button in the top right of a block) compiles and runs the code on
  the official Rust Playground and shows the output, or the compiler error, right
  under the block.
- **Edit** by clicking into a block and typing. Run again to see what changes.
- **Undo** (the circular arrow) restores the original code.

Each chapter follows the same pattern:

1. A working program that shows the idea.
2. One or more **Break it** blocks. These are meant to fail. Press Run and read the
   error. The heading tells you which error code to expect, and
   `rustc --explain <code>` (or the link in the playground output) explains it in depth.
3. A **Fix it** challenge: edit the broken block until it compiles. Often there is
   more than one valid fix, and finding a second one is good practice.

A tip for reading borrow checker errors: they nearly always point at three places.
That's where the borrow **starts**, the conflicting **action**, and the **later use** that
keeps the first borrow alive. Find all three before you change anything.
