"""Unit tests for multilingual keyword intent classification in ai-agent/intent.py."""

import sys
import unittest
from pathlib import Path

AI_AGENT_DIR = Path(__file__).resolve().parents[2] / "ai-agent"
if str(AI_AGENT_DIR) not in sys.path:
    sys.path.insert(0, str(AI_AGENT_DIR))

from intent import INTENTS, classify_intent_keywords, understand_message  # noqa: E402


class TestIntentClassification(unittest.TestCase):
    """Verify all 11 intents across English, Kannada, and Hindi plus edge cases."""

    def test_all_intents_three_phrasings_in_all_three_languages(self) -> None:
        samples = {
            "examination_query": {
                "en": [
                    "Where can I download my hall ticket?",
                    "When is the next internal exam?",
                    "Where can I check semester exam results?",
                ],
                "kn": [
                    "ನನ್ನ ಪರೀಕ್ಷೆಯ ಹಾಲ್ ಟಿಕೆಟ್ ಇನ್ನೂ ಬಂದಿಲ್ಲ",
                    "ಆಂತರಿಕ ಪರೀಕ್ಷೆ ಯಾವಾಗ ನಡೆಯುತ್ತದೆ?",
                    "ಪರೀಕ್ಷಾ ಫಲಿತಾಂಶವನ್ನು ಎಲ್ಲಿ ನೋಡಬಹುದು?",
                ],
                "hi": [
                    "मेरा परीक्षा हॉल टिकट अभी तक नहीं मिला है",
                    "आंतरिक परीक्षा कब होगी?",
                    "परीक्षा परिणाम कहाँ देख सकते हैं?",
                ],
            },
            "scholarship_information": {
                "en": [
                    "How do I apply for a scholarship?",
                    "What is the status of my financial aid?",
                    "Am I eligible for a stipend or freeship?",
                ],
                "kn": [
                    "ವಿದ್ಯಾರ್ಥಿವೇತನಕ್ಕೆ ಅರ್ಜಿ ಸಲ್ಲಿಸುವುದು ಹೇಗೆ?",
                    "ಆರ್ಥಿಕ ನೆರವು ಯೋಜನೆಯ ವಿವರ ನೀಡಿ",
                    "ನನ್ನ ವಿದ್ಯಾರ್ಥಿವೇತನ ಅರ್ಜಿ ಸ್ಥಿತಿ ಏನಾಗಿದೆ?",
                ],
                "hi": [
                    "मैं छात्रवृत्ति के लिए आवेदन कैसे करूँ?",
                    "वित्तीय सहायता की पात्रता क्या है?",
                    "मेरी स्कॉलरशिप का स्टेटस कैसे देखें?",
                ],
            },
            "attendance_information": {
                "en": [
                    "Where can I check my attendance?",
                    "What happens if I have an attendance shortage?",
                    "I was marked absent by mistake yesterday",
                ],
                "kn": [
                    "ನನ್ನ ಹಾಜರಾತಿಯನ್ನು ಎಲ್ಲಿ ಪರಿಶೀಲಿಸಬಹುದು?",
                    "ಹಾಜರಾತಿ ಕೊರತೆ ಇದ್ದರೆ ಏನು ಮಾಡಬೇಕು?",
                    "ನಿನ್ನೆ ನನ್ನನ್ನು ಗೈರು ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ",
                ],
                "hi": [
                    "मैं अपनी उपस्थिति कहाँ देख सकता हूँ?",
                    "कम उपस्थिति होने पर क्या नियम है?",
                    "मेरी कक्षा की हाजिरी गलत दर्ज हुई है",
                ],
            },
            "fee_information": {
                "en": [
                    "How do I pay my semester fees?",
                    "Where can I download my fee receipt?",
                    "What is the late fee policy after the due date?",
                ],
                "kn": [
                    "ಕಾಲೇಜು ಶುಲ್ಕವನ್ನು ಹೇಗೆ ಪಾವತಿಸಬೇಕು?",
                    "ನನ್ನ ಶುಲ್ಕದ ರಸೀದಿ ಎಲ್ಲಿ ಸಿಗುತ್ತದೆ?",
                    "ವಿಳಂಬ ಶುಲ್ಕ ಮತ್ತು ಬಾಕಿ ವಿವರ ತಿಳಿಸಿ",
                ],
                "hi": [
                    "सेमेस्टर फीस का भुगतान कैसे करें?",
                    "मुझे शुल्क की रसीद कहाँ मिलेगी?",
                    "विलंब शुल्क और बकाया की अंतिम तिथि क्या है?",
                ],
            },
            "hostel_complaint": {
                "en": [
                    "There is a water leak in my hostel room",
                    "How do I report a hostel maintenance issue?",
                    "Where can I contact the hostel warden?",
                ],
                "kn": [
                    "ವಿದ್ಯಾರ್ಥಿನಿಲಯದ ಕೊಠಡಿಯಲ್ಲಿ ದುರಸ್ತಿ ಸಮಸ್ಯೆ ಇದೆ",
                    "ಹಾಸ್ಟೆಲ್ ವಾರ್ಡನ್ ಅವರನ್ನು ಹೇಗೆ ಸಂಪರ್ಕಿಸಲಿ?",
                    "ನಮ್ಮ ವಸತಿ ಕೊಠಡಿಯಲ್ಲಿ ನೀರಿನ ಸಮಸ್ಯೆ ಇದೆ",
                ],
                "hi": [
                    "छात्रावास के कमरे में मरम्मत की जरूरत है",
                    "हॉस्टल वार्डन से शिकायत कैसे दर्ज करें?",
                    "मेस और आवास में पानी की समस्या है",
                ],
            },
            "admission_information": {
                "en": [
                    "How do I check admission eligibility?",
                    "Which certificates are needed for document verification?",
                    "Where can I download the admission prospectus?",
                ],
                "kn": [
                    "ಪ್ರವೇಶ ಅರ್ಹತೆ ಮತ್ತು ಪ್ರಕ್ರಿಯೆ ಹೇಗಿದೆ?",
                    "ಪ್ರವೇಶ ದಾಖಲೆ ಪರಿಶೀಲನೆಗೆ ಏನು ತರಬೇಕು?",
                    "ಕಾಲೇಜು ಅಡ್ಮಿಷನ್ ಮಾಹಿತಿಪುಸ್ತಕ ಎಲ್ಲಿ ಸಿಗುತ್ತದೆ?",
                ],
                "hi": [
                    "प्रवेश के लिए पात्रता क्या है?",
                    "दस्तावेज़ सत्यापन के लिए क्या लाना होगा?",
                    "नया एडमिशन और नामांकन प्रक्रिया कैसे होगी?",
                ],
            },
            "college_contact": {
                "en": [
                    "Which college office should I contact?",
                    "Where can I find department email and phone number?",
                    "What are the office hours for the help desk?",
                ],
                "kn": [
                    "ಸರಿಯಾದ ಕಾಲೇಜು ಸಂಪರ್ಕ ವಿವರ ಎಲ್ಲಿ ಸಿಗುತ್ತದೆ?",
                    "ವಿಭಾಗದ ಇಮೇಲ್ ಮತ್ತು ದೂರವಾಣಿ ಸಂಖ್ಯೆ ಬೇಕು",
                    "ಸಹಾಯ ಕೇಂದ್ರದ ಕಚೇರಿ ಸಮಯ ಯಾವುದು?",
                ],
                "hi": [
                    "अपनी समस्या के लिए किस कार्यालय से संपर्क करूँ?",
                    "विभाग का ईमेल और फोन नंबर कहाँ मिलेगा?",
                    "हेल्प डेस्क का कार्यालय समय क्या है?",
                ],
            },
            "human_request": {
                "en": [
                    "I want to speak to a human",
                    "Please connect me to support staff",
                    "Let me talk to a real person",
                ],
                "kn": [
                    "ನನಗೆ ಸಿಬ್ಬಂದಿಯೊಂದಿಗೆ ಮಾತನಾಡಲು ಸಹಾಯ ಮಾಡಿ",
                    "ದಯವಿಟ್ಟು ಅಧಿಕಾರಿಯೊಂದಿಗೆ ಮಾತನಾಡಿಸಿ",
                    "ನನಗೆ ಮಾನವ ಸಹಾಯ ಬೇಕಾಗಿದೆ",
                ],
                "hi": [
                    "मुझे किसी इंसान से बात करनी है",
                    "कृपया मुझे स्टाफ से बात करवाएँ",
                    "मैं किसी अधिकारी से बात करना चाहता हूँ",
                ],
            },
            "sensitive_complaint": {
                "en": [
                    "I want to report ragging on campus",
                    "Someone is threatening and harassing me",
                    "There is a medical emergency in the block",
                ],
                "kn": [
                    "ಕ್ಯಾಂಪಸ್‌ನಲ್ಲಿ ರ್ಯಾಗಿಂಗ್ ಮತ್ತು ಕಿರುಕುಳ ನಡೆಯುತ್ತಿದೆ",
                    "ನನಗೆ ಬೆದರಿಕೆ ಮತ್ತು ದೌರ್ಜನ್ಯ ಎದುರಾಗಿದೆ",
                    "ಇಲ್ಲಿ ತುರ್ತು ಅಪಾಯ ಪರಿಸ್ಥಿತಿ ಇದೆ",
                ],
                "hi": [
                    "मैं रैगिंग और उत्पीड़न की शिकायत करना चाहता हूँ",
                    "मुझे धमकी और भेदभाव का सामना करना पड़ रहा है",
                    "यहाँ एक आपातकालीन सुरक्षा स्थिति है",
                ],
            },
            "general_query": {
                "en": [
                    "Hello, what can you do?",
                    "Hi, how can you help me?",
                    "Good morning, I need some help",
                ],
                "kn": [
                    "ನಮಸ್ಕಾರ, ನೀವು ಏನು ಸಹಾಯ ಮಾಡಬಲ್ಲಿರಿ?",
                    "ಹಲೋ, ನನಗೆ ಸ್ವಲ್ಪ ಸಹಾಯ ಬೇಕು",
                    "ನಿಮ್ಮ ಸೇವೆಗಳ ಬಗ್ಗೆ ಮಾಹಿತಿ ನೀಡಿ",
                ],
                "hi": [
                    "नमस्ते, आप क्या मदद कर सकते हैं?",
                    "हेलो, मुझे थोड़ी मदद चाहिए",
                    "आप कौन-सी सेवाएँ प्रदान करते हैं?",
                ],
            },
            "unknown": {
                "en": [
                    "I have a problem",
                    "Banana spaceship orbit",
                    "xyz 98765 ???",
                ],
                "kn": [
                    "ನನಗೆ ಒಂದು ಸಮಸ್ಯೆ ಇದೆ",
                    "ಆಕಾಶ ಬಣ್ಣ ನೀಲಿ ಇದೆ",
                    "ಏನೂ ಗೊತ್ತಾಗುತ್ತಿಲ್ಲ 123",
                ],
                "hi": [
                    "मुझे एक समस्या है",
                    "आसमान का रंग नीला है",
                    "कुछ समझ नहीं आ रहा 456",
                ],
            },
        }

        self.assertEqual(set(samples.keys()), set(INTENTS))
        for expected_intent, lang_groups in samples.items():
            for lang_code, phrases in lang_groups.items():
                self.assertGreaterEqual(len(phrases), 3)
                for phrase in phrases:
                    with self.subTest(
                        expected_intent=expected_intent,
                        language=lang_code,
                        phrase=phrase,
                    ):
                        actual = classify_intent_keywords(phrase, lang_code)
                        self.assertEqual(actual, expected_intent)

    def test_priority_and_word_boundaries(self) -> None:
        # Sensitive keywords must override hostel/other domain keywords.
        self.assertEqual(
            classify_intent_keywords("I am facing ragging and harassment in the hostel", "en"),
            "sensitive_complaint",
        )
        # Explicit human request overrides general/topic keywords.
        self.assertEqual(
            classify_intent_keywords("I asked about fees earlier, connect me to a human", "en"),
            "human_request",
        )
        # Word boundaries prevent false matches ("which" != "hi", "example" != "exam", "coffee" != "fee").
        self.assertEqual(
            classify_intent_keywords("which example of coffee do you like", "en"),
            "unknown",
        )

    def test_empty_and_code_mixed_inputs(self) -> None:
        self.assertEqual(classify_intent_keywords("", "en"), "unknown")
        self.assertEqual(classify_intent_keywords(None), "unknown")
        self.assertEqual(
            classify_intent_keywords("ನನ್ನ hall ticket ಇನ್ನೂ ಬಂದಿಲ್ಲ"),
            "examination_query",
        )
        self.assertEqual(
            classify_intent_keywords("मेरा scholarship अभी तक नहीं आया"),
            "scholarship_information",
        )

    def test_understand_message_stub_shape(self) -> None:
        result = understand_message("Where can I check my attendance?")
        self.assertEqual(result["intent"], "attendance_information")
        self.assertEqual(result["category"], "attendance")
        self.assertFalse(result["needs_clarification"])
        self.assertFalse(result["is_sensitive"])
        self.assertFalse(result["wants_human"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
