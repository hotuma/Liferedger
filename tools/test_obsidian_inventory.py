import tempfile
import unittest
from pathlib import Path
from obsidian_formats import date_candidate, note_shape
from obsidian_inventory import inspect

class InventoryTests(unittest.TestCase):
    def test_dates(self):
        self.assertEqual(date_candidate("240229.md"), "2024-02-29")
        self.assertEqual(date_candidate("250101 2.md"), "2025-01-01")
        self.assertEqual(date_candidate("2025-01-01.md"), "2025-01-01")
        self.assertIsNone(date_candidate("250229.md"))
        self.assertIsNone(date_candidate("ideas.md"))

    def test_attachment(self):
        self.assertTrue(note_shape("![[example.png]]")["attachment_only"])
        self.assertFalse(note_shape("text\n![[example.png]]")["attachment_only"])

    def test_inventory(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            p=root/"250101 2.md"
            p.write_text("- [x] done\n- [ ] planned", encoding="utf-8")
            before=p.read_bytes()
            rows=list(inspect(root))
            self.assertEqual(len(rows),1)
            self.assertEqual(rows[0]["date_candidate"],"2025-01-01")
            self.assertEqual([t["completed"] for t in rows[0]["tasks"]],[True,False])
            self.assertEqual(p.read_bytes(),before)

if __name__=="__main__":
    unittest.main()
