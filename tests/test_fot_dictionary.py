from pathlib import Path
import sys
import unittest
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/"tools"))
import fot_dictionary as dictionary


class DictionaryMetadataTests(unittest.TestCase):
    def test_language_uses_entry_marker_not_etymology(self):
        for number, definition, language in (
            ("H2", "(Chaldee); father", "Aramaic"),
            ("H192", "Of Chaldee derivation", "Hebrew"),
            ("H6211", "The second form is Chaldee", "Hebrew"),
            ("H3734", "Chaldee the same", "Hebrew"),
            ("G5", "Of Chaldee origin", "Greek"),
        ):
            self.assertEqual(dictionary.language(number, ["", "", "", "", definition]), language)

    def test_search_normalization_preserves_original_letter_sequences(self):
        self.assertEqual(dictionary.normalize("λόγος"), "λογος")
        self.assertEqual(dictionary.normalize("אֱלֹהִים"), "אלהים")
        self.assertEqual(dictionary.normalize("'ăb"), "'ab")


if __name__ == "__main__":
    unittest.main()
