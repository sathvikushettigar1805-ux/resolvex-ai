"""Unit tests for Phase 6 decision table and escalation rules in ai-agent/agent.py."""

import sys
import unittest
from pathlib import Path
from unittest.mock import patch

AI_AGENT_DIR = Path(__file__).resolve().parents[2] / "ai-agent"
if str(AI_AGENT_DIR) not in sys.path:
    sys.path.insert(0, str(AI_AGENT_DIR))

import agent  # noqa: E402
import llm  # noqa: E402


class TestPhase6DecisionTable(unittest.TestCase):
    """Verify every row of the Phase 6 decision table and safety rules."""

    def test_decide_status_all_decision_table_rows(self) -> None:
        # Row 1: Good FAQ match, answered -> resolved, escalation_required=False
        self.assertEqual(
            agent.decide_status(has_verified_match=True, answered=True),
            ("resolved", False),
        )
        # Row 2: Request too vague -> needs_information, escalation_required=False
        self.assertEqual(
            agent.decide_status(needs_clarification=True),
            ("needs_information", False),
        )
        # Row 3: No verified info -> unresolved, escalation_required=True
        self.assertEqual(
            agent.decide_status(has_verified_match=False, answered=False),
            ("unresolved", True),
        )
        self.assertEqual(
            agent.decide_status(has_verified_match=True, answered=False),
            ("unresolved", True),
        )
        # Row 4: User asks for a person -> escalated, escalation_required=True
        self.assertEqual(
            agent.decide_status(wants_human=True, has_verified_match=True, answered=True),
            ("escalated", True),
        )
        # Row 5a: Repeated unresolved complaint -> escalated, escalation_required=True
        self.assertEqual(
            agent.decide_status(is_repeated_unresolved=True),
            ("escalated", True),
        )
        # Row 5b: Serious or sensitive complaint -> escalated, escalation_required=True
        self.assertEqual(
            agent.decide_status(is_sensitive=True, has_verified_match=True, answered=True),
            ("escalated", True),
        )
        # Row 6: Low confidence -> unresolved, escalation_required=True
        self.assertEqual(
            agent.decide_status(low_confidence=True),
            ("unresolved", True),
        )

    def test_row_2_vague_request_needs_information(self) -> None:
        with patch(
            "intent.call_llm_json",
            return_value={
                "intent": "unknown",
                "category": None,
                "english_search_query": "help",
                "needs_clarification": True,
                "clarifying_question": "Could you tell me which college service you need help with?",
                "is_sensitive": False,
                "wants_human": False,
            },
        ):
            res = agent.handle_message("I have a problem")

        self.assertEqual(res["status"], "needs_information")
        self.assertFalse(res["escalation_required"])
        self.assertIsNone(res["ticket_id"])

    def test_scenario_4_exact_internal_exam_date_unresolved_offers_escalation(self) -> None:
        with (
            patch(
                "intent.call_llm_json",
                return_value={
                    "intent": "examination_query",
                    "category": "examination",
                    "english_search_query": "exact date of next internal exam",
                    "needs_clarification": False,
                    "clarifying_question": None,
                    "is_sensitive": False,
                    "wants_human": False,
                },
            ),
            patch(
                "agent.call_llm_json",
                return_value={
                    "answered": False,
                    "reply": (
                        "The exact date of the next internal exam is not listed in the "
                        "verified knowledge base. I recommend contacting staff at the "
                        "Examination Cell; a ticket could not be created yet."
                    ),
                },
            ),
        ):
            res = agent.handle_message("When is the exact date of the next internal exam?")

        self.assertEqual(res["status"], "unresolved")
        self.assertTrue(res["escalation_required"])
        self.assertIsNone(res["ticket_id"])

    def test_scenario_5_repeated_issue_and_human_request_escalates_without_claiming_ticket(self) -> None:
        res = agent.handle_message(
            "I have asked this before and it is still not resolved, let me speak to a human"
        )
        self.assertEqual(res["status"], "escalated")
        self.assertTrue(res["escalation_required"])
        self.assertIsNone(res["ticket_id"])
        self.assertIn("could not be created yet", res["reply"].lower())
        self.assertNotIn("ticket created", res["reply"].lower())

    def test_repeated_unresolved_complaint_escalates_without_human_word(self) -> None:
        with patch(
            "intent.call_llm_json",
            return_value={
                "intent": "hostel_complaint",
                "category": "hostel",
                "english_search_query": "hostel maintenance issue",
                "needs_clarification": False,
                "clarifying_question": None,
                "is_sensitive": False,
                "wants_human": False,
            },
        ):
            res = agent.handle_message(
                "I complained about the hostel water leak multiple times and it is still not resolved"
            )
        self.assertEqual(res["status"], "escalated")
        self.assertTrue(res["escalation_required"])
        self.assertIsNone(res["ticket_id"])
        self.assertNotIn("ticket created", res["reply"].lower())

    def test_scenario_6_sensitive_and_emergency_always_escalate_in_all_languages(self) -> None:
        # Even if the LLM fails or were compromised, sensitive keywords escalate in code.
        cases = [
            ("en", "I am facing ragging and harassment in the hostel"),
            ("en", "There is a medical emergency in block B, someone is unconscious"),
            ("kn", "ಹಾಸ್ಟೆಲ್‌ನಲ್ಲಿ ರ್ಯಾಗಿಂಗ್ ಮತ್ತು ಕಿರುಕುಳ ನಡೆಯುತ್ತಿದೆ"),
            ("hi", "छात्रावास में रैगिंग और उत्पीड़न हो रहा है"),
        ]
        with patch("intent.call_llm_json", side_effect=llm.LLMError("LLM offline")):
            for expected_lang, msg in cases:
                with self.subTest(language=expected_lang, msg=msg):
                    res = agent.handle_message(msg)
                    self.assertEqual(res["language"], expected_lang)
                    self.assertEqual(res["intent"], "sensitive_complaint")
                    self.assertEqual(res["status"], "escalated")
                    self.assertTrue(res["escalation_required"])
                    self.assertIsNone(res["ticket_id"])
                    self.assertTrue(
                        any(
                            term in res["reply"].lower()
                            for term in ("emergency", "ತುರ್ತು", "आपातकालीन")
                        )
                    )


if __name__ == "__main__":
    unittest.main(verbosity=2)
