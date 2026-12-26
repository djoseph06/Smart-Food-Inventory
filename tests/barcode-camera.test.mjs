import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { scanWithCamera } from "../.test-build/services/barcodeCamera.js";

function cameraFixture(t, getUserMedia) {
  const original = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: { mediaDevices: { getUserMedia } },
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "navigator", original);
    else delete globalThis.navigator;
  });
}

test("camera prefers the rear lens and forwards one accepted barcode before releasing the stream", async (t) => {
  const track = { stop: mock.fn() };
  const stream = { getTracks: () => [track] };
  const preview = { srcObject: stream };
  const controller = new AbortController();
  let sendResult;
  const stopDecoder = mock.fn();

  cameraFixture(t, async (constraints) => {
    assert.deepEqual(constraints, {
      audio: false,
      video: { facingMode: { ideal: "environment" } },
    });
    return stream;
  });
  t.mock.method(
    BrowserMultiFormatReader.prototype,
    "decodeFromStream",
    async (_, element, callback) => {
      assert.equal(element, preview);
      sendResult = (text) => callback({ getText: () => text });
      return { stop: stopDecoder };
    },
  );

  const received = [];
  await scanWithCamera(preview, controller.signal, (code) => {
    received.push(code);
    controller.abort();
  });
  sendResult("123");
  sendResult("3017620422003");
  sendResult("3017620422003");
  assert.deepEqual(received, ["3017620422003"]);
  assert.equal(track.stop.mock.callCount(), 1);
  assert.equal(stopDecoder.mock.callCount(), 1);
  assert.equal(preview.srcObject, null);
});

test("cancelling while permission is pending stops a late camera stream", async (t) => {
  const track = { stop: mock.fn() };
  const stream = { getTracks: () => [track] };
  const controller = new AbortController();
  let grantPermission;
  cameraFixture(
    t,
    () =>
      new Promise((resolve) => {
        grantPermission = resolve;
      }),
  );
  const decoder = t.mock.method(
    BrowserMultiFormatReader.prototype,
    "decodeFromStream",
  );

  const starting = scanWithCamera({ srcObject: null }, controller.signal, () =>
    assert.fail("received a code after cancel"),
  );
  controller.abort();
  grantPermission(stream);
  await starting;

  assert.equal(track.stop.mock.callCount(), 1);
  assert.equal(decoder.mock.callCount(), 0);
});
