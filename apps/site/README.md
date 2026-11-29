# Marketing site (`apps/site`)

Mailroom's landing page. Next.js 16 + Tailwind 4, every route static. Floating nav, two-tone headline, the mail
screen tilted in 3D under the hero, features, then sections on the unified inbox, writing and sending, projects and
people, domain health, AI apps over MCP, security, web/phone/Mac, the API and SDK, self-hosting, a call to action and
the footer. Dark and light themes.

```bash
bun run dev      # http://localhost:3160 (PORT to change it), or `bun run site:dev` from the repo root
bun run build    # static pages; NEXT_OUTPUT=standalone for the Docker image
bun run start    # serves the build
```

| Var        | Default                        | What                                                                                         |
| ---------- | ------------------------------ | -------------------------------------------------------------------------------------------- |
| `SITE_URL` | `https://mailroom.example.com` | The public address. Read at build time: canonical URL, sitemap, robots, share cards, JSON-LD |
| `PORT`     | `3160` (dev), `3000` (Docker)  | Port to listen on                                                                            |

`SITE_URL` is baked into the static pages, so set it for `next build` (in Docker: `--build-arg SITE_URL=...`).
A build without it prints a warning.

## Docker

```bash
docker build -f apps/site/Dockerfile --build-arg SITE_URL=https://mailroom.example.com -t mailroom-site .
```

Build context is the repo root, like the other images. It runs Next's standalone server on port 3000 and needs no
other service.

## The drawn app screens

The product pictures are not screenshots: they are the app's screens drawn in HTML with made-up data
(`components/mock/*` and the `*Screen` components in each section), in the app's own colors (the `m-*` tokens in
`app/globals.css`, taken from `apps/web/app/globals.css` and HeroUI). So they follow the page's theme, stay sharp at
any size and cost no image requests. Each one is a single `role="img"` with a description, and `data-nosnippet`
keeps its demo text out of search results.

The hero shot (`components/product-shot.tsx`) is the mail screen at 1280 x 800 design pixels, tilted in perspective
with the sidebar set back in depth. The `scaled-ui` class makes every Tailwind size inside it (spacing, text, radii)
a share of the box's width, so it scales like an image. Use only Tailwind's scale classes inside it, no pixel values.

When the app's UI changes, update the matching screen here. Every claim on the page is checked against the code;
keep it that way (unreleased work stays off the page). The MCP section describes the MCP server that is being built:
check its wording, and `mcpPath` in `lib/site.ts`, once it ships.

## Light and dark

Copied from the Seylo landing page. The page follows the system setting until the visitor picks a theme with the
menu in the nav (`components/theme-toggle.tsx`: System, Light, Dark). The choice is saved in `localStorage` under
`theme` and goes on `<html>` as the class `light` or `dark`; an inline script in `app/layout.tsx` sets it before the
first paint. Without JavaScript the page follows the system.

- Every color is a token in `app/globals.css`: `@theme` holds the dark values, a `light` block redefines each one.
  Add a color as a token with both values, never as a hex in a component.
- `light:` and `dark:` are custom variants that match the class or, without one, the system setting.
- Blocks with the `rise` class fade up as they scroll in, with a CSS scroll timeline. No script, and nothing animates
  under reduced motion.

## SEO

Title, description, canonical URL, Open Graph and Twitter cards (`app/layout.tsx`), the share image
(`app/opengraph-image.tsx`, also used for X), `robots.txt`, `sitemap.xml`, the web manifest and icons (`app/icon.svg`,
`app/apple-icon.tsx`, `app/pwa/[file]`), and `SoftwareApplication` JSON-LD in `app/page.tsx`. One `h1`, every
section labelled by its `h2`.
