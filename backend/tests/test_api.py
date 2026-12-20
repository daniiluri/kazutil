import json
import os
import unittest
from unittest.mock import patch

import httpx
from fastapi.testclient import TestClient

from app import Settings, create_app, settings
from demo import SENTENCE

QUERY = {"selection": "мектептен", "context": SENTENCE, "language": "en"}
VALID = {"translation": "from school", "grammar": "Ablative case.",
         "morphology": [{"part":"-тен","meaning":"ablative"}],
         "vocabulary": [{"word":"мектеп","meaning":"school"}],
         "examples": [{"kazakh":"Оқушы мектептен шықты.","translation":"The student left school."}]}


class DemoTests(unittest.TestCase):
    def test_health_does_not_disclose_config(self):
        with TestClient(create_app(Settings("demo"))) as client:
            self.assertEqual(client.get("/health").json(), {"mode":"demo","provider":"demo","model":None,"status":"ready","code":None})

    def test_all_six_demo_readings(self):
        with TestClient(create_app(Settings("demo"))) as client:
            for lang, words in {"ru":["из школы","домой","я пришёл / пришла"],
                                "en":["from school","home (toward home)","I came"]}.items():
                for word, translation in zip(["мектептен","үйге","келдім"],words):
                    with self.subTest(word=word,lang=lang):
                        response=client.post("/explain",json=dict(QUERY,selection=word,language=lang))
                        self.assertEqual(response.status_code,200,response.text)
                        result=response.json()
                        self.assertEqual(result["translation"],translation)
                        self.assertEqual(result["source"],"demo")
                        self.assertTrue(all(result[field] for field in ("grammar","morphology","vocabulary","examples")))

    def test_demo_cannot_impersonate_free_form_ai(self):
        with TestClient(create_app(Settings("demo"))) as client:
            for word,context in [("мектептен","Мектептен оқушылар шықты."),("Мен",SENTENCE)]:
                r=client.post("/explain",json=dict(QUERY,selection=word,context=context))
                self.assertEqual(r.status_code,422)
                self.assertIn("Offline demo",r.json()["detail"])

    def test_input_validation_and_privacy(self):
        with TestClient(create_app(Settings("demo"))) as client:
            for fields in [{"selection":"missing"}, {"selection":" "}, {"selection":"a"*501},
                           {"language":"kk"}, {"context":"a"*3001}, {"api_key":"example-private-value"}]:
                r=client.post("/explain",json=dict(QUERY,**fields))
                self.assertEqual(r.status_code,422)
                self.assertNotIn("example-private-value",r.text)

    def test_case_is_normalized_for_demo(self):
        with TestClient(create_app(Settings("demo"))) as client:
            r=client.post("/explain",json=dict(QUERY,selection="МЕКТЕПТЕН"))
            self.assertEqual(r.status_code,200)


class ProviderTests(unittest.TestCase):
    def client(self, handler):
        c=Settings("ai","https://model.invalid/v1","test-model","example-server-key")
        return TestClient(create_app(c,httpx.MockTransport(handler)))

    def test_real_adapter_contract_without_network(self):
        def provider(req):
            self.assertEqual(str(req.url),"https://model.invalid/v1/chat/completions")
            self.assertEqual(req.headers["Authorization"],"Bearer example-server-key")
            payload=json.loads(req.content)
            self.assertEqual(json.loads(payload["messages"][1]["content"]),QUERY)
            self.assertEqual(payload["response_format"],{"type":"json_object"})
            return httpx.Response(200,json={"choices":[{"message":{"content":json.dumps(VALID)}}]})
        with self.client(provider) as client:
            self.assertEqual(client.get("/health").json(),{"mode":"ai","provider":"hosted","model":"test-model","status":"unchecked","code":None})
            r=client.post("/explain",json=QUERY)
            self.assertEqual(r.status_code,200,r.text)
            self.assertEqual(r.json(),dict(VALID,source="ai"))

    def test_schema_rejects_extra_missing_wrong_and_empty_fields(self):
        for invalid in [dict(VALID,grammar=" "),dict(VALID,examples=[]),
                        dict(VALID,source="demo"),dict(VALID,vocabulary=[{"no":"word"}]),
                        dict(VALID,morphology=None),{}]:
            with self.client(lambda req: httpx.Response(200,json={"choices":[{"message":{
                "content":json.dumps(invalid)}}]})) as client:
                self.assertEqual(client.post("/explain",json=QUERY).status_code,502)

    def test_sanitizes_provider_errors(self):
        for code,expected in [(401,502),(403,502),(429,429),(503,502),(307,502)]:
            with self.client(lambda req: httpx.Response(code,text="provider-secret-leak")) as client:
                r=client.post("/explain",json=QUERY)
                self.assertEqual(r.status_code,expected)
                self.assertNotIn("provider-secret-leak",r.text)

    def test_timeout(self):
        def provider(req): raise httpx.ReadTimeout("timeout",request=req)
        with self.client(provider) as client:
            self.assertEqual(client.post("/explain",json=QUERY).status_code,504)

    def test_failure_to_decode(self):
        for data in [{},{"choices":[]},{"choices":[{"message":{"content":"not JSON"}}]}]:
            with self.client(lambda req:httpx.Response(200,json=data)) as client:
                self.assertEqual(client.post("/explain",json=QUERY).status_code,502)


class ConfigTests(unittest.TestCase):
    def get(self, **args):
        with patch.dict(os.environ,args,clear=True),patch("providers.load_dotenv"):
            return settings()

    def test_defaults_to_demo(self):
        self.assertEqual(self.get().mode,"demo")

    def test_local_ai_can_be_keyless(self):
        c=self.get(KAZUTIL_MODE="ai",KAZUTIL_MODEL="demo-model",KAZUTIL_BASE_URL="http://127.0.0.1:9999/v1")
        self.assertEqual(c.key,"")

    def test_hosted_requires_https_credentials_and_model(self):
        for extra in [{},{"KAZUTIL_BASE_URL":"http://example.com/v1","KAZUTIL_API_KEY":"key"},
                      {"KAZUTIL_BASE_URL":"https://user@example.com/v1","KAZUTIL_API_KEY":"key"},
                      {"KAZUTIL_BASE_URL":"https://example.com/v1?key=test","KAZUTIL_API_KEY":"key"}]:
            with self.assertRaises(ValueError):
                self.get(KAZUTIL_MODE="ai",KAZUTIL_MODEL="model",**extra)
        with self.assertRaises(ValueError):
            self.get(KAZUTIL_MODE="ai",KAZUTIL_API_KEY="key")
        self.assertNotIn("private-test-value",repr(self.get(KAZUTIL_MODE="ai",KAZUTIL_MODEL="model",KAZUTIL_API_KEY="private-test-value")))
