import type { Product } from "./types";
import { catalogueProducts } from "./catalogue";

// Keep the existing database category key compatible with saved products.
// Visitors and admins see the current product name everywhere.
export function productTypeLabel(type: Product["type"], name = ""): string {
  if (/\\bgulal\\b/i.test(name)) return "Gulal";
  if (/\\bmanure\\b/i.test(name)) return "Manure";
  return type === "compost" ? "Flower compost" : "Rangoli colour";
}

export function productDisplayName(name: string): string {
  // "Gulaal" is the legacy category spelling; "Gulal" is a separate product.
  return name.replace(/\\bgulaal\\b/gi, "rangoli colour");
}

function revisedPack(name: string): { price_inr: number; size: string } | null {
  // Apply the published price and pack size even when Supabase has older values.
  if (/\\bgulal\\b/i.test(name)) return { price_inr: 60, size: "200 g pouch" };
  if (/\\bmanure\\b|\\bcompost\\b/i.test(name)) return { price_inr: 70, size: "1,000 g pouch" };
  if (/\\brangoli\\s+colou?r\\b|\\bgulaal\\b/i.test(name)) return { price_inr: 40, size: "100 g pouch" };
  return null;
}

export function normaliseProduct(product: Product): Product {
  const name = productDisplayName(product.name);
  const catalogue = catalogueProducts.find((item) =>
    name.toLowerCase().includes(item.name.replace(/ rangoli colour| flower compost/g, "").toLowerCase()),
  );
  const revised = revisedPack(product.name) ?? revisedPack(name);
  return {
    ...product,
    name,
    price_inr: revised?.price_inr ?? catalogue?.price_inr ?? product.price_inr,
    size: revised?.size ?? catalogue?.size ?? product.size,
    images: product.images ?? catalogue?.images,
    details: product.details ?? catalogue?.details,
    slug: product.slug ?? catalogue?.slug,
  };
}

export function shopFilter(value: string | undefined): "all" | Product["type"] {
  if (value === "rangoli" || value === "gulaal") return "gulaal";
  return value === "compost" ? "compost" : "all";
}
