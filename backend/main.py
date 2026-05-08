from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import FastAPI, Depends, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

from model import MockModel

# ---------------------------------------------------------------------------
# Model lifespan — loaded once at startup, kept alive until shutdown.
# When you replace MockModel with a real model, only this file and model.py
# need to change; the rest of the stack is unaffected.
# ---------------------------------------------------------------------------

_model: MockModel | None = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global _model
    _model = MockModel()
    _model.load()
    yield
    # Teardown — release GPU memory, close file handles, etc.
    print("Shutting down — releasing model.", flush=True)
    _model = None


# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------

app = FastAPI(title="ML Backend", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Dependency — injects the already-loaded model into route handlers.
# ---------------------------------------------------------------------------

def get_model() -> MockModel:
    if _model is None:
        raise RuntimeError("Model is not available.")
    return _model


ModelDep = Annotated[MockModel, Depends(get_model)]


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/predict")
def predict(model: ModelDep):
    result = model.predict()
    return {"result": result}


@app.post("/api/predict-image")
async def predict_image(model: ModelDep, file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file must be an image.")

    image_bytes = await file.read()

    try:
        result_bytes = model.predict_image(image_bytes)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    return Response(content=result_bytes, media_type="image/png")