"""Single provider-agnostic LLM gateway for the ResolveX AI agent."""

import json
from typing import Any, Callable

from google import genai
from google.genai import types

from config import LLMConfig, get_llm_config


class LLMError(Exception):
    """Raised when an LLM call fails, times out, or returns unusable output."""


ProviderFn = Callable[[LLMConfig, str, str, bool], str]


def _call_gemini(
    config: LLMConfig,
    system_prompt: str,
    user_prompt: str,
    json_mode: bool,
) -> str:
    """Invoke Google Gemini via the google-genai SDK."""
    if not config.api_key:
        raise LLMError(
            "Missing API key: set LLM_API_KEY or GEMINI_API_KEY in ai-agent/.env."
        )

    timeout_ms = max(1000, int(config.timeout_seconds * 1000))
    client = genai.Client(
        api_key=config.api_key,
        http_options=types.HttpOptions(timeout=timeout_ms),
    )

    gen_config_kwargs: dict[str, Any] = {
        "system_instruction": system_prompt,
        "temperature": 0.1,
    }
    if json_mode:
        gen_config_kwargs["response_mime_type"] = "application/json"

    response = client.models.generate_content(
        model=config.model,
        contents=user_prompt,
        config=types.GenerateContentConfig(**gen_config_kwargs),
    )
    text = (getattr(response, "text", None) or "").strip()
    if not text:
        raise LLMError("Gemini returned an empty response.")
    return text


_PROVIDERS: dict[str, ProviderFn] = {
    "gemini": _call_gemini,
}


def register_provider(name: str, handler: ProviderFn) -> None:
    """Register an additional LLM provider handler without editing callers."""
    _PROVIDERS[name.strip().lower()] = handler


def call_llm(
    system_prompt: str,
    user_prompt: str,
    json_mode: bool = False,
    config: LLMConfig | None = None,
) -> str:
    """Call the configured LLM provider with timeout and retry handling."""
    active_config = config or get_llm_config()
    handler = _PROVIDERS.get(active_config.provider)
    if handler is None:
        supported = ", ".join(sorted(_PROVIDERS))
        raise LLMError(
            f"Unsupported LLM_PROVIDER '{active_config.provider}'. Supported: {supported}."
        )

    if not active_config.api_key and active_config.provider == "gemini":
        raise LLMError(
            "Missing API key: set LLM_API_KEY or GEMINI_API_KEY in ai-agent/.env."
        )

    attempts = active_config.max_retries + 1
    last_error: Exception | None = None

    for _ in range(attempts):
        try:
            return handler(active_config, system_prompt, user_prompt, json_mode)
        except LLMError as exc:
            last_error = exc
        except Exception as exc:  # noqa: BLE001 - wrap SDK/network errors cleanly
            last_error = exc

    raise LLMError(f"LLM call failed after {attempts} attempt(s): {last_error}")


def _strip_code_fences(raw_text: str) -> str:
    """Remove optional markdown ```json fences around JSON responses."""
    cleaned = raw_text.strip()
    if cleaned.startswith("```"):
        lines = cleaned.splitlines()
        if lines and lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].strip() == "```":
            lines = lines[:-1]
        cleaned = "\n".join(lines).strip()
    return cleaned


def call_llm_json(
    system_prompt: str,
    user_prompt: str,
    config: LLMConfig | None = None,
) -> dict[str, Any]:
    """Call the LLM in JSON mode and return a validated JSON object dict."""
    raw_text = call_llm(
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        json_mode=True,
        config=config,
    )
    cleaned = _strip_code_fences(raw_text)
    try:
        parsed = json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise LLMError(f"LLM did not return valid JSON: {exc}") from exc

    if not isinstance(parsed, dict):
        raise LLMError("LLM JSON output must be a JSON object.")
    return parsed
