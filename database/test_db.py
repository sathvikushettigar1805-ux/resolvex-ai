"""Standalone smoke tests for the ResolveX database module."""

import json
import tempfile
import unittest
from pathlib import Path

if __package__:
    from .db import (
        add_message,
        create_conversation,
        create_ticket,
        get_audit_logs,
        get_conversation_history,
        get_ticket_by_id,
        get_tickets,
        init_db,
        log_audit_event,
        search_knowledge_base,
        update_ticket,
    )
else:
    from db import (
        add_message,
        create_conversation,
        create_ticket,
        get_audit_logs,
        get_conversation_history,
        get_ticket_by_id,
        get_tickets,
        init_db,
        log_audit_event,
        search_knowledge_base,
        update_ticket,
    )


class DatabaseSmokeTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "test_resolvex.db"
        init_db(self.db_path)

    def tearDown(self):
        self.temp_dir.cleanup()

    def test_initialization_and_multilingual_faq_search(self):
        init_db(self.db_path)
        conversation = create_conversation("kn", self.db_path)
        self.assertEqual(conversation["preferred_language"], "kn")

        english_results = search_knowledge_base(
            "hall ticket", category="exams", language="en"
        )
        kannada_results = search_knowledge_base(
            "ಹಾಲ್ ಟಿಕೆಟ್", category="examination", language="kn"
        )
        self.assertTrue(english_results)
        self.assertEqual(english_results[0]["reference"], "examination_hall_ticket")
        self.assertTrue(kannada_results)
        self.assertEqual(kannada_results[0]["matched_language"], "kn")
        self.assertIn("ಈ ಪ್ರಾತ್ಯಕ್ಷಿಕೆಯಲ್ಲಿ", kannada_results[0]["answer"])

    def test_faq_domain_and_translation_coverage(self):
        faq_path = Path(__file__).parent / "knowledge_base" / "faqs.json"
        faqs = json.loads(faq_path.read_text(encoding="utf-8"))
        categories = {faq["category"] for faq in faqs}
        self.assertGreaterEqual(len(faqs), 14)
        self.assertLessEqual(len(faqs), 18)
        self.assertEqual(
            categories,
            {
                "examination",
                "scholarship",
                "attendance",
                "fees",
                "hostel",
                "admission",
                "college_contacts",
            },
        )
        self.assertTrue(
            all({"en", "kn", "hi"} <= set(faq["translations"]) for faq in faqs)
        )
        hindi_results = search_knowledge_base(
            "छात्रवृत्ति", category="scholarship", language="hi"
        )
        self.assertTrue(hindi_results)
        self.assertEqual(hindi_results[0]["matched_language"], "hi")

    def test_conversation_messages_and_status_validation(self):
        conversation = create_conversation(db_path=self.db_path)
        message = add_message(
            conversation["id"],
            "assistant",
            "Check the hall ticket portal.",
            status="needs_information",
            sources_json=[{"reference": "examination_hall_ticket"}],
            db_path=self.db_path,
        )
        self.assertEqual(message["status"], "needs_information")
        self.assertEqual(json.loads(message["sources_json"])[0]["reference"], "examination_hall_ticket")
        self.assertEqual(len(get_conversation_history(conversation["id"], self.db_path)), 1)
        with self.assertRaises(ValueError):
            add_message(
                conversation["id"],
                "assistant",
                "Invalid status",
                status="pending",
                db_path=self.db_path,
            )

    def test_ticket_routing_escalation_and_audit_retrieval(self):
        conversation = create_conversation(db_path=self.db_path)
        ticket = create_ticket(
            conversation["id"],
            "exams",
            "Hall ticket details do not match my record.",
            status="escalated",
            escalation_reason="Identity details need staff review.",
            db_path=self.db_path,
        )
        self.assertEqual(ticket["status"], "escalated")
        self.assertEqual(ticket["assigned_department"], "Examination Cell")
        self.assertEqual(get_ticket_by_id(ticket["id"], self.db_path)["id"], ticket["id"])
        self.assertEqual(
            len(get_tickets(status="escalated", db_path=self.db_path)["tickets"]),
            1,
        )

        updated = update_ticket(ticket["id"], status="in_progress", db_path=self.db_path)
        self.assertEqual(updated["status"], "in_progress")
        audit = log_audit_event(
            "ticket_escalated",
            "Routed the examination issue to staff review.",
            conversation_id=conversation["id"],
            ticket_id=ticket["id"],
            source_references=["examination_hall_ticket"],
            escalation_event=True,
            outcome="Awaiting Examination Cell review.",
            db_path=self.db_path,
        )
        self.assertEqual(audit["escalation_event"], 1)
        self.assertEqual(len(get_audit_logs(ticket_id=ticket["id"], db_path=self.db_path)), 1)
        self.assertEqual(len(get_audit_logs(conversation_id=conversation["id"], db_path=self.db_path)), 1)

    def test_college_service_desk_code_is_separate_from_contacts_category(self):
        conversation = create_conversation(db_path=self.db_path)
        contacts_ticket = create_ticket(
            conversation["id"],
            "college_contacts",
            "Need the college directory.",
            db_path=self.db_path,
        )
        self.assertEqual(contacts_ticket["category"], "college_contacts")
        self.assertEqual(contacts_ticket["assigned_department"], "College Service Desk")

        coded_department_ticket = create_ticket(
            conversation["id"],
            "fees",
            "Route this fee question to the service desk.",
            assigned_department="college_service_desk",
            db_path=self.db_path,
        )
        self.assertEqual(
            coded_department_ticket["assigned_department"], "College Service Desk"
        )

        updated = update_ticket(
            contacts_ticket["id"],
            assigned_department="college_service_desk",
            db_path=self.db_path,
        )
        self.assertEqual(updated["assigned_department"], "College Service Desk")

    def test_unknown_and_empty_categories_use_general_service_desk_fallback(self):
        conversation = create_conversation(db_path=self.db_path)
        for category in ("unknown", "", "miscellaneous"):
            with self.subTest(category=category):
                ticket = create_ticket(
                    conversation["id"],
                    category,
                    "Needs general service desk routing.",
                    db_path=self.db_path,
                )
                self.assertEqual(ticket["category"], "general")
                self.assertEqual(
                    ticket["assigned_department"], "College Service Desk"
                )

    def test_get_tickets_paginates_and_counts_matching_status(self):
        conversation = create_conversation(db_path=self.db_path)
        open_tickets = [
            create_ticket(
                conversation["id"],
                "fees",
                "Open ticket {}".format(index),
                db_path=self.db_path,
            )
            for index in range(5)
        ]
        create_ticket(
            conversation["id"],
            "fees",
            "Escalated ticket",
            status="escalated",
            db_path=self.db_path,
        )

        first_page = get_tickets(
            status="open", page=1, limit=2, db_path=self.db_path
        )
        second_page = get_tickets(
            status="open", page=2, limit=2, db_path=self.db_path
        )
        third_page = get_tickets(
            status="open", page=3, limit=2, db_path=self.db_path
        )

        self.assertEqual(set(first_page), {"tickets", "total"})
        self.assertEqual(first_page["total"], 5)
        self.assertEqual(
            [ticket["id"] for ticket in first_page["tickets"]],
            [open_tickets[0]["id"], open_tickets[1]["id"]],
        )
        self.assertEqual(len(second_page["tickets"]), 2)
        self.assertEqual(len(third_page["tickets"]), 1)
        self.assertEqual(second_page["total"], 5)
        self.assertEqual(third_page["total"], 5)
        self.assertEqual(
            get_tickets(status="escalated", db_path=self.db_path)["total"], 1
        )

        with self.assertRaises(ValueError):
            get_tickets(limit=101, db_path=self.db_path)
        with self.assertRaises(ValueError):
            get_tickets(page=0, db_path=self.db_path)

    def test_invalid_ticket_status_is_rejected(self):
        conversation = create_conversation(db_path=self.db_path)
        with self.assertRaises(ValueError):
            create_ticket(
                conversation["id"],
                "fees",
                "Invalid status.",
                status="pending",
                db_path=self.db_path,
            )


if __name__ == "__main__":
    unittest.main(verbosity=2)
