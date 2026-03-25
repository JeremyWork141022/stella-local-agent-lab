from __future__ import annotations

import os
from dataclasses import dataclass
from typing import Optional

import requests


@dataclass
class FredAIResponse:
    model: Optional[str]
    text: str
    usage: Optional[dict]
    raw: dict


def _required(name: str) -> str:
    v = os.getenv(name, "").strip()
    if not v:
        raise RuntimeError(f"Missing required env: {name}")
    return v


def _resolve_auth_headers() -> dict:
    """
    Auth modes:
    1) FREDAI_API_KEY -> Bearer key (OpenAI-compatible)
    2) FREDAI_BEARER_TOKEN -> direct bearer token
    3) OAuth client credentials flow:
       FREDAI_TOKEN_URL + FREDAI_CLIENT_ID + FREDAI_CLIENT_SECRET
       optional: FREDAI_TOKEN_SCOPE, FREDAI_TOKEN_AUDIENCE
    """
    api_key = os.getenv("FREDAI_API_KEY", "").strip()
    if api_key:
        return {"Authorization": f"Bearer {api_key}"}

    bearer = os.getenv("FREDAI_BEARER_TOKEN", "").strip()
    if bearer:
        return {"Authorization": f"Bearer {bearer}"}

    token_url = os.getenv("FREDAI_TOKEN_URL", "").strip()
    client_id = os.getenv("FREDAI_CLIENT_ID", "").strip()
    client_secret = os.getenv("FREDAI_CLIENT_SECRET", "").strip()

    if token_url and client_id and client_secret:
        data = {"grant_type": "client_credentials"}
        scope = os.getenv("FREDAI_TOKEN_SCOPE", "").strip()
        audience = os.getenv("FREDAI_TOKEN_AUDIENCE", "").strip()
        if scope:
            data["scope"] = scope
        if audience:
            data["audience"] = audience

        resp = requests.post(
            token_url,
            data=data,
            auth=(client_id, client_secret),
            timeout=30,
        )
        resp.raise_for_status()
        token_json = resp.json()
        access_token = (token_json.get("access_token") or "").strip()
        if not access_token:
            raise RuntimeError("Token response missing access_token")
        return {"Authorization": f"Bearer {access_token}"}

    raise RuntimeError(
        "No auth config found. Set one of: FREDAI_API_KEY, FREDAI_BEARER_TOKEN, "
        "or FREDAI_TOKEN_URL + FREDAI_CLIENT_ID + FREDAI_CLIENT_SECRET"
    )


def ask_fredai(prompt: str) -> FredAIResponse:
    base_url = _required("FREDAI_BASE_URL").rstrip("/")
    model = _required("FREDAI_MODEL")
    temperature = float(os.getenv("FREDAI_TEMPERATURE", "0.2"))

    # OpenAI-compatible endpoint by default
    endpoint = os.getenv("FREDAI_CHAT_ENDPOINT", "/chat/completions").strip() or "/chat/completions"
    url = f"{base_url}{endpoint if endpoint.startswith('/') else '/' + endpoint}"

    headers = {
        "Content-Type": "application/json",
        **_resolve_auth_headers(),
    }

    # Optional custom headers (for corporate gateway needs)
    extra_client_id = os.getenv("FREDAI_HEADER_CLIENT_ID", "").strip()
    extra_client_secret = os.getenv("FREDAI_HEADER_CLIENT_SECRET", "").strip()
    extra_jwt = os.getenv("FREDAI_HEADER_JWT", "").strip()

    if extra_client_id:
        headers["x-client-id"] = extra_client_id
    if extra_client_secret:
        headers["x-client-secret"] = extra_client_secret
    if extra_jwt:
        headers["x-jwt-token"] = extra_jwt

    payload = {
        "model": model,
        "temperature": temperature,
        "messages": [
            {
                "role": "system",
                "content": "You are a precise assistant. If source is incomplete, state limits clearly.",
            },
            {"role": "user", "content": prompt},
        ],
    }

    r = requests.post(url, json=payload, headers=headers, timeout=120)
    r.raise_for_status()
    data = r.json()

    text = ""
    try:
        text = data.get("choices", [{}])[0].get("message", {}).get("content", "") or ""
    except Exception:
        text = ""

    return FredAIResponse(
        model=data.get("model"),
        text=text,
        usage=data.get("usage"),
        raw=data,
    )
