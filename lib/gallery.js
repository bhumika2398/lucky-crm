export const galleryFilters = ["Weddings", "Birthdays", "Family Events", "Corporate", "Decorations", "Photography", "Festivals"];

// [category, file name in public/images/new]
export const gallery = [
  ["Weddings", "wedding-arch"],
  ["Weddings", "wedding-cake"],
  ["Weddings", "wedding-table"],
  ["Weddings", "garden-table"],
  ["Photography", "flower-door"],
  ["Decorations", "backdrop"],
  ["Family Events", "drape-table"],
  ["Festivals", "gift-boxes"],
  ["Birthdays", "balloons"],
  ["Weddings", "place-setting"],
  ["Family Events", "florals"],
  ["Corporate", "long-table"],
  ["Corporate", "round-tables"],
  ["Decorations", "velvet-setting"],
  ["Decorations", "red-rose-stage"],
  ["Decorations", "tent"],
].map(([category, file], i) => ({
  category,
  src: `/images/new/${file}.jpg`,
  alt: `${category} sample ${i + 1}`,
}));
