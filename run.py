"""Start a local KazUtil reader, installing its dependencies on first use."""
import argparse
from getpass import getpass
import hashlib
import os
from pathlib import Path
import shutil
import subprocess
import sys
import venv

ROOT = Path(__file__).resolve().parent
WEB = ROOT / "frontend"
ENV = ROOT / ".venv"
PYTHON = ENV / ("Scripts/python.exe" if os.name == "nt" else "bin/python")


def signature(files):
    digest = hashlib.sha256()
    for path in sorted(files):
        if path.is_file():
            digest.update(path.relative_to(ROOT).as_posix().encode() + b"\0")
            digest.update(path.read_bytes() + b"\0")
    return digest.hexdigest()


def changed(marker, signature_value):
    return not marker.is_file() or marker.read_text().strip() != signature_value


def server_environment(gemini: bool):
    """Only the server process receives a key entered for this session."""
    env = os.environ.copy()
    if not gemini:
        return env
    env["KAZUTIL_MODE"] = "gemini"
    if not env.get("GEMINI_API_KEY", "").strip():
        if not sys.stdin.isatty():
            sys.exit("Set GEMINI_API_KEY for non-interactive use, or configure backend/.env (see FREE_API.md).")
        key = getpass("Ключ бесплатного проекта Gemini (ввод скрыт, не сохраняется): ").strip()
        if not key:
            sys.exit("Ключ не введён. См. FREE_API.md или запустите без --gemini для примера.")
        env["GEMINI_API_KEY"] = key
    return env


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--rebuild", action="store_true", help="reinstall dependencies and rebuild the reader")
    parser.add_argument("--gemini", action="store_true",
                        help="use Gemini API; prompts privately for a session-only key unless GEMINI_API_KEY is set")
    args = parser.parse_args()
    if not 1 <= args.port <= 65535:
        parser.error("port must be between 1 and 65535")
    if sys.version_info < (3, 10):
        sys.exit("KazUtil needs Python 3.10 or newer.")
    npm = shutil.which("npm")
    if not npm:
        sys.exit("Install a supported Node.js LTS version (with npm) first; see README.md.")
    if not PYTHON.is_file():
        venv.EnvBuilder(with_pip=True).create(ENV)
    requirements = ROOT / "backend" / "requirements.txt"
    pip_sig = signature([requirements])
    pip_marker = ENV / ".kazutil-requirements"
    if args.rebuild or changed(pip_marker, pip_sig):
        subprocess.run([str(PYTHON), "-m", "pip", "install", "-r", str(requirements)], check=True)
        pip_marker.write_text(pip_sig)
    frontend_inputs = [*WEB.glob("*.json"), *WEB.glob("*.ts"), WEB / "index.html", *(WEB / "src").rglob("*"), *(WEB / "public").rglob("*")]
    web_sig = signature(frontend_inputs)
    web_marker = ENV / ".kazutil-frontend"
    if args.rebuild or not (WEB / "dist/index.html").is_file() or changed(web_marker, web_sig):
        subprocess.run([npm, "ci"], cwd=WEB, check=True)
        subprocess.run([npm, "run", "build"], cwd=WEB, check=True)
        web_marker.write_text(web_sig)
    server_env = server_environment(args.gemini)
    print(f"Откройте / Open http://127.0.0.1:{args.port}  (Ctrl+C to stop)", flush=True)
    subprocess.run([str(PYTHON), "-m", "uvicorn", "kazutil_server:app", "--host", "127.0.0.1", "--port", str(args.port)], cwd=ROOT, env=server_env, check=True)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        pass
    except subprocess.CalledProcessError as exc:
        sys.exit(exc.returncode)
