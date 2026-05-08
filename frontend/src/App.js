import React, { useState, useRef } from "react";
import "./App.css";

export default function App() {
  // ── Text predict ──────────────────────────────
  const [response, setResponse] = useState(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);

  // ── Image predict ─────────────────────────────
  const [previewSrc, setPreviewSrc]   = useState(null);   // original image
  const [resultSrc, setResultSrc]     = useState(null);   // processed image
  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError]   = useState(null);
  const fileInputRef = useRef(null);

  async function callModel() {
    setLoading(true);
    setError(null);
    setResponse(null);
    try {
      const res = await fetch("/api/predict");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setResponse(data.result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setPreviewSrc(URL.createObjectURL(file));
    setResultSrc(null);
    setImageError(null);
  }

  async function callImageModel() {
    const file = fileInputRef.current?.files[0];
    if (!file) return;

    setImageLoading(true);
    setImageError(null);
    setResultSrc(null);

    try {
      const body = new FormData();
      body.append("file", file);

      const res = await fetch("/api/predict-image", { method: "POST", body });
      if (!res.ok) {
        const detail = await res.json().catch(() => ({}));
        throw new Error(detail.detail ?? `HTTP ${res.status}`);
      }

      const blob = await res.blob();
      setResultSrc(URL.createObjectURL(blob));
    } catch (err) {
      setImageError(err.message);
    } finally {
      setImageLoading(false);
    }
  }

  return (
    <main className="layout">
      <div className="card">
        <header className="card-header">
          <span className="badge">MODEL INTERFACE</span>
          <h1 className="title">ML Playground</h1>
          <p className="subtitle">Send a request to the backend model and inspect its response.</p>
        </header>

        <div className="divider" />

        {/* ── Text section ── */}
        <section className="body">
          <span className="section-label">TEXT PREDICT</span>
          <button
            className={`run-btn${loading ? " loading" : ""}`}
            onClick={callModel}
            disabled={loading}
          >
            {loading ? <><span className="spinner" /> Running…</> : "▶  Run Model"}
          </button>

          {(response || error) && (
            <div className={`output${error ? " output--error" : ""}`}>
              <span className="output-label">{error ? "ERROR" : "OUTPUT"}</span>
              <p className="output-text">{error ?? response}</p>
            </div>
          )}
        </section>

        <div className="divider" />

        {/* ── Image section ── */}
        <section className="body">
          <span className="section-label">IMAGE PREDICT</span>

          <div className="upload-row">
            <label className="upload-btn">
              ↑  Choose Image
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                hidden
              />
            </label>

            <button
              className={`run-btn${imageLoading ? " loading" : ""}`}
              onClick={callImageModel}
              disabled={imageLoading || !previewSrc}
            >
              {imageLoading ? <><span className="spinner" /> Running…</> : "▶  Run Model"}
            </button>
          </div>

          {imageError && (
            <div className="output output--error">
              <span className="output-label">ERROR</span>
              <p className="output-text">{imageError}</p>
            </div>
          )}

          {previewSrc && (
            <div className="image-grid">
              <div className="image-panel">
                <span className="output-label">INPUT — RGB</span>
                <img src={previewSrc} alt="Input" className="preview-img" />
              </div>
              {resultSrc && (
                <div className="image-panel">
                  <span className="output-label">OUTPUT — BGR</span>
                  <img src={resultSrc} alt="Output" className="preview-img" />
                </div>
              )}
            </div>
          )}
        </section>

        <footer className="card-footer">
          <span className="status-dot" />
          <span>backend connected</span>
        </footer>
      </div>
    </main>
  );
}