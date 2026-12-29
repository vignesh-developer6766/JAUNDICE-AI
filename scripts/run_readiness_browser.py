"""Run the production browser journey against isolated real local services."""
import argparse
import os
from pathlib import Path
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request


def free_port():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output-dir", required=True, type=Path)
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    output = args.output_dir.resolve()
    output.mkdir(parents=True, exist_ok=True)
    root = Path(__file__).resolve().parents[1]
    frontend = root / "frontend"
    node = shutil.which("node")
    if not node:
        raise RuntimeError("Node.js is required")
    backend_port, frontend_port = free_port(), free_port()
    while frontend_port == backend_port:
        frontend_port = free_port()
    with tempfile.TemporaryDirectory(prefix="jaundice-readiness-") as temp:
        env = os.environ.copy()
        env.update(READINESS_API_PORT=str(backend_port), READINESS_STOP_FILE=str(Path(temp) / "stop"),
                   DATABASE_URL="sqlite:///" + (Path(temp) / "runtime.sqlite3").as_posix(),
                   MODEL_VERSION="rebuild-v1", PREDICTION_HISTORY_ENABLED="true",
                   VITE_API_PROXY_TARGET=f"http://127.0.0.1:{backend_port}",
                   READINESS_BASE_URL=f"http://127.0.0.1:{frontend_port}",
                   PLAYWRIGHT_JUNIT_OUTPUT_NAME=str(output / "browser.xml"))
        if args.screenshots:
            env["READINESS_SCREENSHOTS"] = str(args.screenshots.resolve())
        for command in [["-m", "alembic", "-c", "backend/alembic.ini", "upgrade", "head"],
                        ["-m", "backend.app.db_repository"]]:
            subprocess.run([sys.executable, *command], cwd=root, env=env, check=True)
        subprocess.run([node, "node_modules/vite/bin/vite.js", "build"], cwd=frontend,
                       env=env, check=True)
        with (output / "backend.log").open("w") as backlog, (output / "frontend.log").open("w") as frontlog:
            processes = []
            try:
                processes.append(subprocess.Popen([sys.executable, "-m",
                    "scripts.readiness_api"],
                    cwd=root, env=env, stdout=backlog, stderr=subprocess.STDOUT))
                for _ in range(180):
                    if processes[0].poll() is not None:
                        raise RuntimeError("Verification API exited early")
                    try:
                        with urllib.request.urlopen(f"http://127.0.0.1:{backend_port}/health", timeout=5) as r:
                            if r.status == 200:
                                break
                    except OSError:
                        time.sleep(1)
                else:
                    raise TimeoutError("Verification API did not become ready")
                processes.append(subprocess.Popen([node, "node_modules/vite/bin/vite.js",
                    "preview", "--host", "127.0.0.1", "--port", str(frontend_port), "--strictPort"],
                    cwd=frontend, env=env, stdout=frontlog, stderr=subprocess.STDOUT))
                for _ in range(180):
                    if any(p.poll() is not None for p in processes):
                        raise RuntimeError("A verification service exited early")
                    try:
                        with urllib.request.urlopen(env["READINESS_BASE_URL"] + "/health", timeout=5) as r:
                            if r.status == 200:
                                break
                    except OSError:
                        time.sleep(1)
                else:
                    raise TimeoutError("Production preview did not become ready")
                result = subprocess.run([node, "node_modules/@playwright/test/cli.js", "test",
                    "--config", "playwright.hosted.config.ts", "--reporter=list,junit"],
                    cwd=frontend, env=env)
                if result.returncode:
                    raise SystemExit(result.returncode)
            finally:
                Path(env["READINESS_STOP_FILE"]).touch()
                if processes:
                    try:
                        processes[0].wait(timeout=20)
                    except subprocess.TimeoutExpired:
                        pass
                for process in reversed(processes):
                    if process.poll() is None:
                        process.terminate()
                    try:
                        process.wait(timeout=15)
                    except subprocess.TimeoutExpired:
                        process.kill()
                        process.wait()


if __name__ == "__main__":
    main()
