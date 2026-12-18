import Image from "next/image";

// A fixed-shape space for a photo. Pass src="" to show an empty labelled box.
export default function ImageSlot({ src, alt, className = "aspect-[4/3]", sizes = "(min-width: 1024px) 33vw, 100vw" }) {
  return (
    <div className={`relative overflow-hidden bg-brand/5 ${className}`}>
      {src ? (
        <Image src={src} alt={alt} unoptimized={src.startsWith("/api/files")} fill sizes={sizes} className="object-cover" />
      ) : (
        <span className="absolute inset-3 grid place-items-center rounded-xl border-2 border-dashed border-brand/40 text-center text-sm text-brand">
          Add photo: {alt}
        </span>
      )}
    </div>
  );
}
