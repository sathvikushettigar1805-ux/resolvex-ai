"""Contract tests for the ResolveX AI agent output shape and invariants."""

import sys
import unittest
from pathlib import Path
from unittest.mock import patch

AI_AGENT_DIR = Path(__file__).resolve().parents[2] / "ai-agent"
if str(AI_AGENT_DIR) not in sys.path:
    sys.path.insert(0, str(AI_AGENT_DIR))

from agent import ALLOWED_LANGUAGES, ALLOWED_STATUSES, handle_message  # noqa: E402

EXPECTED_KEYS = {
    "conversation_id",
    "reply",
    "language",
    "intent",
    "status",
    "sources",
    "escalation_required",
    "ticket_id",
}


class TestAgentContract(unittest.TestCase):
    """Verify handle_message returns the exact shared contract shape and values."""

    def _assert_valid_contract(self, result: dict) -> None:
        self.assertIsInstance(result, dict)
        self.assertEqual(set(result.keys()), EXPECTED_KEYS)
        self.assertIsInstance(result["conversation_id"], str)
        self.assertTrue(result["conversation_id"])
        self.assertIsInstance(result["reply"], str)
        self.assertTrue(result["reply"])
        self.assertIn(result["language"], ALLOWED_LANGUAGES)
        self.assertIsInstance(result["intent"], str)
        self.assertTrue(result["intent"])
        self.assertIn(result["status"], ALLOWED_STATUSES)
        self.assertIsInstance(result["sources"], list)
        for source in result["sources"]:
            self.assertIsInstance(source, dict)
            self.assertIsInstance(source.get("title"), str)
            self.assertIsInstance(source.get("reference"), str)
        self.assertIsInstance(result["escalation_required"], bool)
        self.assertIsNone(result["ticket_id"])

    def test_resolved_scholarship_response_contract(self) -> None:
        with (
            patch(
                "intent.call_llm_json",
                return_value={
                    "intent": "scholarship_information",
                    "category": "scholarship",
                    "english_search_query": "scholarship eligibility apply",
                    "needs_clarification": False,
                    "clarifying_question": None,
                    "is_sensitive": False,
                    "wants_human": False,
                },
            ),
            patch(
                "agent.call_llm_json",
                return_value={
                    "answered": True,
                    "reply": "Check the current scholarship scheme notice and portal before applying.",
                },
            ),
        ):
            result = handle_message("Tell me about scholarships")

        self._assert_valid_contract(result)
        self.assertEqual(result["conversation_id"], "conv_001")
        self.assertEqual(result["language"], "en")
        self.assertEqual(result["intent"], "scholarship_information")
        self.assertEqual(result["status"], "resolved")
        self.assertFalse(result["escalation_required"])
        self.assertTrue(result["sources"])
        self.assertEqual(result["sources"][0]["reference"], "scholarship_application")

    def test_accepts_integer_conversation_id(self) -> None:
        result = handle_message("Please connect me to a human", conversation_id=42)
        self._assert_valid_contract(result)
        self.assertEqual(result["conversation_id"], "42")

    def test_human_request_escalates_without_inventing_ticket(self) -> None:
        result = handle_message("Please connect me to a HUMAN agent")
        self._assert_valid_contract(result)
        self.assertEqual(result["intent"], "human_request")
        self.assertEqual(result["status"], "escalated")
        self.assertTrue(result["escalation_required"])
        self.assertEqual(result["sources"], [])
        self.assertIsNone(result["ticket_id"])

    def test_preserves_valid_language_and_conversation_id(self) -> None:
        result = handle_message(
            "hi",
            language="kn",
            conversation_id="conv_999",
        )
        self._assert_valid_contract(result)
        self.assertEqual(result["language"], "kn")
        self.assertEqual(result["conversation_id"], "conv_999")

    def test_unsupported_language_defaults_to_english(self) -> None:
        result = handle_message("hi", language="fr", conversation_id="  ")
        self._assert_valid_contract(result)
        self.assertEqual(result["language"], "en")
        self.assertEqual(result["conversation_id"], "conv_001")


if __name__ == "__main__":
    unittest.main(verbosity=2)
