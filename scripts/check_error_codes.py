"""Verify that every `compile_fail,EXXXX` block in the book fails with that exact code.

Stable rustdoc (and therefore `mdbook test`) checks that such blocks fail to
compile, but ignores the error code. This script fills that gap.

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
    print(f"\n{failures} failure(s)")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
