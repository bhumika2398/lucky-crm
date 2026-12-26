// Premium photos for the "Popular Services" row on the home page only.
const photos = {
  "wedding/wedding-reception": "/images/services/R6.jpg",
  "family/baby-shower": "/images/services/S2_5.jpg",
  "family/housewarming": "/images/services/H2.jpg",
  "birthdays/kids-birthday-party": "/images/services/G3_09.jpg",
};
export const withHomePhoto = (item) => (photos[item.id] ? { ...item, image: photos[item.id] } : item);
