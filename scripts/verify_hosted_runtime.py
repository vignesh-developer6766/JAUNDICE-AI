"""Exercise the production startup sequence and real HTTP endpoints locally."""
import argparse
import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output-dir", required=True, type=Path)
    args = parser.parse_args()
    args.output_dir.mkdir(parents=True, exist_ok=True)
    results = {}
    root = Path(__file__).resolve().parents[1]
    with tempfile.TemporaryDirectory(prefix="jaundice-runtime-") as temp:
        database = (Path(temp) / "runtime.sqlite3").as_posix()
        env = os.environ.copy()
        env.update(DATABASE_URL="sqlite:///" + database, MODEL_VERSION="rebuild-v1",
                   PREDICTION_HISTORY_ENABLED="true", PYTHONDONTWRITEBYTECODE="1")
        for label, command in [
            ("migration", ["-m", "alembic", "-c", "backend/alembic.ini", "upgrade", "head"]),
            ("import", ["-m", "backend.app.db_repository"]),
            ("repeat_import", ["-m", "backend.app.db_repository"]),
        ]:
            run = subprocess.run([sys.executable, *command], cwd=root, env=env,
                                 capture_output=True, text=True, timeout=180)
            results[label] = {"returncode": run.returncode, "output": run.stdout[-2000:]}
            if run.returncode:
                raise RuntimeError(label + " failed: " + run.stderr[-3000:])
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            port = sock.getsockname()[1]
        base = "http://127.0.0.1:" + str(port)
        with (args.output_dir / "backend.log").open("w", encoding="utf-8") as log:
            server = subprocess.Popen([sys.executable, "-m", "uvicorn", "backend.app.main:app",
                "--host", "127.0.0.1", "--port", str(port)], cwd=root, env=env,
                stdout=log, stderr=subprocess.STDOUT)
            def request(path, body=None):
                data = json.dumps(body).encode() if body is not None else None
                req = urllib.request.Request(base + path, data=data,
                      headers={"Content-Type": "application/json"} if data else {})
                try:
                    with urllib.request.urlopen(req, timeout=120) as response:
                        return response.status, json.load(response)
                except urllib.error.HTTPError as exc:
                    return exc.code, json.load(exc)
            try:
                for _ in range(180):
                    if server.poll() is not None:
                        raise RuntimeError("API process exited before becoming ready")
                    try:
                        status, health = request("/health")
                        if status == 200:
                            break
                    except (OSError, urllib.error.URLError):
                        time.sleep(1)
                else:
                    raise TimeoutError("API did not become ready")
                assert health["model_available"]
                results["health"] = status
                for path in ["/health/database", "/api/v1/models", "/api/v1/models/metrics",
                             "/api/v1/population/summary", "/api/v1/analytics/dashboard"]:
                    status, _ = request(path)
                    assert status == 200, (path, status)
                    results[path] = status
                values = dict(age=40, gender="Female", total_bilirubin=1, direct_bilirubin=0.3,
                    alkaline_phosphatase=100, alt=25, ast=24, total_proteins=7, albumin=4,
                    albumin_globulin_ratio=1.3)
                status, prediction = request("/api/v1/predictions", values)
                assert status == 200 and 0 <= prediction["classification_probability"] <= 1
                assert prediction["experimental_group"] in ("Low", "Moderate", "High")
                assert len(prediction["contributions"]) == 10
                results["prediction"] = {"status": status, "group": prediction["experimental_group"],
                    "probability": prediction["classification_probability"]}
                status, saved = request("/api/v1/predictions/" + prediction["prediction_id"])
                assert status == 200 and saved["prediction_id"] == prediction["prediction_id"]
                results["retrieval"] = status
                status, page = request("/api/v1/predictions/history")
                assert status == 200 and page["total"] >= 1
                results["history"] = status
                status, _ = request("/api/v1/predictions", {})
                assert status == 422
                results["validation"] = status
            finally:
                server.terminate()
                try:
                    server.wait(timeout=15)
                except subprocess.TimeoutExpired:
                    server.kill()
                    server.wait()
    (args.output_dir / "runtime-results.json").write_text(json.dumps(results, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()
