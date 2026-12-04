"""Unit tests for Phase 7 whitelisted tools and ticket confirmation in agent.py."""

import sys
import unittest
from pathlib import Path
from unittest.mock import patch

AI_AGENT_DIR = Path(__file__).resolve().parents[2] / "ai-agent"
if str(AI_AGENT_DIR) not in sys.path:
    sys.path.insert(0, str(AI_AGENT_DIR))

import agent  # noqa: E402
import tools  # noqa: E402


class _FailingTicketService(tools.TicketService):
    """Test double that raises an error when creating or fetching tickets."""

    def create_ticket(self, conversation_id, category, description, language, escalation_reason=None):
        raise RuntimeError("Database connection timed out")

    def get_ticket(self, ticket_id):
        raise RuntimeError("Database connection timed out")


class _UnconfirmedTicketService(tools.TicketService):
    """Test double that returns success=False with no ticket ID."""

    def create_ticket(self, conversation_id, category, description, language, escalation_reason=None):
        return {"success": False, "ticket_id": None, "error": "Service busy"}

    def get_ticket(self, ticket_id):
        return {"success": False, "ticket": None, "error": "Unavailable"}


class TestPhase7Tools(unittest.TestCase):
    """Verify argument validation, MockTicketService, failing services, and audit logs."""

    def setUp(self) -> None:
        tools.clear_tool_logs()

    def test_search_kb_validates_inputs_and_returns_matches(self) -> None:
        audit_log: list[dict] = []
        ok = tools.search_kb("attendance", language="en", top_k=2, tool_log=audit_log)
        self.assertTrue(ok["success"])
        self.assertTrue(ok["results"])
        self.assertIsNone(ok["error"])
        self.assertEqual(len(audit_log), 1)
        self.assertEqual(audit_log[0]["tool"], "search_kb")

        bad_lang = tools.search_kb("attendance", language="fr")
        self.assertFalse(bad_lang["success"])
        self.assertEqual(bad_lang["results"], [])

        bad_query = tools.search_kb("   ")
        self.assertFalse(bad_query["success"])

    def test_create_ticket_rejects_invalid_category_description_and_language(self) -> None:
        mock_service = tools.MockTicketService()

        bad_cat = tools.create_ticket(
            category="invalid_category",
            description="Need help",
            language="en",
            ticket_service=mock_service,
        )
        self.assertFalse(bad_cat["success"])
        self.assertIsNone(bad_cat["ticket_id"])
        self.assertIn("Invalid category", bad_cat["error"])

        bad_lang = tools.create_ticket(
            category="fees",
            description="Fee receipt missing",
            language="de",
            ticket_service=mock_service,
        )
        self.assertFalse(bad_lang["success"])
        self.assertIsNone(bad_lang["ticket_id"])

        empty_desc = tools.create_ticket(
            category="fees",
            description="   ",
            language="en",
            ticket_service=mock_service,
        )
        self.assertFalse(empty_desc["success"])
        self.assertIsNone(empty_desc["ticket_id"])

        too_long = tools.create_ticket(
            category="fees",
            description="x" * (tools.MAX_DESCRIPTION_LENGTH + 1),
            language="en",
            ticket_service=mock_service,
        )
        self.assertFalse(too_long["success"])
        self.assertIsNone(too_long["ticket_id"])

    def test_mock_ticket_service_creates_and_fetches_ticket(self) -> None:
        mock_service = tools.MockTicketService()
        audit_log: list[dict] = []

        created = tools.create_ticket(
            category="hostel",
            description="Water leak in room 204",
            language="en",
            conversation_id="conv_55",
            ticket_service=mock_service,
            tool_log=audit_log,
        )
        self.assertEqual(
            created,
            {"success": True, "ticket_id": "TKT-MOCK-001", "error": None},
        )

        fetched = tools.get_ticket("TKT-MOCK-001", ticket_service=mock_service, tool_log=audit_log)
        self.assertTrue(fetched["success"])
        self.assertEqual(fetched["ticket"]["category"], "hostel")
        self.assertTrue(fetched["ticket"]["mock"])
        self.assertEqual(len(audit_log), 2)

    def test_failing_and_unconfirmed_ticket_services_never_return_ticket_id(self) -> None:
        failing = tools.create_ticket(
            category="examination",
            description="Hall ticket mismatch",
            language="en",
            ticket_service=_FailingTicketService(),
        )
        self.assertFalse(failing["success"])
        self.assertIsNone(failing["ticket_id"])
        self.assertIn("Database connection timed out", failing["error"])

        unconfirmed = tools.create_ticket(
            category="examination",
            description="Hall ticket mismatch",
            language="en",
            ticket_service=_UnconfirmedTicketService(),
        )
        self.assertFalse(unconfirmed["success"])
        self.assertIsNone(unconfirmed["ticket_id"])

    def test_agent_sets_ticket_id_only_when_service_confirms(self) -> None:
        mock_service = tools.MockTicketService()
        audit_log: list[dict] = []

        confirmed_res = agent.handle_message(
            "Please connect me to a human",
            ticket_service=mock_service,
            audit_trail=audit_log,
        )
        self.assertEqual(confirmed_res["status"], "escalated")
        self.assertTrue(confirmed_res["escalation_required"])
        self.assertEqual(confirmed_res["ticket_id"], "TKT-MOCK-001")
        self.assertIn("TKT-MOCK-001", confirmed_res["reply"])
        self.assertEqual(audit_log[-1]["tool"], "create_ticket")
        self.assertTrue(audit_log[-1]["success"])

        failed_res = agent.handle_message(
            "Please connect me to a human",
            ticket_service=_FailingTicketService(),
            audit_trail=audit_log,
        )
        self.assertEqual(failed_res["status"], "escalated")
        self.assertTrue(failed_res["escalation_required"])
        self.assertIsNone(failed_res["ticket_id"])
        self.assertIn("could not be created yet", failed_res["reply"].lower())

        with patch(
            "intent.call_llm_json",
            return_value={
                "intent": "hostel_complaint",
                "category": "hostel",
                "english_search_query": "hostel maintenance water leak",
                "needs_clarification": False,
                "clarifying_question": None,
                "is_sensitive": False,
                "wants_human": False,
            },
        ):
            repeated_res = agent.handle_message(
                "I complained about hostel water leak multiple times and it is still not resolved",
                ticket_service=mock_service,
            )
        self.assertEqual(repeated_res["status"], "escalated")
        self.assertEqual(repeated_res["ticket_id"], "TKT-MOCK-002")


if __name__ == "__main__":
    unittest.main(verbosity=2)
