type ReceiptItem = { id: number; title: string; priceCents: number };

export type Receipt = {
  id: string;
  demo: true;
  currency: "USD";
  totalCents: number;
  items: ReceiptItem[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isReceiptItem(item: unknown): item is ReceiptItem {
  return (
    isRecord(item) &&
    typeof item.id === "number" &&
    typeof item.title === "string" &&
    typeof item.priceCents === "number" &&
    Number.isSafeInteger(item.priceCents) &&
    item.priceCents >= 0
  );
}

export function readReceipt(value: unknown, expectedIds: number[]): Receipt | null {
  if (!isRecord(value)) return null;
  const { id, demo, currency, totalCents, items } = value;
  if (
    typeof id !== "string" ||
    !id ||
    demo !== true ||
    currency !== "USD" ||
    !Array.isArray(items) ||
    items.length !== expectedIds.length ||
    !items.every(isReceiptItem)
  ) {
    return null;
  }

  const receivedIds = new Set(items.map((item) => item.id));
  const subtotal = items.reduce((sum, item) => sum + item.priceCents, 0);
  if (
    receivedIds.size !== expectedIds.length ||
    !expectedIds.every((gameId) => receivedIds.has(gameId)) ||
    !Number.isSafeInteger(subtotal) ||
    totalCents !== subtotal
  ) {
    return null;
  }
  return { id, demo, currency, totalCents, items };
}
