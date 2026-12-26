import assert from "node:assert/strict";
import { test } from "node:test";
import { lookupProduct } from "../.test-build/services/openFoodFacts.js";

const signal = new AbortController().signal;
const code = "3017620422003";

test("lookup validates the barcode before sending a request", async () => {
  await assert.rejects(
    lookupProduct("123", signal, () => assert.fail("request sent")),
    /digit barcode/,
  );
});

test("lookup maps the real API response shape and caches a repeat scan", async () => {
  const cache = new Map();
  globalThis.localStorage = {
    getItem: (key) => cache.get(key),
    setItem: (key, value) => cache.set(key, value),
  };
  try {
    const product = await lookupProduct(code, signal, async (url, options) => {
      assert.match(url, new RegExp(code));
      assert.equal(options.signal, signal);
      return Response.json({
        status: 1,
        product: {
          product_name: "Nutella",
          brands: "Ferrero",
          categories: "Spreads, Breakfast",
          quantity: "400 g",
        },
      });
    });
    assert.deepEqual(product, {
      name: "Nutella",
      brand: "Ferrero",
      category: "Spreads",
      packSize: "400 g",
    });
    assert.deepEqual(
      await lookupProduct(code, signal, () => assert.fail("cache missed")),
      product,
    );
  } finally {
    delete globalThis.localStorage;
  }
});

test("lookup distinguishes missing, throttled, broken and unreachable responses", async () => {
  await assert.rejects(
    lookupProduct(
      code,
      signal,
      async () => new Response(null, { status: 404 }),
    ),
    /not found/,
  );
  await assert.rejects(
    lookupProduct(
      code,
      signal,
      async () => new Response(null, { status: 503 }),
    ),
    /busy/,
  );
  await assert.rejects(
    lookupProduct(code, signal, async () => new Response("bad JSON")),
    /unreadable/,
  );
  await assert.rejects(
    lookupProduct(code, signal, async () => {
      throw new TypeError("offline");
    }),
    /could not be reached/,
  );
});
