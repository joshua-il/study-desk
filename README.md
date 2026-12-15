# Study desk

A paper-feel study app: a **Shelf** for PDFs and text, **Reading** with highlight pens, handwritten-style **Notecards**, a **Card board** with categories, and an **Evidence board** for cut-outs and strings. It is one self-contained page (`index.html`).

Live version: https://claude.ai/artifact/8aMzhEmwCcFFzdCaZuXCXr

## What's in this repo

| Path | What it is |
|---|---|
| `index.html` | The app itself, exactly as published (15 Dec 2026). |
| `data/*.json` | Everything saved in the shared desk, one file per collection: `sources` (documents), `marks` (highlights), `cards` (notecards), `cats` (board categories), `projects`, `chunks` (extracted text), `meta` (pen colours and settings), `ocr`, `cutouts`, `links`. Each file is a list of `{id, updatedAt, data}`. |
| `assets/<id>.pdf` | The uploaded PDFs, named by the asset id the app uses (`source.asset`). |

### Projects and documents

- **Muslim Law**: CASEMINE (4 pp), *Outlines of Muhammadan Law* 3rd ed. (533 pp, uploaded twice), public-law (244 pp), plus one 4-page text source
- **Sneha**: WUT Research Proposal, reviewed draft (5 pp)
- **IBA ICC**: UNTS volume 1125 (151 pp), Bemba judgment summary (22 pp), 2027 IBA ICC Moot Court Case (14 pp)

### Notes

- `public-law-23014769` was larger than the upload limit, so the app kept that PDF only in the browser it was added from. It is not in this repo; its highlights and cards are.
- Assets `4146f35b…` and `d5b1a1e3…` are the same file (*Outlines of Muhammadan Law*, identical checksum), so only `4146f35b….pdf` is stored. `d5b1a1e3…` is that same file.
- Checksums of every PDF are in `assets/SHA256SUMS`.

## Running it

Open `index.html` in a browser. Outside Claude it has no shared database, so it starts empty and saves to the browser (localStorage / IndexedDB). The data here is a backup and an export, not something the page loads on its own.
