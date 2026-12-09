# Fonts

`archivo-latin-700-900.woff2` is Archivo (Copyright 2020 The Archivo Project Authors, SIL Open Font License 1.1, https://openfontlicense.org), cut down for the site's first paint (SOF-400):

- source: Google Fonts' Archivo latin file, as `next/font/google` served it (`wght` 100–900, `wdth` 62–125%);
- kept: weights 700–900 and widths 100–125%, the only ones the site's CSS uses.

To re-cut it, for example for a new weight:

```
python -m fontTools.varLib.instancer <archivo-latin>.woff2 wght=700:900 wdth=100:125 -o archivo.ttf
```

then save `archivo.ttf` as WOFF2 (fontTools with `brotli`: `TTFont(...).flavor = "woff2"`).

The two Software Factory fonts below are in `public/fonts/`, as plain files, so that page alone can preload them (`FactoryCase.tsx`, SOF-400).

`jetbrains-mono-latin-400.woff2` is JetBrains Mono (Copyright 2020 The JetBrains Mono Project Authors, OFL 1.1): Google's latin file with `wght` pinned to 400, the only weight the Software Factory console uses (`instancer ... wght=400`).

`instrument-serif-ascii-400.woff2` is Instrument Serif (Copyright 2022 The Instrument Serif Project Authors, OFL 1.1): Google's latin file kept to printable ASCII, no-break space, en and em dashes, curly quotes and the ellipsis (`fontTools.subset`), since it draws only the Software Factory title. A title with other characters falls back to the serif fallback for those letters: re-cut it from the latin file.
