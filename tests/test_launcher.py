"""Credential handling for the optional Gemini session launcher; no network."""
import os
from unittest import TestCase, mock
from run import server_environment


class LauncherTests(TestCase):
    @mock.patch.dict(os.environ, {}, clear=True)
    @mock.patch("run.getpass", return_value=" example-key ")
    @mock.patch("run.sys.stdin.isatty", return_value=True)
    def test_session_only(self, _tty, prompt):
        env = server_environment(True)
        self.assertEqual(env["KAZUTIL_MODE"], "gemini")
        self.assertEqual(env["GEMINI_API_KEY"], "example-key")
        self.assertNotIn("GEMINI_API_KEY", os.environ)
        prompt.assert_called_once()

    @mock.patch.dict(os.environ, {"GEMINI_API_KEY": "already-set"}, clear=True)
    @mock.patch("run.getpass", side_effect=AssertionError("unwanted prompt"))
    def test_explicit_env(self, _prompt):
        self.assertEqual(server_environment(True)["GEMINI_API_KEY"], "already-set")

    @mock.patch.dict(os.environ, {}, clear=True)
    @mock.patch("run.sys.stdin.isatty", return_value=False)
    def test_no_echo_on_noninteractive_input(self, _tty):
        with self.assertRaises(SystemExit):
            server_environment(True)
        self.assertNotIn("KAZUTIL_MODE", server_environment(False))
