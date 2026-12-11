/**
 * Garment measurements used by both the size-guide policy page and the
 * product-page size-guide dialog. Values are the brand's published chart in
 * centimetres — update here only when the brand confirms new measurements.
 */
export const SIZE_CHART = {
  columns: ["Size", "Chest (cm)", "Length (cm)", "Shoulder (cm)"],
  rows: [
    ["S", "104", "68", "48"],
    ["M", "110", "71", "50"],
    ["L", "116", "74", "52"],
    ["XL", "122", "77", "54"],
    ["XXL", "128", "80", "56"],
  ],
};

export const SIZE_HOW_TO_MEASURE = [
  "Chest: measure around the fullest part of your chest, keeping the tape level.",
  "Length: measure from the highest point of the shoulder to the hem.",
  "Shoulder: measure across the back from seam to seam.",
  "If you're unsure, email us your height, weight and usual size and we'll advise.",
];

export const SIZE_FIT_NOTES = [
  "Tees and hoodies are cut oversized. Size down for a closer fit.",
  "Outerwear is true to size with room for a hoodie underneath.",
  "Accessories are one size unless stated on the product page.",
];
