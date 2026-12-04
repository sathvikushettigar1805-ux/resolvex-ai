# ResolveX AI Agent rules
- Only edit files inside ai-agent/ and tests/ai_agent/. Never touch frontend/, backend/, database/.
- Agent output must match exactly: conversation_id, reply, language, intent, status, sources, escalation_required, ticket_id.
- Languages: en, kn, hi only. Statuses: resolved, needs_information, escalated, unresolved.
- Never invent policies, dates or fees. Answer only from retrieved knowledge.
- Never execute SQL or shell from agent logic. Ticket actions go through backend/database functions only.
- Never claim a ticket exists unless the ticket service returned an id.
- API keys only from environment variables. Never hardcode or commit secrets.
- LLM provider stays configurable (LLM_PROVIDER, LLM_MODEL, LLM_API_KEY) and is called only in llm.py.
- Simple commented code, one small test per module, run the tests before saying anything works.
