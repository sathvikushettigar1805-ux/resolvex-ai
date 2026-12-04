"""Unit tests for verified FAQ retrieval in ai-agent/retrieval.py."""

import sys
import unittest
from pathlib import Path

AI_AGENT_DIR = Path(__file__).resolve().parents[2] / "ai-agent"
if str(AI_AGENT_DIR) not in sys.path:
    sys.path.insert(0, str(AI_AGENT_DIR))

from retrieval import DB_FAQ_PATH, MIN_SCORE, MOCK_FAQ_PATH, search_knowledge  # noqa: E402


class TestRetrieval(unittest.TestCase):
    """Verify BM25 ranking, threshold filtering, localization, and mock/DB sources."""

    def test_expected_top_results_for_eight_plus_queries(self) -> None:
        cases = [
            ("Where can I check my attendance?", "attendance", "attendance_records"),
            ("How do I apply for a scholarship?", "scholarship", "scholarship_application"),
            ("There is a water leak repair problem in my hostel room", "hostel", "hostel_maintenance"),
            ("Where can I download my examination hall ticket?", "examination", "examination_hall_ticket"),
            ("How do I pay my college fees and get a receipt?", "fees", "fees_payment_receipt"),
            ("Which documents are required for admission verification?", "admission", "admission_document_checklist"),
            ("Which college office should I contact?", "college_contacts", "college_contact_routing"),
            ("What should I do if my attendance is below required level?", "attendance", "attendance_shortage"),
            ("How can I check my scholarship application status?", "scholarship", "scholarship_status"),
        ]
        for query, expected_category, expected_reference in cases:
            with self.subTest(query=query):
                results = search_knowledge(query, language="en", top_k=3)
                self.assertTrue(results, msg=f"No results returned for {query!r}")
                top = results[0]
                self.assertEqual(top["category"], expected_category)
                self.assertEqual(top["reference"], expected_reference)
                self.assertGreaterEqual(top["score"], MIN_SCORE)
                for key in ("id", "category", "title", "question", "answer", "source", "reference", "score"):
                    self.assertIn(key, top)

    def test_mock_faq_file_also_retrieves_cleanly(self) -> None:
        mock_cases = [
            ("Where can I check my attendance?", "attendance", "mock_attendance_records"),
            ("How do I apply for a scholarship?", "scholarship", "mock_scholarship_application"),
            ("How do I report a hostel water leak repair?", "hostel", "mock_hostel_maintenance"),
            ("Where can I download my hall ticket?", "examination", "mock_examination_hall_ticket"),
            ("How do I pay fees and download a receipt?", "fees", "mock_fees_payment_receipt"),
            ("Which certificates are required for admission verification?", "admission", "mock_admission_documents"),
            ("Where are department email and office hours?", "college_contacts", "mock_college_contact_details"),
        ]
        for query, expected_category, expected_ref in mock_cases:
            with self.subTest(query=query):
                results = search_knowledge(query, faq_path=MOCK_FAQ_PATH)
                self.assertTrue(results)
                self.assertEqual(results[0]["category"], expected_category)
                self.assertEqual(results[0]["reference"], expected_ref)

    def test_nonsense_and_empty_queries_return_no_results_above_min_score(self) -> None:
        for query in (
            "",
            "   ",
            "banana spaceship quantum toaster",
            "xyzzy 998877 foobar",
        ):
            with self.subTest(query=query):
                self.assertEqual(search_knowledge(query), [])

    def test_vague_generic_query_does_not_false_match_above_min_score(self) -> None:
        self.assertEqual(search_knowledge("I have a problem"), [])

    def test_multilingual_search_and_localized_output(self) -> None:
        kn_results = search_knowledge("ಹಾಲ್ ಟಿಕೆಟ್", language="kn")
        self.assertTrue(kn_results)
        self.assertEqual(kn_results[0]["category"], "examination")
        self.assertIn("ಹಾಲ್ ಟಿಕೆಟ್", kn_results[0]["answer"])

        hi_results = search_knowledge("छात्रवृत्ति", language="hi")
        self.assertTrue(hi_results)
        self.assertEqual(hi_results[0]["category"], "scholarship")
        self.assertIn("छात्रवृत्ति", hi_results[0]["answer"])

    def test_top_k_and_category_filter_respected(self) -> None:
        self.assertTrue(DB_FAQ_PATH.exists())
        results = search_knowledge("exam hall ticket timetable results", top_k=2, category="exam")
        self.assertLessEqual(len(results), 2)
        self.assertTrue(all(item["category"] == "examination" for item in results))


if __name__ == "__main__":
    unittest.main(verbosity=2)
