// Everything customers can add to the cart.
// A price is a whole number of rupees, or null for "Quote on request".
// Add only confirmed prices: the server uses these to calculate payments.
export const PRICES = {
  // "decor/balloon-decorations": 2500,
  // "package/birthday-basic": 15000,
  // "addon/bouquets": 800,
};

const slugify = (s) => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const raw = [
  ["wedding", "Weddings & Pre-Wedding", "Planning and styling for every wedding function, from the proposal to the reception.",
    ["Wedding planning", "Sangeet ceremony", "Haldi ceremony", "Wedding reception", "Muhurtham ceremony", "Ring exchange ceremony", "Pre-wedding shoot", "Proposal planning and setup"]],
  ["family", "Family & Traditional Ceremonies", "Arrangements for the religious and family occasions that matter at home.",
    ["Baby shower", "Baby homecoming", "Naming ceremony", "Annaprashan", "Housewarming", "Poojas and homas", "Anniversary celebration", "Inauguration ceremony"]],
  ["birthdays", "Birthdays & Kids", "Themed parties, activities and carnivals for children, pets and graduates.",
    ["Kids’ birthday party", "Pet birthday celebration", "Theme-based celebration", "Castle-themed setup", "Mermaid-themed setup", "Kids’ activities and entertainment", "Carnival", "Graduation and farewell"]],
  ["corporate", "Corporate & Public Events", "Events for companies, schools and communities.",
    ["Corporate event", "School event", "Graduation and farewell event", "Community celebration and carnival"]],
  ["decor", "Decorations & Styling", "Backdrops, balloons, flowers and lighting in the theme you choose.",
    ["Backdrop decorations", "Balloon decorations", "Flower decorations and arrangements", "Artificial flower decorations", "Flower rentals", "Bouquet arrangements", "Anniversary bike and car decorations", "Customised themes and décor", "Festive lighting"]],
  ["photography", "Photography", "Photography and special photo experiences.",
    ["Event photography", "Candid photography", "Baby photography", "Baby photo shoot", "Pre-wedding photo shoot"]],
  ["catering", "Food & Catering", "Food, live counters and cooking experiences for your guests.",
    ["Food and live catering", "Live eateries and food counters", "Cooking experiences and activities"]],
  ["venue", "Venue & Infrastructure", "Venue, transport and tent house supplies.",
    ["Venue arrangements", "Transportation arrangements", "Canopies and shamianas", "Tent house arrangements and supplies", "Chairs and tables", "Side walls and tent structures"]],
  ["sound-lighting", "Sound & Lighting", "Sound systems and event lighting set up for your venue.",
    ["Sound system", "Microphones", "Speakers", "LED lights", "LED ring lights", "Event lighting arrangements"]],
  ["festivals", "Festivals", "Decoration and lighting for festivals and seasonal celebrations.",
    ["Pongal celebration", "Ganesh Chaturthi celebration", "Diwali celebration", "Christmas celebration", "Festival lighting and decorations"]],
  ["gifts", "Gifts", "Gifts personalised for your occasion.", ["Customised gifts"]],
];

// Photo for each category. Sound & Lighting keeps its original: none of the new ones show it.
const photos = {
  wedding: "wedding-arch", family: "red-rose-stage", birthdays: "balloons", corporate: "round-tables", decor: "backdrop",
  photography: "flower-door", catering: "long-table", venue: "tent", festivals: "candle-table", gifts: "gift-boxes",
};

export const categories = raw.map(([slug, title, text, names]) => ({
  slug, title, text, names, image: photos[slug] ? `/images/new/${photos[slug]}.jpg` : `/images/service-${slug}.jpg`,
}));

export const services = categories.flatMap((c) =>
  c.names.map((name) => {
    const slug = slugify(name);
    const id = `${c.slug}/${slug}`;
    return {
      id, slug, name,
      kind: "Service",
      category: c.slug,
      categoryTitle: c.title,
      text: `${name}, arranged as part of our ${c.title} services. Share your date, venue and idea for a quote.`,
      image: c.image,
      price: PRICES[id] ?? null,
      href: `/services/${id}`,
    };
  }),
);

export const popular = ["wedding/wedding-reception", "birthdays/kids-birthday-party", "family/baby-shower", "decor/balloon-decorations", "photography/candid-photography", "catering/live-eateries-and-food-counters", "sound-lighting/sound-system", "family/housewarming"]
  .map((id) => services.find((s) => s.id === id));

const tiers = [
  ["basic", "Basic / Essential", "Simple event setup and essential arrangements.", ["Simple event setup", "Essential arrangements"]],
  ["premium", "Premium / Signature", "More customised styling, upgraded décor and selected additional services.", ["Customised styling", "Upgraded décor", "Selected additional services"]],
  ["luxury", "Luxury / Grand", "Larger or premium arrangements with customised décor and additional options.", ["Larger or premium arrangements", "Customised décor", "Additional options"]],
];
// Photos are in the order Basic, Premium, Luxury (file names in public/images/new).
const packageEvents = [
  ["wedding", "Wedding", ["wedding-cake", "wedding-arch", "wedding-table"]],
  ["birthday", "Birthday", ["balloons", "backdrop", "wedding-cake"]],
  ["family", "Family Ceremony", ["florals", "drape-table", "red-rose-stage"]],
  ["corporate", "Corporate", ["round-tables", "long-table", "tent"]],
];

export const packages = packageEvents.flatMap(([event, eventType, images]) =>
  tiers.map(([tier, tierName, text, includes], i) => {
    const id = `package/${event}-${tier}`;
    return { id, slug: `${event}-${tier}`, kind: "Package", name: `${eventType} · ${tierName}`, tier, tierName, eventType, text, includes, image: `/images/new/${images[i]}.jpg`, price: PRICES[id] ?? null, href: `/packages/${event}-${tier}` };
  }),
);

export const addons = [
  ["Bouquets", "Fresh or arranged bouquets for the occasion.", "/images/new/blooms.jpg"],
  ["Customised gifts", "Gifts personalised with your names or theme.", "/images/new/gift-boxes.jpg"],
  ["Return gifts", "Take-home gifts for your guests.", "/images/new/gift-boxes.jpg"],
  ["Additional balloon décor", "Extra balloon styling for entrances or tables.", "/images/new/balloons.jpg"],
  ["Additional floral décor", "Extra flowers for the stage, entrance or tables.", "/images/new/florals.jpg"],
  ["Car or bike decoration", "Decoration for a surprise or celebration ride.", "/images/service-wedding.jpg"],
  ["Extra lighting", "More lights for the stage, venue or photos.", "/images/service-sound-lighting.jpg"],
].map(([name, text, image]) => {
  const id = `addon/${slugify(name)}`;
  return { id, name, text, image, kind: "Add-on", price: PRICES[id] ?? null, href: "/add-ons" };
});

const all = new Map([...services, ...packages, ...addons].map((item) => [item.id, item]));
export const findItem = (id) => all.get(id);

export const money = (n) => (n == null ? "Quote on request" : `₹${n.toLocaleString("en-IN")}`);

// lines: [{ id, qty }]. total is null if anything still needs a quote.
export function summarise(lines) {
  const items = lines.flatMap((line) => {
    const item = findItem(line.id);
    const qty = Math.min(999, Math.max(1, Math.floor(Number(line.qty)) || 1));
    return item ? [{ ...item, qty, note: String(line.note || "").slice(0, 200) }] : [];
  });
  const priced = items.filter((i) => i.price != null);
  const subtotal = priced.reduce((sum, i) => sum + i.price * i.qty, 0);
  return { items, subtotal, total: items.length && priced.length === items.length ? subtotal : null };
}
