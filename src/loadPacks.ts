import type { Pack, PackMeta } from "./types";

// Every folder in src/packs/ is one pack. Nothing to register: add a folder and it appears.
const metas = import.meta.glob("./packs/*/pack.json", { eager: true, import: "default" }) as Record<string, PackMeta>;
const files = import.meta.glob("./packs/*/*.{png,jpg,jpeg,webp,avif}", { eager: true, import: "default", query: "?url" }) as Record<string, string>;

const natural = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });

export const packs: Pack[] = Object.keys(metas)
  .sort(natural)
  .map((metaPath) => {
    const folder = metaPath.split("/")[2];
    const own = Object.keys(files).filter((f) => f.split("/")[2] === folder).sort(natural);
    const coverPath = own.find((f) => /\/cover\.[a-z]+$/i.test(f)); // optional cover.webp
    const images = own.filter((f) => f !== coverPath).map((f) => files[f]);
    return {
      ...metas[metaPath],
      id: folder,
      format: metas[metaPath].format ?? "phone",
      images,
      cover: coverPath ? files[coverPath] : images[0],
    } as Pack;
  })
  .filter((p) => p.images.length > 0);
