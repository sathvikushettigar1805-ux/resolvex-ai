"""Environment configuration loader for the ResolveX AI agent."""

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

AI_AGENT_DIR = Path(__file__).resolve().parent
ENV_PATH = AI_AGENT_DIR / ".env"

DEFAULT_LLM_PROVIDER = "gemini"
DEFAULT_LLM_MODEL = "gemini-3.5-flash-lite"
DEFAULT_LLM_TIMEOUT_SECONDS = 30.0
DEFAULT_LLM_MAX_RETRIES = 1

# Load ai-agent/.env if present without overriding explicit process env vars.
load_dotenv(dotenv_path=ENV_PATH, override=False)


@dataclass(frozen=True)
class LLMConfig:
    """Runtime settings for the configured LLM provider."""

    provider: str
    model: str
    api_key: str
    timeout_seconds: float = DEFAULT_LLM_TIMEOUT_SECONDS
    max_retries: int = DEFAULT_LLM_MAX_RETRIES


def _parse_float(raw: str | None, default: float) -> float:
    if not raw:
        return default
    try:
        value = float(raw)
        return value if value > 0 else default
    except ValueError:
        return default


def _parse_int(raw: str | None, default: int) -> int:
    if not raw:
        return default
    try:
        value = int(raw)
        return value if value >= 0 else default
    except ValueError:
        return default


def get_llm_config() -> LLMConfig:
    """Read LLM provider settings from environment variables."""
    provider = (os.getenv("LLM_PROVIDER") or DEFAULT_LLM_PROVIDER).strip().lower()
    model = (os.getenv("LLM_MODEL") or DEFAULT_LLM_MODEL).strip()
    api_key = (os.getenv("LLM_API_KEY") or "").strip()

    # Support GEMINI_API_KEY seamlessly when LLM_API_KEY is left blank.
    if not api_key and provider == "gemini":
        api_key = (os.getenv("GEMINI_API_KEY") or "").strip()

    timeout_seconds = _parse_float(
        os.getenv("LLM_TIMEOUT_SECONDS"), DEFAULT_LLM_TIMEOUT_SECONDS
    )
    max_retries = _parse_int(
        os.getenv("LLM_MAX_RETRIES"), DEFAULT_LLM_MAX_RETRIES
    )

    return LLMConfig(
        provider=provider,
        model=model,
        api_key=api_key,
        timeout_seconds=timeout_seconds,
        max_retries=max_retries,
    )
