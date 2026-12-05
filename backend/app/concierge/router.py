from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, ValidationError

from . import providers
from .live import serve_live

router = APIRouter(prefix="/api/concierge")
router.add_api_route("/status", providers.status, methods=["GET"])
router.add_api_websocket_route("/live", serve_live)


@router.post("/avatar")
async def avatar() -> dict[str, str]:
    return {"session_token": await providers.avatar_token()}


class CameraFrame(BaseModel):
    image: str


@router.post("/see", openapi_extra={"requestBody": {
    "required": True, "content": {"application/json": {"schema": CameraFrame.model_json_schema()}},
}})
async def see(request: Request) -> providers.Observation:
    # Bound even chunked requests before buffering or parsing the full JSON body.
    body = bytearray()
    async for chunk in request.stream():
        if len(body) + len(chunk) > providers.MAX_IMAGE_SIZE + 1024:
            raise HTTPException(413, {"message": "Ảnh vượt quá 1,5 MB"})
        body.extend(chunk)
    try:
        frame = CameraFrame.model_validate_json(body)
    except ValidationError:
        raise HTTPException(422, {"errors": {"image": "Ảnh camera không hợp lệ"}}) from None
    observation, _ = await providers.see(frame.image)
    return observation
