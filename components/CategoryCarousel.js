import { CategoryTile } from "./Cards";

// One row of category circles (five on desktop); the rest scroll in from the side.
export default function CategoryCarousel({ categories }) {
  return (
    <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto [scrollbar-width:none] sm:gap-8">
      {categories.map((c) => (
        <div key={c.slug} className="w-[calc(50%-0.5rem)] shrink-0 snap-start sm:w-[calc(33.333%-1.34rem)] lg:w-[calc(20%-1.6rem)]">
          <CategoryTile category={c} />
        </div>
      ))}
    </div>
  );
}
