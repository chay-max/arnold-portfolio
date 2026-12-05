# Arnold Jonah portfolio

    npm install
    npm run dev      # local preview
    npm run build    # production site in dist/

Built with React, TypeScript, Tailwind CSS, Vite and GSAP.

## Add a wallpaper pack

1. Make a new folder in `src/packs/`, for example `src/packs/04-aurora/`.
   Folders show on the site in name order, so number them: `01-`, `02-`, ...
2. Put the wallpapers in it (`.webp`, `.jpg`, `.png` or `.avif`). They show in file-name
   order, so name them `01.webp`, `02.webp`, ...
3. Add a `pack.json` next to them:

        {
          "title": "Aurora",
          "year": 2026,
          "description": "One or two sentences about the pack.",
          "format": "phone",
          "download": "https://your-store-link"
        }

   - `format`: `"phone"` (tall wallpapers) or `"desktop"` (wide wallpapers).
   - `download`: optional link for buying this pack (Gumroad, etc.). Leave it out or `""` and the buttons go to your Ko-fi page.
   - `placeholder`: delete this line (or set `false`) for real packs.

That is all. The pack card, the pack page and the wallpaper viewer are generated from the folder.

- The pack card shows the first image. To use another image, add a file called `cover.webp`
  (it is used as the cover only, not listed inside the pack).
- Add a wallpaper to an existing pack: drop the image into its folder.
- Remove a pack or wallpaper: delete the folder or file.
- Delete the three sample packs (`01-ember`, `02-monolith`, `03-signal`) when your own are ready.

Tip: export wallpapers as `.webp` at about 1080 px wide (phone) or 1920 px wide (desktop) to keep the site fast.

## Other edits

- Words, services, process, email and links: `src/content.ts`
- Colours: `src/index.css` (`--color-brand` is the orange)
- Animation: `src/anim.ts` (page-wide) and `src/Showcase.tsx` (pack open and close, viewer).
  Elements opt in with `data-reveal`, `data-parallax` and `data-magnetic` attributes.
