# Local site fonts

These are the existing site fonts, stored locally to keep development and builds
independent of Google Fonts availability. `app/layout.tsx` loads them through
`next/font/local`, retaining `--font-plex`, `--font-jetbrains` and `display: swap`.
Chinese text continues to use the existing system-font stack.

Files were downloaded unchanged on 2026-11-30 from the Google Fonts Latin subset.
IBM Plex Sans is configured for weights 400–600; JetBrains Mono for 400–500.
Both files contain variable weight data. Their separate OFL license files are
included in this directory.

## Sources

- [Google Fonts CSS](https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400..600&family=JetBrains+Mono:wght@400..500&display=swap)
- [IBM Plex Sans WOFF2](https://fonts.gstatic.com/s/ibmplexsans/v23/zYXzKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1syxeKYbSB4Zh.woff2)
- [JetBrains Mono WOFF2](https://fonts.gstatic.com/s/jetbrainsmono/v24/tDbv2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKwBNntkaToggR7BYRbKPxDcwgknk-4.woff2)
- [IBM Plex Sans license](https://raw.githubusercontent.com/google/fonts/main/ofl/ibmplexsans/OFL.txt)
- [JetBrains Mono license](https://raw.githubusercontent.com/google/fonts/main/ofl/jetbrainsmono/OFL.txt)

## SHA-256

```text
056e4e2459f57a0033c8c9c844ff19d6e42ac8602027803d4345823bcc939818  IBM_Plex_Sans-latin.woff2
2c32b9b3ee358c119e210f6f5195f9bd34894d78a785ff2e95d60e718e400af4  JetBrains_Mono-latin.woff2
```
