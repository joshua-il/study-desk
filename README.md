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

## PDFs by link

On the hosted site (Vercel), the Shelf has **Add PDF by link**. Only the link is saved. `api/pdf.mjs` is a small Vercel function that fetches the PDF when someone opens it, passing range requests through so big files load page by page. It answers only with `application/pdf`, refuses web pages and private network addresses, and turns Google Drive and Dropbox share links into direct downloads. The Claude artifact can't load other sites, so links there show a button to open the original.

## Running it (Supabase)

The page saves the shared desk in Supabase when `config.js` has a project URL and anon key. Without them it saves only in the visitor's browser.

1. Create a free Supabase project, open **SQL Editor**, paste in `supabase/setup.sql` with your email on its last line, and run it. It makes the `desk_docs` table, the `desk` file bucket and the rules: anyone can view, only emails in `desk_editors` can change.
2. In **Authentication → Users**, add a user with that email and a password (tick *Auto confirm*).
3. Put the **Project URL** and **anon / publishable key** in `config.js` and push. Both are public by design.
4. Open the deployed site, click **Sign in to edit**, and accept **Import** when it offers to bring in the backup from `data/` and `assets/` (it reads them from this site, or from GitHub if the site doesn't serve them). Open `#import` to run it again; it skips PDFs already uploaded.

What works only inside Claude: typing out scanned pages (it uses Claude). Pages that were already typed out still show. `public-law` was never uploaded, so open it and use **Attach the PDF…** to put the file back; its highlights stay.
