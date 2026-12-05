export type PackMeta = {
  title: string;
  year?: number;
  description: string;
  format?: "phone" | "desktop";
  placeholder?: boolean; // true shows a "Placeholder" tag; delete it for real packs
  download?: string; // optional link (Gumroad, Drive...) shown as "Get this pack"
};

export type Pack = PackMeta & {
  id: string;
  format: "phone" | "desktop";
  cover: string;
  images: string[];
};
