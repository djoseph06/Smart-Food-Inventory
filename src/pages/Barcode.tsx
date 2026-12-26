import { useEffect, useRef, useState } from "react";
import { Camera, ScanLine } from "lucide-react";
import {
  isBarcode,
  lookupProduct,
  type Product,
} from "../services/openFoodFacts";

type Props = {
  initialCode: string;
  onProduct: (product: Product, code: string) => void;
  onManual: (code: string) => void;
  onSimulate: () => void;
};

export function Barcode({
  initialCode,
  onProduct,
  onManual,
  onSimulate,
}: Props) {
  const [code, setCode] = useState(initialCode);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const pending = useRef<AbortController>();
  const preview = useRef<HTMLVideoElement>(null);
  const camera = useRef<AbortController>();
  const [cameraState, setCameraState] = useState<
    "off" | "starting" | "scanning"
  >("off");
  const [cameraError, setCameraError] = useState("");
  useEffect(
    () => () => {
      camera.current?.abort();
      pending.current?.abort();
    },
    [],
  );

  function stopCamera() {
    camera.current?.abort();
    camera.current = undefined;
    setCameraState("off");
  }

  async function startCamera() {
    if (camera.current || pending.current || !preview.current) return;
    const video = preview.current;
    const controller = new AbortController();
    camera.current = controller;
    setCameraError("");
    setMessage("");
    setCameraState("starting");

    try {
      const { scanWithCamera } = await import("../services/barcodeCamera");
      if (controller.signal.aborted) return;
      await scanWithCamera(video, controller.signal, (scanned) => {
        stopCamera();
        setCode(scanned);
        void lookup(scanned);
      });
      if (!controller.signal.aborted) setCameraState("scanning");
    } catch (error) {
      if (controller.signal.aborted) return;
      stopCamera();
      setCameraError(cameraErrorMessage(error));
    }
  }

  async function lookup(value: string) {
    if (pending.current) return;
    stopCamera();
    const barcode = value.trim();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    pending.current = controller;
    setMessage("");
    setLoading(true);
    try {
      const product = await lookupProduct(barcode, controller.signal);
      if (!controller.signal.aborted) onProduct(product, barcode);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Product lookup failed.",
      );
    } finally {
      clearTimeout(timeout);
      pending.current = undefined;
      setLoading(false);
    }
  }

  return (
    <>
      <div className="scanner">
        {cameraState === "off" && <ScanLine size={62} aria-hidden="true" />}
        <video
          ref={preview}
          className="scanner-preview"
          autoPlay
          muted
          playsInline
          hidden={cameraState === "off"}
          aria-label="Live barcode camera preview"
        />
        <strong>Barcode lookup</strong>
        <p role="status">
          {cameraState === "starting"
            ? "Waiting for the camera…"
            : cameraState === "scanning"
              ? "Hold the barcode in view. Lookup starts automatically."
              : "Scan a packaged product or type the digits beneath its barcode."}
        </p>
        {cameraState === "off" ? (
          <button
            className="primary full"
            type="button"
            disabled={loading}
            onClick={() => void startCamera()}
          >
            <Camera size={18} aria-hidden="true" /> Scan with camera
          </button>
        ) : (
          <button className="secondary full" type="button" onClick={stopCamera}>
            Stop camera
          </button>
        )}
        {cameraError && (
          <div className="warning" role="alert">
            {cameraError}
          </div>
        )}
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void lookup(code);
        }}
      >
        <label>
          Barcode number
          <input
            inputMode="numeric"
            placeholder="e.g. 3017620422003"
            value={code}
            onChange={(event) => {
              setCode(event.target.value);
              setMessage("");
            }}
            readOnly={loading}
            aria-describedby={message ? "lookup-message" : undefined}
          />
        </label>
        <button className="primary full" disabled={loading}>
          {loading ? "Looking up…" : "Look up with Open Food Facts"}
        </button>
        {message && (
          <div className="warning" id="lookup-message" role="alert">
            {message}
          </div>
        )}
      </form>
      <button className="secondary full" onClick={onSimulate}>
        Simulate barcode scan (demo)
      </button>
      <button
        className="text-button full"
        onClick={() => onManual(isBarcode(code.trim()) ? code.trim() : "")}
      >
        Enter food manually instead
      </button>
      <p className="caption">
        Product details are provided by Open Food Facts. The demo scan uses a
        sample product.
      </p>
    </>
  );
}

function cameraErrorMessage(error: unknown) {
  if (error instanceof Error) {
    switch (error.name) {
      case "NotAllowedError":
      case "SecurityError":
        return "Camera permission was denied. Allow access in your browser or type the barcode below.";
      case "NotFoundError":
        return "No camera was found. You can type the barcode below.";
      case "NotReadableError":
        return "The camera is unavailable. Close other apps using it or type the barcode below.";
      default:
        if (error.message.startsWith("Camera access needs"))
          return error.message;
    }
  }
  return "Could not start the camera. Try again or type the barcode below.";
}
