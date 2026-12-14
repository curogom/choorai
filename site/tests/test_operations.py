"""Run each published operations example before and after its one-line edit."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

DATA = Path(__file__).resolve().parents[1] / 'src/data/operations'


class OperationsExamples(unittest.TestCase):
    def test_published_results(self):
        lessons = json.loads((DATA / "lessons.json").read_text(encoding="utf-8"))
        for lesson in lessons:
            with self.subTest(lesson=lesson["slug"]), tempfile.TemporaryDirectory() as folder:
                script = Path(folder) / lesson["file"]
                original = (DATA / script.name).read_text(encoding="utf-8")
                old, new = lesson["change"]
                self.assertEqual(original.splitlines().count(old), 1)
                self.assertNotEqual(lesson["before"], lesson["after"])
                for code, result in [(original, "before"), (original.replace(old, new, 1), "after")]:
                    script.write_text(code, encoding="utf-8")
                    run = subprocess.run(
                        [sys.executable, "-I", script.name], cwd=folder,
                        capture_output=True, text=True, timeout=10, check=True,
                    )
                    self.assertEqual(run.stderr, "")
                    self.assertEqual(run.stdout.strip(), lesson[result])


if __name__ == "__main__":
    unittest.main()
