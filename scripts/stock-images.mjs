// Downloads stand-in photos from Unsplash into public/images.
// Existing files are never overwritten, so your own photos are safe.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL("../public/images/", import.meta.url));
mkdirSync(dir, { recursive: true });

const photos = [
  ["hero", "1527529482837-4698179dc6ce", 2000, 1200],
  ["about", "1519225421980-715cb0215aed", 1200, 900],
];

const services = {
  wedding: "1583939003579-730e3918a45a",
  family: "1515488042361-ee00e0ddd4e4",
  birthdays: "1530103862676-de8c9debad1d",
  corporate: "1540575467063-178a50c2df87",
  decor: "1469371670807-013ccf25f16a",
  photography: "1516035069371-29a1b244cc32",
  catering: "1555244162-803834f70033",
  venue: "1464366400600-7168b8af9bc3",
  "sound-lighting": "1470229722913-7c0e2dbbafd3",
  festivals: "1543258103-a62bdc069871",
  gifts: "1549465220-1a8b9238cd48",
};
for (const [slug, id] of Object.entries(services)) photos.push([`service-${slug}`, id, 1000, 750]);

[
  "1558636508-e0db3814bd1d", "1513151233558-d860c5398176", "1492684223066-81342ee5ff30",
  "1511795409834-ef04bbd61622", "1519671482749-fd09be7ccebf", "1522673607200-164d1b6ce486",
].forEach((id, i) => photos.push([`package-${i + 1}`, id, 1000, 750]));

[
  "1519741497674-611481863552", "1522673607200-164d1b6ce486", "1465495976277-4387d4b0b4c6",
  "1515934751635-c81c6bc9a2d8", "1604017011826-d3b4c23f8914", "1511795409834-ef04bbd61622",
  "1519671482749-fd09be7ccebf", "1481162854517-d9e353af153d", "1530103862676-de8c9debad1d",
  "1606800052052-a08af7148866", "1519225421980-715cb0215aed", "1533174072545-7a4b6ad7a6c3",
].forEach((id, i) => photos.push([`gallery-${String(i + 1).padStart(2, "0")}`, id, 900, 1125]));

let failed = 0;
for (const [name, id, w, h] of photos) {
  const file = `${dir}${name}.jpg`;
  if (existsSync(file)) continue;
  try {
    const res = await fetch(`https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=75&fm=jpg`);
    if (!res.ok) throw new Error(res.status);
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    console.log("saved", `${name}.jpg`);
  } catch (error) {
    failed++;
    console.log("FAILED", name, error.message);
  }
}
console.log(failed ? `${failed} failed. Run the command again.` : "All images are in place.");
