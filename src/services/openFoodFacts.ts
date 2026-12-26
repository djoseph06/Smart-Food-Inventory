export type Product = {
  name: string;
  brand: string;
  category: string;
  packSize: string;
};
export const isBarcode = (code: string) => /^(?:\d{8}|\d{12,14})$/.test(code);

function readText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function lookupProduct(
  code: string,
  signal: AbortSignal,
  request = fetch,
): Promise<Product> {
  if (!isBarcode(code))
    throw new Error("Enter an 8, 12, 13 or 14 digit barcode.");
  const key = "sfi_off_product_" + code;
  try {
    const cached: Product | null = JSON.parse(
      localStorage.getItem(key) ?? "null",
    );
    if (cached && typeof cached.name === "string" && cached.name) return cached;
  } catch {
    // A blocked or unavailable cache should never prevent a lookup.
  }

  let response: Response;
  try {
    response = await request(
      "https://world.openfoodfacts.org/api/v2/product/" +
        code +
        ".json?fields=product_name,product_name_en,brands,categories,quantity",
      { headers: { Accept: "application/json" }, signal },
    );
  } catch {
    throw new Error(
      "Open Food Facts could not be reached. Try again or enter the food manually.",
    );
  }
  if (response.status === 404)
    throw new Error("Product not found. Enter its details manually.");
  if (response.status === 429 || response.status === 503) {
    throw new Error(
      "Open Food Facts is busy. Try later or enter the food manually.",
    );
  }
  if (!response.ok)
    throw new Error("Product lookup is unavailable. Enter the food manually.");

  const data = await response.json().catch(() => null);
  if (!data || typeof data !== "object") {
    throw new Error(
      "Open Food Facts sent an unreadable response. Enter the food manually.",
    );
  }
  const product = data.product;
  const name =
    readText(product?.product_name_en) || readText(product?.product_name);
  if (data.status !== 1 || !name)
    throw new Error("Product details are missing. Enter them manually.");

  const result = {
    name,
    brand: readText(product.brands),
    category: readText(product.categories).split(",")[0]?.trim() || "Other",
    packSize: readText(product.quantity),
  };
  try {
    localStorage.setItem(key, JSON.stringify(result));
  } catch {
    // The live result can still be used when storage is unavailable.
  }
  return result;
}
