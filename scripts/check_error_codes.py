"""Check the book's code blocks beyond what `mdbook test` covers.

1. Every `compile_fail,EXXXX` block fails with that exact error code. Stable
   rustdoc (and therefore `mdbook test`) checks that such blocks fail to compile,
   but ignores the error code.
2. Every `rust,fix` block starts with a `// fix: <label>` line and sits directly
   after a `compile_fail` block (or after another fix block for the same one),
   which is what theme/fixes.js expects.

Usage: python3 scripts/check_error_codes.py
"""

import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

BLOCK = re.compile(r"^```rust,([^\n]*)\n(.*?)^```", re.MULTILINE | re.DOTALL)
CODE = re.compile(r"E\d{4}")
FIX_LABEL = re.compile(r"^\s*//\s*fix:\s*\S")


def expected_failures(book_dir: Path):
    for md in sorted(book_dir.glob("*.md")):
        text = md.read_text()
        for match in BLOCK.finditer(text):
            attrs = match.group(1).split(",")
            if "compile_fail" not in attrs:
                continue
            codes = [a for a in attrs if CODE.fullmatch(a)]
            line = text[: match.start()].count("\n") + 1
            yield md, line, codes, match.group(2)


def fix_structure_problems(book_dir: Path):
    for md in sorted(book_dir.glob("*.md")):
        text = md.read_text()
        prev_end, prev_kind = None, None
        for match in BLOCK.finditer(text):
            attrs = match.group(1).split(",")
            line = text[: match.start()].count("\n") + 1
            kind = "fix" if "fix" in attrs else "fail" if "compile_fail" in attrs else "other"
            if kind == "fix":
                adjacent = prev_end is not None and not text[prev_end: match.start()].strip()
                if not adjacent or prev_kind not in ("fail", "fix"):
                    yield f"{md.name}:{line} fix block is not directly after a compile_fail block"
                if not FIX_LABEL.match(match.group(2)):
                    yield f"{md.name}:{line} fix block does not start with '// fix: <label>'"
            prev_end, prev_kind = match.end(), kind


def emitted_codes(source: str, workdir: Path) -> set[str]:
    src = workdir / "snippet.rs"
    src.write_text(source)
    result = subprocess.run(
        ["rustc", "--edition", "2024", "--emit=metadata", "--error-format=json",
         "--crate-name", "snippet", "--out-dir", str(workdir), str(src)],
        capture_output=True, text=True,
    )
    codes = set()
    for line in result.stderr.splitlines():
        try:
            diag = json.loads(line)
        except json.JSONDecodeError:
            continue
        if diag.get("level") == "error" and diag.get("code"):
            codes.add(diag["code"]["code"])
    return codes


def main() -> int:
    book_dir = Path(__file__).resolve().parent.parent / "src"
    failures = 0
    with tempfile.TemporaryDirectory() as tmp:
        for md, line, expected, source in expected_failures(book_dir):
            got = emitted_codes(source, Path(tmp))
            missing = [c for c in expected if c not in got]
            status = "ok  " if expected and not missing else "FAIL"
            failures += status == "FAIL"
            print(f"{status} {md.name}:{line} expected {expected or 'a code'} got {sorted(got)}")
    for problem in fix_structure_problems(book_dir):
        failures += 1
        print(f"FAIL {problem}")
    print(f"\n{failures} failure(s)")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
