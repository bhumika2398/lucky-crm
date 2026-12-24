// Photos for the service pages: the first is the main picture, the rest fill the three small slots.
import photos from "./service-photos.json";

export const hasPhotos = (id) => Boolean(photos[id]);
export const extraPhotos = (id) => photos[id]?.slice(1) ?? [];

// Replaces only the stock category picture, so a photo set from the CRM still wins.
export const withPhoto = (item) =>
  photos[item.id] && /^\/images\/(new\/|service-)/.test(item.image || "") ? { ...item, image: photos[item.id][0] } : item;
