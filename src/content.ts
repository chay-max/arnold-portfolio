// Edit this file to change the words on the site. Wallpaper packs live in src/packs/.

export const profile = {
  firstName: "Arnold",
  lastName: "Jonah",
  email: "", // add your email, e.g. "hello@yourdomain.com"
  links: [] as { label: string; url: string }[], // e.g. { label: "Behance", url: "https://..." }
};

// Ko-fi page. Wallpaper packs without their own "download" link send people here.
export const kofi = { url: "https://ko-fi.com/D3H52BVXOO", label: "Support me on Ko-fi" };

export const bio = [
  "I’m a freelance designer passionate about creating meaningful, thoughtful, and visually compelling digital experiences. I combine creativity with a strong understanding of design principles to develop solutions that balance aesthetics, functionality, and user needs.",
  "Currently working independently, I collaborate with clients and teams to transform ideas into impactful designs, continuously exploring new approaches, refining my skills, and pushing creative boundaries. I believe great design is not just about how things look, but how they work, feel, and connect with people.",
];

export const services = [
  {
    name: "Wallpaper Design",
    text: "Complete wallpaper packs for phone and desktop, designed as one consistent set.",
    items: ["Phone wallpapers", "Desktop wallpapers", "Full packs"],
  },
  {
    name: "Brand Design",
    text: "A visual identity that stays recognisable wherever it appears.",
    items: ["Logo", "Colour and type", "Guidelines"],
  },
];

export const process = [
  { name: "Understand", text: "Learn the goal, the audience and what people need from the design." },
  { name: "Explore", text: "Try several directions and compare them before committing." },
  { name: "Design", text: "Balance aesthetics and function in one coherent solution." },
  { name: "Refine", text: "Test how it looks, works and feels, then improve it." },
];
