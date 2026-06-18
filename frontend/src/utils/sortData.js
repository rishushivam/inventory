function normalizeValue(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return value;
  const numericValue = Number(value);
  if (value !== "" && Number.isFinite(numericValue)) return numericValue;
  const timeValue = Date.parse(value);
  if (!Number.isNaN(timeValue) && String(value).includes("T")) return timeValue;
  return String(value).toLowerCase();
}

export function sortData(items, sortConfig, accessors = {}) {
  if (!sortConfig?.key) return items;
  const direction = sortConfig.direction === "desc" ? -1 : 1;
  const accessor = accessors[sortConfig.key] || ((item) => item[sortConfig.key]);

  return [...items].sort((a, b) => {
    const first = normalizeValue(accessor(a));
    const second = normalizeValue(accessor(b));
    if (first < second) return -1 * direction;
    if (first > second) return 1 * direction;
    return 0;
  });
}

export function nextSort(currentSort, key) {
  if (currentSort.key !== key) return { key, direction: "asc" };
  return { key, direction: currentSort.direction === "asc" ? "desc" : "asc" };
}
