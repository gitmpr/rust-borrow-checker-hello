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
   error. The heading tells you which error code to expect, and each error code in
   the output links to its full explanation.
3. **Fix tabs** above each broken block. Try to fix it yourself first, then click a
   `Fix:` tab. It loads that solution and runs it. `Broken` takes you back, and if
   you edited the code yourself, a `Mine` tab keeps your attempt so you can flip
   between it and the official fix.

Whatever is in the editor is compared with the original broken code. Changed lines
are tinted, the exact changed characters are underlined, and a diff panel under the
code shows removed and added lines. The **diff** button in the top bar switches either
view on or off.

Terms with a dotted underline, like
<abbr title="A short explanation appears when you hover over, tap, or tab to a term with a dotted underline.">this one</abbr>,
show a short explanation when you hover over or tap them.

A tip for reading borrow checker errors: they nearly always point at three places.
That's where the borrow **starts**, the conflicting **action**, and the **later use** that
keeps the first borrow alive. Find all three before you change anything.
