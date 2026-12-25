// Resizes downloaded Solar System Scope originals into the web sizes the
// prototype ships. Usage: node scripts/make-textures.mjs <folder-with-originals>
// The originals are treated as data only. sharp comes from this package.
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import sharp from "sharp";

const source = process.argv[2];
if (!source) throw new Error("Pass the folder that holds the downloaded originals.");
const out = fileURLToPath(new URL("../public/textures/solarsystemscope/", import.meta.url));
await mkdir(out, { recursive: true });

// name, original file, large width, small width (phones)
const MAPS = [
  ["earth-day", "8k_earth_daymap.jpg", 4096, 2048],
  ["earth-night", "8k_earth_nightmap.jpg", 4096, 1024],
  ["earth-clouds", "8k_earth_clouds.jpg", 4096, 2048],
  ["mars", "8k_mars.jpg", 4096, 2048],
  ["jupiter", "8k_jupiter.jpg", 4096, 2048],
  ["saturn", "8k_saturn.jpg", 2048, 1024],
  ["moon", "8k_moon.jpg", 4096, 2048],
  ["mercury", "8k_mercury.jpg", 4096, 2048],
  ["venus", "2k_venus_atmosphere.jpg", 2048, 1024],
  ["neptune", "2k_neptune.jpg", 2048, 1024],
  ["uranus", "2k_uranus.jpg", 2048, 1024],
];

for (const [name, file, large, small] of MAPS) {
  for (const [tag, width] of [["l", large], ["s", small]]) {
    await sharp(path.join(source, file))
      .resize(width, width / 2, { fit: "fill" })
      .webp({ quality: 84 })
      .toFile(path.join(out, `${name}-${tag}.webp`));
  }
}

await sharp(path.join(source, "8k_saturn_ring_alpha.png"))
  .resize(2048, 4, { fit: "fill" })
  .png()
  .toFile(path.join(out, "saturn-ring.png"));
