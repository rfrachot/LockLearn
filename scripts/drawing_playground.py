"""Local try-out server for the drawing engine (ADR-0058). Development only.

It exposes the backend stroke evaluator over HTTP so that the playground page
of the frontend dev server can be used with a finger, a stylus or a mouse.
``npm run playground``, from the ``frontend`` folder, starts this server and
the page together.

It needs the standard library only, so it also runs with a Python that does not
have Home Assistant installed.

It listens on 127.0.0.1 unless told otherwise, reads stroke models from one
JSON file and never stores or logs a drawing. It has no authentication: keep it
on the loopback address and let the frontend dev server relay the requests.
"""

from __future__ import annotations

import argparse
import importlib
import importlib.util
import json
import sys
import time
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from types import ModuleType
from typing import TYPE_CHECKING, Any
from urllib.parse import parse_qs, urlsplit

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

EVALUATOR_MODULE = "custom_components.locklearn.core.drawing"
EVALUATOR_FILE = ROOT / "custom_components" / "locklearn" / "core" / "drawing.py"


def load_evaluator_from_file() -> ModuleType:
    """Load the evaluator module on its own, without importing the integration."""
    spec = importlib.util.spec_from_file_location("locklearn_drawing_standalone", EVALUATOR_FILE)
    if spec is None or spec.loader is None:
        raise ImportError(f"cannot load {EVALUATOR_FILE}")
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


def load_evaluator() -> ModuleType:
    """Import the evaluator, with or without Home Assistant installed.

    Importing it through its package runs the integration's ``__init__``, which
    needs Home Assistant. The evaluator itself is pure standard library.
    """
    try:
        return importlib.import_module(EVALUATOR_MODULE)
    except ModuleNotFoundError as err:
        if not (err.name or "").startswith("homeassistant"):
            raise
    return load_evaluator_from_file()


if TYPE_CHECKING:
    from custom_components.locklearn.core import drawing
else:
    drawing = load_evaluator()

DrawingError = drawing.DrawingError

DEFAULT_MODELS = ROOT / "tests" / "fixtures" / "kanjivg" / "stroke_models.json"
MAX_BODY_BYTES = 4 * 1024 * 1024
REQUEST_TIMEOUT_SECONDS = 30
LOOPBACK_HOSTS = {"127.0.0.1", "::1", "localhost"}


class Playground:
    """Stroke models loaded once and the operations the page may call."""

    def __init__(self, path: Path) -> None:
        document = json.loads(path.read_text(encoding="utf-8"))
        self.source: dict[str, Any] = document.get("source", {})
        self.payloads: dict[str, Any] = document["models"]
        self.models = {
            character: drawing.StrokeModel.from_payload(payload)
            for character, payload in self.payloads.items()
        }

    def model(self, character: object) -> drawing.StrokeModel:
        if not isinstance(character, str) or character not in self.models:
            raise DrawingError("unknown character")
        return self.models[character]

    def stroke(self, body: dict[str, Any]) -> dict[str, Any]:
        index = body.get("index")
        if isinstance(index, bool) or not isinstance(index, int):
            raise DrawingError("index must be an integer")
        (stroke,) = drawing.drawing_from_payload([body.get("stroke")])
        verdict = drawing.evaluate_stroke(
            self.model(body.get("character")),
            index,
            stroke,
            profile=drawing.tolerance_profile(str(body.get("profile", "standard"))),
        )
        return verdict.to_payload()

    def character(self, body: dict[str, Any]) -> dict[str, Any]:
        result = drawing.evaluate_character(
            self.model(body.get("character")),
            drawing.drawing_from_payload(body.get("strokes")),
            profile=drawing.tolerance_profile(str(body.get("profile", "standard"))),
            guided=body.get("guided") is True,
        )
        return result.to_payload()

    def post(self, path: str, raw: bytes) -> tuple[HTTPStatus, dict[str, Any]]:
        """Answer one POST request; a malformed body is a client error, never a crash."""
        operations = {"/stroke": self.stroke, "/character": self.character}
        operation = operations.get(path)
        if operation is None:
            return HTTPStatus.NOT_FOUND, {"error": "not found"}
        try:
            body = json.loads(raw)
            if not isinstance(body, dict):
                raise DrawingError("body must be an object")
            started = time.perf_counter()
            result = operation(body)
            elapsed = (time.perf_counter() - started) * 1000
        except (DrawingError, ValueError) as err:
            return HTTPStatus.BAD_REQUEST, {"error": str(err)}
        except RecursionError:
            return HTTPStatus.BAD_REQUEST, {"error": "body is nested too deeply"}
        return HTTPStatus.OK, {"result": result, "server_ms": round(elapsed, 3)}


def make_handler(playground: Playground) -> type[BaseHTTPRequestHandler]:
    """Build the request handler bound to one loaded playground."""

    class Handler(BaseHTTPRequestHandler):
        server_version = "LockLearnDrawingPlayground"
        # A client that stops sending must not hold a thread for ever.
        timeout = REQUEST_TIMEOUT_SECONDS

        def log_message(self, format: str, *args: object) -> None:
            """Stay silent: request bodies hold drawings and are never logged."""

        def _send(self, status: HTTPStatus, value: dict[str, Any]) -> None:
            # ASCII output: an error may quote text that is not valid UTF-8.
            body = json.dumps(value).encode("ascii")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self) -> None:
            url = urlsplit(self.path)
            if url.path == "/characters":
                self._send(
                    HTTPStatus.OK,
                    {"characters": sorted(playground.models), "source": playground.source},
                )
            elif url.path == "/models":
                self._send(HTTPStatus.OK, {"models": playground.payloads})
            elif url.path == "/model":
                character = parse_qs(url.query).get("character", [""])[0]
                if character not in playground.payloads:
                    self._send(HTTPStatus.NOT_FOUND, {"error": "unknown character"})
                else:
                    self._send(HTTPStatus.OK, {"model": playground.payloads[character]})
            else:
                self._send(HTTPStatus.NOT_FOUND, {"error": "not found"})

        def do_POST(self) -> None:
            try:
                length = int(self.headers.get("Content-Length", "0"))
            except ValueError:
                length = -1
            if not 0 < length <= MAX_BODY_BYTES:
                self._send(HTTPStatus.REQUEST_ENTITY_TOO_LARGE, {"error": "invalid body size"})
                return
            self._send(*playground.post(urlsplit(self.path).path, self.rfile.read(length)))

    return Handler


def main(argv: list[str] | None = None) -> int:
    """Serve the evaluator until interrupted."""
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--models", type=Path, default=DEFAULT_MODELS)
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    arguments = parser.parse_args(argv)

    try:
        playground = Playground(arguments.models)
    except (OSError, ValueError, KeyError) as err:
        print(f"Cannot load stroke models from {arguments.models}: {err!r}", file=sys.stderr)
        return 2
    if arguments.host not in LOOPBACK_HOSTS:
        print(
            f"Warning: {arguments.host} is not a loopback address and this server "
            "has no authentication. Use it on a trusted network only.",
            file=sys.stderr,
        )
    server = ThreadingHTTPServer((arguments.host, arguments.port), make_handler(playground))
    print(
        f"Drawing playground API on http://{arguments.host}:{arguments.port} "
        f"with {len(playground.models)} characters. Ctrl+C to stop.",
        flush=True,
    )
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
