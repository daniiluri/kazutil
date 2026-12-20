"""Test the hosted free-tier profile without sending real keys or reader text."""
import json
import os
import unittest
from unittest.mock import patch

import httpx
from fastapi.testclient import TestClient

from app import create_app
from providers import GEMINI_BASE, GEMINI_MODEL, settings

QUERY = {"selection":"кітапханаға","context":"Бүгін кітапханаға бардым.","language":"ru"}
ANSWER = {"translation":"в библиотеку","grammar":"Окончание -ға показывает направление.",
          "morphology":[{"part":"кітапхана","meaning":"библиотека"},{"part":"-ға","meaning":"куда"}],
          "vocabulary":[{"word":"кітапхана","meaning":"библиотека"}],
          "examples":[{"kazakh":"Ол кітапханаға келді.","translation":"Он пришёл в библиотеку."}]}


def profile(key="test-only", **extras):
    env=dict(KAZUTIL_MODE="gemini", GEMINI_API_KEY=key, **extras)
    with patch.dict(os.environ,env,clear=True), patch("providers.load_dotenv"):
        return settings()


class GeminiTests(unittest.TestCase):
    def test_profile_pins_endpoint_model_and_secret(self):
        c=profile(KAZUTIL_BASE_URL="https://example.invalid/v1",KAZUTIL_API_KEY="not-google",
                  KAZUTIL_MODEL="expensive-model")
        self.assertEqual((c.provider,c.model,c.base,c.key),("gemini",GEMINI_MODEL,GEMINI_BASE,"test-only"))
        self.assertNotIn(c.key,repr(c))

    def test_health_does_not_send_text_or_consume_tokens(self):
        def forbid(req): self.fail("unexpected outbound call")
        for key,expected,code in [("","unavailable","api_key_missing"),("not-a-real-key","unchecked",None)]:
            with TestClient(create_app(profile(key),httpx.MockTransport(forbid))) as client:
                self.assertEqual(client.get("/health").json(),
                                 {"mode":"ai","provider":"gemini","model":GEMINI_MODEL,"status":expected,"code":code})
                if not key:
                    r=client.post("/explain",json=QUERY)
                    self.assertEqual((r.status_code,r.json()["code"]),(503,"api_key_missing"))

    def test_free_profile_uses_structured_output_on_arbitrary_sentence(self):
        calls=[]
        def handler(req):
            calls.append(req)
            self.assertEqual(str(req.url),GEMINI_BASE+"/chat/completions")
            self.assertEqual(req.headers["Authorization"],"Bearer test-only")
            payload=json.loads(req.content)
            self.assertEqual(payload["model"],"gemini-3.5-flash-lite")
            self.assertEqual(json.loads(payload["messages"][1]["content"]),QUERY)
            self.assertNotIn("tools",payload)
            self.assertEqual(payload["response_format"]["type"],"json_schema")
            schema=payload["response_format"]["json_schema"]["schema"]
            self.assertEqual(set(schema["required"]),set(ANSWER))
            self.assertEqual(set(schema["properties"]["morphology"]["items"]["required"]),{"part","meaning"})
            return httpx.Response(200,json={"choices":[{"message":{"content":json.dumps(ANSWER)}}]})
        with TestClient(create_app(profile(),httpx.MockTransport(handler))) as client:
            r=client.post("/explain",json=QUERY)
            self.assertEqual(r.status_code,200,r.text)
            self.assertEqual(r.json(),dict(ANSWER,source="ai"))
        self.assertEqual(len(calls),1)

    def test_quota_billing_and_auth_failures_do_not_switch_model(self):
        for upstream,code in [(429,"provider_rate_limited"),(402,"provider_billing"),
                              (403,"provider_auth"),(404,"provider_model_unavailable")]:
            calls=[]
            def handler(req):
                calls.append(req)
                return httpx.Response(upstream,text="private-upstream-text")
            with TestClient(create_app(profile(),httpx.MockTransport(handler))) as client:
                r=client.post("/explain",json=QUERY)
                self.assertEqual(r.json()["code"],code)
                self.assertNotIn("private-upstream-text",r.text)
                self.assertEqual(len(calls),1)
