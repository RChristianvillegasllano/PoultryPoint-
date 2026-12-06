"""Serve the compiled React app alongside the hosted API."""

from pathlib import Path

from starlette.datastructures import Headers
from starlette.exceptions import HTTPException
from starlette.responses import Response
from starlette.staticfiles import StaticFiles
from starlette.types import Scope


class WebAppFiles(StaticFiles):
    async def get_response(self, path: str, scope: Scope) -> Response:
        static_path = Path(path)
        root = next(iter(static_path.parts), "")
        if root in {"api", "health"}:
            raise HTTPException(status_code=404)

        try:
            response = await super().get_response(path, scope)
        except HTTPException as error:
            if (
                error.status_code != 404
                or root == "assets"
                or static_path.suffix
                or "text/html" not in Headers(scope=scope).get("accept", "")
            ):
                raise
            response = await super().get_response("index.html", scope)

        if response.headers.get("content-type", "").startswith("text/html"):
            response.headers["cache-control"] = "no-cache"
        return response
