# Osama Aly · Portfolio

Static, single-page site based on approved revision 52. Built with HTML, CSS, strict TypeScript and Vite. No production packages or application server are required.

## Local development

Use Node.js 22.12+ or 24 LTS and npm. From the extracted portfolio directory run these commands.

```sh
npm ci
npm run dev
```

For the production build and local HTTP preview, run the following.

```sh
npm run build
npm run preview
```

The build runs TypeScript checks before producing dist/. Serve the contents of dist/ over HTTP. Use the separate standalone preview for offline viewing. Changes to dist/ are overwritten on rebuild.

## Editing

- index.html contains the main sections, document metadata and contact links.
- vite.config.ts inserts the HTML fragments from src/ during development and build. Keep the placeholder comments in index.html.
- src/list.html, src/dialogs.html and src/covers/ use the same five-project order. Keep the zero-based data-n values aligned with the dialogs and the gallery mapping in src/dialog.ts. Cover filenames start at 1.
- src/groups.html and src/filter.html define skills and category order.
- src/site.css contains the responsive layout, visual styles and motion preferences. src/main.ts coordinates scrolling, navigation and animations. Separate modules handle experience, skills and dialogs.
- public/ holds the portrait, favicon, downloadable résumé and project media. Keep the PDF filename stable to update both download links. Project images load on demand.

## Verification

A clean npm install from the lockfile and production build passed with Node 24. In Chromium, section offsets and page heights matched the reference with reduced motion at widths of 320, 390, 667 (landscape), 768, 820, 1024 and 1440 CSS pixels. Checks covered all five dialogs, gallery controls, Escape, navigation, experience expansion, skill filtering and the About accordion. Automated axe checks found no violations on the initial reduced-motion page at 390 and 1440 pixels. These checks do not establish full accessibility conformance.

## Final review

- The lossless WebP portrait matches the original PNG in all decoded pixels in Chromium. The 13 gallery assets and résumé are byte-identical to revision 52. The initial HTML, CSS, JS, portrait and favicon total about 308 kB before HTTP compression.
- Chromium, Firefox and Playwright WebKit passed keyboard and control checks at 390 × 844 and 1440 × 900. Compared with revision 52, sampled signature timings, page dimensions, hero clipping, cover selection, transforms and active cover animation durations matched. The minimum opacity of some text was increased for contrast. Reduced motion preserves the SVG layout.
- Local Lighthouse results are in the adjacent audits directory. Mobile performance scored 96 and desktop performance scored 100. Both scored 100 for accessibility, best practices and SEO. Hosting and device conditions affect these scores.
- All three linked MP4 videos decoded without errors. The YouTube metadata matched the Taqyem demo. The five GitHub project URLs, profile and Wanderlust demo responded successfully. LinkedIn returned HTTP 999 to the automated request.

## Launch checklist

1. Set the SITE_URL build environment variable to the final HTTPS homepage, including any base path. Run npm run build. The build emits sitemap.xml and inserts canonical and og:url tags only when SITE_URL is set. The supplied build omits them until the address is known.
2. Publish only dist/. Keep the source and audit reports outside the web root. Add an absolute social preview image URL when the host and image have been chosen.
3. Verify LinkedIn, downloads and contact links from the deployed site. Test on physical devices, Safari and a screen reader. WebKit testing does not cover the full Safari app.
4. Enable HTTPS and compression. Cache hashed assets long term and revalidate index.html and stable asset filenames.
