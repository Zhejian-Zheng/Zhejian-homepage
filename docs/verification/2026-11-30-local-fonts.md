# Local font loading

Date: 2026-11-30

## Problem and evidence

The development log reported a failed JetBrains Mono download followed by
`Cannot read properties of null (reading '1')`. The homepage still returned 200.
`app/layout.tsx` loaded both IBM Plex Sans and JetBrains Mono with
`next/font/google`.

Next 14.2.35's Google loader extracts a downloaded URL extension with
`exec(url)[1]` at `node_modules/next/dist/compiled/@next/font/dist/google/loader.js:112`.
An unmatched URL can produce the reported error. The original Google CSS response
was not captured, so its exact contents remain unverified. A new request returned
normal WOFF2 URLs. A controlled test confirmed that the existing Google loader
fails when its remote CSS is unavailable.

## Change

- `app/layout.tsx`: use `next/font/local` for the same two font families. Preserve
  CSS variables, `display: swap`, normal style and the existing weight ranges.
- `app/fonts`: two unchanged Google Fonts Latin WOFF2 files, original OFL licenses,
  source URLs and SHA-256 checksums. Total font size: 71,580 bytes.
- `scripts/README.md`: document local font maintenance.

Chinese text retains the existing system font stack. No npm dependency was added.
The implementation follows the [Next.js 14 local-font documentation](https://nextjs.org/docs/14/app/building-your-application/optimizing/fonts#local-fonts).

## Verification

- Existing 6 tests, Lint, type checking and `git diff --check`: passed.
- A fresh temporary source copy passed `npm run check` and `npm run typecheck`
  with `NEXT_FONT_GOOGLE_MOCKED_RESPONSES` pointing to an empty response map.
  This would reject Google font loading if it were still used. The temporary copy
  kept production compilation separate from the user's running dev server.
- Chrome production checks: Home, Skills and Blog in English and Chinese; both
  font faces loaded with the intended weight ranges; all 18 observed font responses
  returned 200; no Google Fonts requests and no runtime page errors.
- Chrome development checks under the same missing-Google-response condition:
  Home and Skills in English and Chinese; both fonts loaded; all 12 observed font
  responses returned 200; no Google Fonts requests and no runtime page errors.
- Development server logs contained successful route compilation and 200 responses,
  with no download-failure or null-property error.
- Skills desktop/mobile layout checks and desktop screenshot inspection passed.

## Local verification

Stop the existing dev server before running the build, then:

```sh
cd /Volumes/Work/github/Zhejian-homepage
npm run check
npm run typecheck
npm run dev
```

For the controlled missing-Google-response build:

```sh
printf 'module.exports = {};\n' > /tmp/homepage-no-google-fonts.cjs
NEXT_FONT_GOOGLE_MOCKED_RESPONSES=/tmp/homepage-no-google-fonts.cjs npm run build
```

The environment variable is used only for this verification command; the product
configuration does not set it.
