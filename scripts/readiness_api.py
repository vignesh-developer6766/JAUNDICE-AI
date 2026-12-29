"""Local verification server with a file-based graceful shutdown."""
import os
from pathlib import Path
import threading
import time

import uvicorn


def main():
    server = uvicorn.Server(uvicorn.Config("backend.app.main:app",
        host="127.0.0.1", port=int(os.environ["READINESS_API_PORT"])))
    stop = Path(os.environ["READINESS_STOP_FILE"])
    def watch():
        while not server.should_exit:
            if stop.exists():
                server.should_exit = True
                return
            time.sleep(0.2)
    threading.Thread(target=watch, daemon=True).start()
    server.run()


if __name__ == "__main__":
    main()
