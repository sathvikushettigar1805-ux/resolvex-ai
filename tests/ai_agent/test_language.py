"""Unit tests for script-based language detection in ai-agent/language.py."""

import sys
import unittest
from pathlib import Path

AI_AGENT_DIR = Path(__file__).resolve().parents[2] / "ai-agent"
if str(AI_AGENT_DIR) not in sys.path:
    sys.path.insert(0, str(AI_AGENT_DIR))

from language import detect_language  # noqa: E402


class TestLanguageDetection(unittest.TestCase):
    """Verify English, Kannada, Hindi, mixed, and edge-case detection."""

    def test_english_sentences(self) -> None:
        sentences = [
            "Where can I download my examination hall ticket?",
            "How do I apply for a merit scholarship?",
            "What is the minimum attendance percentage required?",
            "When is the last date to pay semester fees?",
            "There is a water leak in the boys hostel block.",
        ]
        for sentence in sentences:
            with self.subTest(sentence=sentence):
                self.assertEqual(detect_language(sentence), "en")

    def test_kannada_sentences(self) -> None:
        sentences = [
            "ನನ್ನ ಪರೀಕ್ಷೆಯ ಹಾಲ್ ಟಿಕೆಟ್ ಅನ್ನು ಎಲ್ಲಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಬಹುದು?",
            "ವಿದ್ಯಾರ್ಥಿವೇತನಕ್ಕೆ ಅರ್ಜಿ ಸಲ್ಲಿಸುವುದು ಹೇಗೆ?",
            "ನನ್ನ ಹಾಜರಾತಿ ಶೇಕಡಾವಾರು ಎಷ್ಟು ಇದೆ?",
            "ಕಾಲೇಜು ಶುಲ್ಕವನ್ನು ಪಾವತಿಸುವ ಕೊನೆಯ ದಿನಾಂಕ ಯಾವಾಗ?",
            "ಹಾಸ್ಟೆಲ್ ಕೋಣೆಯಲ್ಲಿ ವಿದ್ಯುತ್ ಸಮಸ್ಯೆ ಇದೆ.",
        ]
        for sentence in sentences:
            with self.subTest(sentence=sentence):
                self.assertEqual(detect_language(sentence), "kn")

    def test_hindi_sentences(self) -> None:
        sentences = [
            "मैं छात्रवृत्ति के लिए आवेदन कैसे कर सकता हूँ?",
            "मेरा परीक्षा हॉल टिकट अभी तक नहीं मिला है।",
            "न्यूनतम उपस्थिति प्रतिशत कितना होना चाहिए?",
            "सेमेस्टर फीस जमा करने की अंतिम तिथि क्या है?",
            "हॉस्टल के कमरे में पानी की समस्या है।",
        ]
        for sentence in sentences:
            with self.subTest(sentence=sentence):
                self.assertEqual(detect_language(sentence), "hi")

    def test_mixed_hindi_and_english(self) -> None:
        # Hindi-dominant mixed message should resolve to Hindi.
        self.assertEqual(
            detect_language("मेरा hall ticket अभी तक नहीं आया है!"),
            "hi",
        )
        # English-dominant mixed message should resolve to English.
        self.assertEqual(
            detect_language("Please help me check my छात्रवृत्ति status today."),
            "en",
        )

    def test_edge_cases_and_romanised_text(self) -> None:
        self.assertEqual(detect_language(""), "en")
        self.assertEqual(detect_language(None), "en")
        self.assertEqual(detect_language("12345 ??? !!!   "), "en")
        self.assertEqual(detect_language("namma hall ticket baralilla"), "en")


if __name__ == "__main__":
    unittest.main(verbosity=2)
