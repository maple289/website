"""Compile only the files in the validated Storage overlay (run from the build directory)."""
import hashlib
import os
from pathlib import Path
import re
import subprocess
import sys


def compile_overlay(esbuild):
    for line in Path("SHA256SUMS").read_text().splitlines():
        expected, name = line.split()
        dest = Path("overlay", name)
        dest.parent.mkdir(parents=True, exist_ok=True)
        source = Path("src", name).with_suffix(".ts").read_text(encoding="utf-8")

        def resolve(match):
            # Mirror Storage's aliases in the existing dist/ tree.
            target = os.path.join(match[1], match[2])
            relative = Path(os.path.relpath(target, Path(name).parent)).as_posix()
            return "from '" + (relative if relative.startswith(".") else "./" + relative) + "'"

        source = re.sub(r"from '@(storage|internal)/([^']+)'", resolve, source)
        data = subprocess.check_output(
            [esbuild, "--loader=ts", "--platform=node", "--target=node24", "--format=cjs"],
            input=source.encode(),
        )
        if hashlib.sha256(data).hexdigest() != expected:
            raise SystemExit(f"Storage overlay checksum mismatch: {name}")
        dest.write_bytes(data)


if __name__ == "__main__":
    compile_overlay(sys.argv[1])
