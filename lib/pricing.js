import { sandwich, siteConfig } from "@/lib/site-config";

export function formatCurrency(value) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
  }).format(value);
}

export function calculatePacks(quantity) {
  const { dozen, halfDozen, unit } = siteConfig.prices;
  const dozens = Math.floor(quantity / 12);
  const afterDozens = quantity % 12;
  const halfDozens = Math.floor(afterDozens / 6);
  const units = afterDozens % 6;

  return {
    dozens,
    halfDozens,
    units,
    subtotal: dozens * dozen + halfDozens * halfDozen + units * unit
  };
}

function formatPackSummary(packs) {
  const parts = [];

  if (packs.dozens > 0) {
    parts.push(`${packs.dozens} docena${packs.dozens > 1 ? "s" : ""}`);
  }

  if (packs.halfDozens > 0) {
    parts.push(`${packs.halfDozens} media docena${packs.halfDozens > 1 ? "s" : ""}`);
  }

  if (packs.units > 0) {
    parts.push(`${packs.units} unidad${packs.units > 1 ? "es" : ""}`);
  }

  return parts.length > 0 ? parts.join(" + ") : "Sin unidades seleccionadas";
}

export function makeOrderMessage({
  quantities,
  sandwichQty = 0,
  deliveryMode,
  paymentMethod,
  includeDelivery,
  cookingMethod = "Al horno"
}) {
  const lines = Object.entries(quantities)
    .filter(([, quantity]) => quantity > 0)
    .map(([flavor, quantity]) => `• ${quantity} ${flavor}`);

  if (sandwichQty > 0) {
    lines.push(`• ${sandwichQty} ${sandwichQty === 1 ? "sándwich" : "sándwiches"} de milanesa XL`);
  }

  const totalQuantity = Object.values(quantities).reduce(
    (sum, quantity) => sum + quantity,
    0
  );

  const packs = calculatePacks(totalQuantity);
  const deliveryFee =
    deliveryMode === "delivery" && includeDelivery
      ? siteConfig.delivery.fee
      : 0;
  const total = packs.subtotal + sandwichQty * sandwich.price + deliveryFee;

  const details = [
    totalQuantity > 0 ? cookingMethod : null,
    deliveryMode === "delivery" ? "Delivery" : "Retiro",
    paymentMethod.replace("Mercado Pago (Transferencia / QR)", "Mercado Pago")
  ]
    .filter(Boolean)
    .join(" · ");

  return [
    `Hola ${siteConfig.name}, quiero pedir:`,
    ...lines,
    totalQuantity > 0 ? `Total: ${totalQuantity} empanadas` : null,
    details,
    `Estimado: ${formatCurrency(total)}`,
    "Gracias."
  ]
    .filter(Boolean)
    .join("\n");
}
