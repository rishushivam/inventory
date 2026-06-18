export function getStockStatus(product) {
  if (Number(product.quantity) === 0) return { label: "Out of Stock", tone: "red", value: "OUT_OF_STOCK" };
  if (Number(product.quantity) <= Number(product.reorder_level)) {
    return { label: "Low Stock", tone: "amber", value: "LOW_STOCK" };
  }
  return { label: "In Stock", tone: "green", value: "IN_STOCK" };
}
