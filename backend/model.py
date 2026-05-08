"""
Mock ML model module.

Simulates a model that is expensive to load (e.g. a large neural network).
Replace this class with your real model when the time comes — the
lifespan-based loading pattern in main.py stays exactly the same.
"""

import time

import cv2
import numpy as np


class MockModel:
    def __init__(self):
        self._loaded = False

    def load(self) -> None:
        """Simulate a slow model load (e.g. reading weights from disk)."""
        print("Loading model...", flush=True)
        time.sleep(1)  # Simulate load time — remove for real model
        self._loaded = True
        print("Model loaded.", flush=True)

    def predict(self, _input: str = "") -> str:
        if not self._loaded:
            raise RuntimeError("Model has not been loaded yet.")
        return "Hi from the backend and the model."

    def predict_image(self, image_bytes: bytes) -> bytes:
        """
        Mock image model: receives an image in RGB, returns it in BGR.
        Replace the body of this method with your real model inference.
        """
        if not self._loaded:
            raise RuntimeError("Model has not been loaded yet.")

        # Decode uploaded bytes → numpy array (RGB)
        arr = np.frombuffer(image_bytes, dtype=np.uint8)
        img_rgb = cv2.imdecode(arr, cv2.IMREAD_COLOR)
        if img_rgb is None:
            raise ValueError("Could not decode image.")

        # Mock model operation: flip RGB → BGR
        img_bgr = cv2.cvtColor(img_rgb, cv2.COLOR_RGB2BGR)

        # Encode back to PNG bytes
        success, buffer = cv2.imencode(".png", img_bgr)
        if not success:
            raise RuntimeError("Could not encode output image.")

        return buffer.tobytes()