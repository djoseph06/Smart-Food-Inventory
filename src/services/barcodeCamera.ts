import {
  BrowserMultiFormatReader,
  type IScannerControls,
} from "@zxing/browser";
import { BarcodeFormat, DecodeHintType } from "@zxing/library";
import { isBarcode } from "./openFoodFacts.js";

export async function scanWithCamera(
  preview: HTMLVideoElement,
  signal: AbortSignal,
  onCode: (code: string) => void,
) {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error(
      "Camera access needs HTTPS and a supported browser. You can type the barcode below.",
    );
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: { ideal: "environment" } },
  });

  let controls: IScannerControls | undefined;
  function stop() {
    // Release the stream even if the decoder is still starting up.
    stream.getTracks().forEach((track) => track.stop());
    controls?.stop();
    if (preview.srcObject === stream) preview.srcObject = null;
    signal.removeEventListener("abort", stop);
  }

  if (signal.aborted) {
    stop();
    return;
  }

  signal.addEventListener("abort", stop, { once: true });
  try {
    const reader = new BrowserMultiFormatReader(
      new Map([
        [
          DecodeHintType.POSSIBLE_FORMATS,
          [
            BarcodeFormat.EAN_13,
            BarcodeFormat.EAN_8,
            BarcodeFormat.UPC_A,
            BarcodeFormat.UPC_E,
            BarcodeFormat.ITF,
          ],
        ],
      ]),
    );
    controls = await reader.decodeFromStream(stream, preview, (result) => {
      const code = result?.getText();
      if (!signal.aborted && code && isBarcode(code)) onCode(code);
    });
    if (signal.aborted) stop();
  } catch (error) {
    stop();
    throw error;
  }
}
