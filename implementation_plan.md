# Implementation plan

## *Antwerp Interiors, 1835 · 1880 · 1912*
### A reconstructed front room for each material cluster and benchmark year

Prepared for the public defence of *Escaping Inequality? Domesticity in Nineteenth-Century Antwerp (1834–1912)*, University of Antwerp, 27 January 2027.

Status: **draft for sign-off**. No site code gets written until you approve this plan. The open decisions are collected in §13.

---

## 1. Purpose and audience

**Purpose.** A public website that people at or after the defence can open, often from a QR code on their phone, to *see* what the thesis argues: from 1835 to 1912 the floor of domestic comfort and respectability rose, while the ceiling held. The site rebuilds an "average" receiving room for each material cluster in each benchmark year. As the visitor moves through time and between clusters, objects arrive, leave or change material.

**Audience.** Mainly scholars: the jury, colleagues, historians of material culture, consumption and inequality, many of them senior. Some family and friends will visit too. That means:

- the argument comes first and the spectacle second. Every visual choice can be traced back to a table or page in the thesis;
- the method is transparent. A sceptical reader can see how each object got into the room and what it does *not* mean;
- the design is calm, typographic and readable. It should feel like a well-made scholarly edition or museum catalogue, not a product landing page.

**What success looks like.** A jury member opens the link on the evening of 27 January. Within thirty seconds they are standing in a Cluster 1 room of 1835: a stove, rush chairs, a bed behind an alcove curtain, a crucifix, a spinning wheel. They drag the slider to 1912 and watch the room change. They switch to Cluster 3 and see the distance that remains. They click the piano and read that 9% of Cluster 1, 12.5% of Cluster 2 and 45.5% of Cluster 3 households owned one in 1912, with the table reference. They come away with your central claim: *a rising floor, a persistent ceiling*.

---

## 2. What the thesis supplies (and what it does not)

I have read the full thesis. The material is very rich, and it also has limits that the design must respect.

**Available now, from the PDF:**

| Source in thesis | Content | Use on site |
|---|---|---|
| Tables A4.1–A4.3 (pp. 288–311) | Ownership % and mean/median counts per cluster for every object owned by ≥25% of households in at least one cluster: 297 objects (1835), 221 (1880), 103 (1912) | **Core dataset**: which objects appear, and how many |
| Tables 3.2–3.4, 3.7 | Cluster sizes, room counts, valuations, occupations, home ownership | Room scale, captions, "who lived here" panels |
| Tables 4.3–4.7, 5.1, 5.2 | Fuel, lighting, beds, seating, hygiene, workspaces, bedrooms, dining rooms/salons, silver | Architecture of each scene, the house-plan inset |
| Ch. 5 text | Contents of front rooms vs salons (linoleum never in salons; prints vs named-artist paintings; sleeping equipment in 78% of *voorkamers* in 1912; velvet vs cane seats; imitation bronze, etc.) | Room-level *placement* and *material* rules |
| Case studies (Bluckers, Stuyck, Pierions, De Graef, Lenesse/Veders, Willaert, Kets/Walravens, Kennes, Van Rijn) | Itemised room descriptions with RAB references | "Rooms from the archive" section |
| Images 5.1–5.5, Ensor, De Braekeleer | Visual vocabulary | Drawing reference and the "Sources of the eye" gallery |

**The main limitation.** Appendix 4 measures ownership *per household*, not *per room*. A household that owns a piano did not necessarily keep it in the front room. The reconstruction is therefore a **composite**: the household's receptive repertoire, placed in its most representative room according to what Chapter 5 shows about where such objects stood. The site will say this plainly, on the room view and in the method section.

**What would make it substantially better** (see §11 and §13): an export of the probate database itself (household × room label × standardised object × count × material). With that I could build each room from objects *recorded in that type of room* (voorkamer, salon, top room) instead of from household-level ownership. If you can share it, the reconstruction moves from "plausible composite" to "empirical room".

**Terminology.** Your brief says "wealth cluster". In the thesis these are **material clusters**: Appendix 4's table titles say "wealth cluster", but Chapter 3 is explicit that the clusters are built from possessions, not wealth. Crossers such as Bluckers and Borgas are a key point. The site will use *material cluster* (I, II, III), and each cluster panel will explain how it relates to the wealth quartiles (Table 3.5). Unless you object, I will also align the appendix wording in the site's text.

---

## 3. The core idea

### 3.1 Nine rooms

A 3 × 3 grid of reconstructed rooms: **Cluster I / II / III × 1835 / 1880 / 1912**. The room *type* changes with the evidence (Table 5.1, Ch. 5, Appendix 6):

| | 1835 | 1880 | 1912 |
|---|---|---|---|
| **Cluster I** (broad base: craft, services, small retail) | *kamer*: one multi-purpose ground-floor room. Most households have no kitchen (29% do), so cooking, sleeping and sitting share it | *achterkamer* behind shop or workshop: front of house often commercial (only 18% have a *voorkamer*) | *voorkamer*: furnished for receiving, yet sleeping equipment in most such rooms (78% of voorkamers) |
| **Cluster II** (traders, shopkeepers, master artisans) | *voorkamer*, best room, still mixed in use | *voorkamer* becoming *salon* (33% salons; dining rooms 16%) | *voorkamer* / *zit-eetkamer* (salons fall back to 13%; dining rooms 23%) |
| **Cluster III** (proprietors, merchants) | *salon* or best room (salons 23%, dining rooms 46%) | *salon en suite* with the dining room (salons 84%) | *salon* (68%), next to a *salle à manger* |

### 3.2 The rule: how an object enters a room

Default: **an object is shown when at least half of the households in that cluster and year owned at least one** (Appendix 4 "% households"). That makes the room the cluster's *majority* room, and the visual rule is easy to state.

- **Quantity** follows the mean count of owning households, rounded (e.g. Cluster III 1912 fauteuils: mean 3.22 → three fauteuils; Cluster I owners: 1.10 → one).
- **A threshold control** (25% · 50% · 75%) lets the reader ask "what did a *substantial minority* own?" or "what was near-universal?". Objects between the chosen threshold and 50% appear *ghosted* (outline only) when the 25% setting is on.
- **Material and finish** come from Ch. 5 evidence, not Appendix 4: rush vs cushioned vs velvet seats; mahogany → oak and walnut in 1912; textile carpet vs linoleum (linoleum never in salons); prints vs gravures vs named-artist paintings; candlestick → quinquet → petroleum suspension lamp → gas chandelier; real vs imitation bronze garniture. Every such choice carries a footnote to its page.
- **The setting is illustrative, not data.** Ceiling height, number of window bays, wall finish and floor reflect room count and cluster in broad strokes (Tables 3.2–3.4). The site marks them as interpretive.

### 3.3 What visibly changes (a preview from the data)

Selected objects, % of households (C I / C II / C III). Full table generated in Phase 1.

| Object (*standardised term*) | 1835 | 1880 | 1912 |
|---|---|---|---|
| Armchair (*fauteuil*) | 15 / 52 / 100 | 29 / 55 / 68 | 22 / 35 / 73 |
| Mantel clock (*pendule*) | 10 / 43 / 85 | 50 / 84 / 89 | 26 / 46 / 75 |
| Piano | 0 / 5 / 8 | 5 / 29 / 47 | 9 / 12.5 / 45.5 |
| Painting (*schilderij*, incl. portraits) | 17 / 57 / 92 | 31 / 59 / 89 | 26 / 67 / 84 |
| Print (*print*) → engraving (*gravure*) | 52 / 71 / 69 → — | 52.5 / 69 / 68 · 14 / 41 / 84 | 20 / 21 / 23 · 26 / 33 / 73 |
| Vase | 1 / 9 / 69 | 47.5 / 67 / 79 | 30 / 56 / 73 |
| Carpet (*tapijt*) | 4 / 25 / 62 | 30 / 49 / 84 | 33 / 60 / 91 |
| Linoleum | — | — | 24 / 40 / 43 |
| Oil lamp (*quinquet*) / suspension lamp / gas chandelier | 23 / 46 / 77 | 17.5 / 51 / 63 (susp.) | 4 / 21 / 50 (gas) |
| Open fire (*vuur, open*) / hearth | — | 6 / 35 / 68 | 11 / 37.5 / 52 |
| Bird cage | 19 / 25 / 61.5 | 16 / 49 / 58 | — |
| Spinning wheel (*spinnewiel*) | 15 / 29 / 15 | — | — |
| Sewing machine | — | 7.5 / 10 / 26 | 35 / 42 / 43 |
| Coffee service | 15 / 32 / 31 | 47.5 / 69 / 63 | 22 / 44 / 59 |
| Barometer | 1 / 12.5 / 61.5 | 2.5 / 10 / 26 | — |
| Religious statue | 9 / 27 / 38.5 | 54 / 65 / 63 | 26 / 27 / 29.5 |

Example: at the 50% rule, the 1835 Cluster I room holds chairs, a table, a mirror, candlesticks, a commode, window curtains, a bed and, per Figure 4.3, a stove. By 1880 the same cluster's room has gained a mantel clock (exactly 50%) and a holy statue (54%). In 1912 the candlesticks have gone and the room is sparser *on paper*: chairs, table, mirror, a bed with bedding, a washstand, a cupboard and a cooking range. That is largely the effect of the notaries' bundling, which is exactly why the threshold control and the caveat below matter (at 25%, a pendule, curtains and window dressings, vases, a sewing machine and a carpet appear; linoleum and a mantel garniture just miss it at 24%). Cluster III adds and accumulates: suites of fauteuils, a piano, gas light, an open hearth *beside* the stove (the "deliberate inefficiency" of Ch. 5), named-artist paintings and a textile carpet throughout.

**Caveat shown in the interface.** The 1912 inventories bundle cheap goods (mean objects recorded per household fell from 194 to 93; §3.3). When an object "vanishes" in 1912 (candlesticks, prints, kerosene lamps), the site says it *may be under-recorded*, not abandoned. That is your own caveat, and it is what a jury member would raise first.

---

## 4. Interaction design: the walk-through

### 4.1 The room view (the heart of the site)

- **Stage.** One room drawn in single-point perspective, like a theatre box: three walls, floor and ceiling. This is the viewpoint of Ensor's *Het burgersalon* and of De Braekeleer's interiors, so it reads at once as a nineteenth-century interior and keeps every object visible without camera controls.
- **The time axis.** A horizontal **slider with three detents, 1835 · 1880 · 1912**, set like a printed rule with small-caps year labels. While dragging, departing objects fade out like lifted ink, arriving objects fade in, and changed objects swap material in a crossfade. The slider always snaps to a benchmark year. **No interpolated years are ever shown**, because the data has none.
- **The social axis.** Three doors above the stage, **I · II · III**, so changing cluster is literally walking into another household's room. Keyboard: ←/→ for years, 1/2/3 for clusters.
- **A change ledger** beside the stage, in the style of a notary's margin: *"Since 1835: + pendule, + petroleum suspension lamp, + holy statue; − spinning wheel, − candlesticks (perhaps under-recorded)."*
- **Objects are clickable.** A side panel (a sheet on mobile) shows the Dutch notarial term in italics with an English gloss; ownership in all three clusters for all three years as a small dot plot (I/II/III × 1835/1880/1912); mean count; the thesis reference ("Table A4.3; Ch. 4.2, p. 182"); and, where the thesis has one, a sentence or quote (e.g. Visser on the piano, "indispensable, even if one does not make use of it oneself").
- **House-plan inset.** A small schematic floor plan showing which *other* rooms the cluster typically had (kitchen, named bedroom, dining room, salon, workspace, office) with their shares (Tables 4.6, 4.7, 5.1; kitchen figures from §4.3). This puts Chapter 5's most interesting point on screen: a room reads as a *salon* only within a house that has the other rooms. That is the Lenesse/Veders lesson.
- **Permalinks.** Every state has a URL (`#/1880/II`, with `?t=25` for the threshold), so you can cite or send a specific room ("see Plate VI").
- **Inventory view.** A toggle turns the drawing into a text list in the form of a notarial inventory ("In de voorkamer: zes stoelen, een tafel, een pendule…"), clearly headed *Composite reconstruction: not a transcription of any inventory*. It is the accessible equivalent of the drawing and lets readers see the room the way the source does.

### 4.2 Overview: the nine plates

A 3 × 3 table of small engravings (rows: clusters; columns: years), each captioned *Plate I–IX*. One look shows the convergence (columns become more alike) and the persistent gap (rows stay apart). Clicking a plate opens that room.

### 4.3 Comparison mode

Two rooms side by side, by default Cluster I 1912 next to Cluster III 1912, or one cluster across 1835 and 1912. Objects present in only one room are marked. This stages the "shared vocabulary, persistent distinction" argument directly.

---

## 5. Site map and content outline

Single-page scroll with anchored sections, plus the room view as a full-width interactive module. English, with Dutch notarial terms kept in italics (see §13 on a Dutch version).

1. **Title**: *Antwerp Interiors, 1835 · 1880 · 1912*. Subtitle: *Domestic material culture and inequality in the Antwerp probate inventories*. Jeroen Kole · Public defence, University of Antwerp, 27 January 2027 (date and place shown discreetly).
2. **Prologue: a house in the Zurenborgstraat** (~250 words). The Gérard Bluckers vignette: invisible to the tax authorities, legible to the notary. It sets the question: what did inequality look like *inside* a home?
3. **The sources** (~200 words): probate inventories for 1835 (n = 148), 1880 (n = 149) and 1912 (n = 138); the notary walking through the house room by room; Rijksarchief Beveren.
4. **Three households, not three classes** (~250 words): the material clusters, with a compact panel per cluster (size, mean room count, valuation, occupations, home ownership; Tables 3.2–3.4, 3.7) and the wealth-quartile cross-tab drawn as a small chart. It makes clear that clusters cut across wealth and occupation.
5. **The room**: the interactive module (§4.1).
6. **The nine plates**: overview (§4.2), each plate with a commentary of ~150–200 words in measured scholarly prose, with marginal notes citing pages and tables. Working titles:
   - I · 1835: *One room for everything*
   - I · 1880: *Behind the shop*
   - I · 1912: *A front room that is also a bedroom*
   - II · 1835: *The best room*
   - II · 1880: *Towards a salon*
   - II · 1912: *Linoleum and an upright piano*
   - III · 1835: *Mahogany, cherry and a column stove*
   - III · 1880: *The salon en suite*
   - III · 1912: *Gas light and an open fire*
7. **Rooms from the archive**: four to six real rooms rebuilt from single inventories, the strongest storytelling element (see §10): Bluckers (1912); Stuyck's top room with its bed (1880); the Pierions between estaminet and shop on the Orteliuskaai (1880); Lenesse's *voorkamer* against Veders's *salon* (1912); Willaert's *salle à manger, style flamand* (1912); Kets (1835) against Walravens (1912), similar budgets in different worlds.
8. **A rising floor, a persistent ceiling**: a short conclusion (~300 words) restating the thesis argument, with two or three restrained charts (e.g. the C III–C I gap for washstands, fauteuils and pianos across the three years; the Gini of movables vs MCI).
9. **How these rooms were made**: method and caveats (~600 words, plainly written): clustering; Appendix 4; the 50% rule; household-level vs room-level; what is interpretive (architecture, colour, arrangement); notarial recording changes in 1912; why years are never interpolated. Data download (CSV/JSON of the figures used) and the scripts that derive them.
10. **Sources of the eye**: a small gallery of period images that informed the drawings, fully credited (§8).
11. **Colophon and citation**: how to cite the site and the thesis; credits (supervisors, Britt Denis's 1835/1880 samples, archives); licence; contact.

Prose style: British spelling and the thesis's vocabulary (*respectability*, *material cluster*, *receptive space*). No marketing tone, no exclamation marks, no rhetorical questions in headings. All site text is drawn from or paraphrased from the thesis, and every number carries a reference. I will send you the full text for review before launch (Phase 5).

---

## 6. Visual design

No Van Gogh edition reference, as you asked. The look draws on **nineteenth-century scholarly and trade printing**: the catalogue raisonné, the furniture-maker's pattern book, the notarial register. It is translated into a clean modern layout.

**Typography**
- **EB Garamond** (Google Fonts, open licence) for body and display. It has true small caps (`smcp`, `c2sc`) and old-style figures, so small caps are real, not faked.
- Headings in letter-spaced **small caps**. Running text at 19–21 px with generous leading (1.55) and a measure of about 68 characters.
- Old-style numerals in prose, lining tabular numerals in tables.
- Marginal notes (side notes) instead of pop-up footnotes on wide screens; they fold into numbered notes on mobile.
- Roman numerals for clusters (I, II, III) and plates.

**Colour**: restrained, paper and ink.
- Paper `#F5F0E6`, ink `#26221D`, secondary ink `#5E574C`, hairline rules `#D4CBB9`.
- One accent, a deep madder `#7A2E28`, used only for interactive state (active year, selected object, links).
- Washes in the drawings stay muted and low in saturation: mahogany, oak, walnut, rush, velvet, gilt, linen. They are there so material differences read, not to decorate.
- No dark theme by default. A paper page suits this audience and the plates. A high-contrast mode will come from system settings (`prefers-contrast`).

**The drawings**
- **One consistent drawing language**: fine ink line, light hatching for shade, flat translucent washes for material. Think of an engraved plate in a period furniture catalogue, cleaner. It is coherent, looks deliberate rather than "AI-generated", stays sharp at any size, and every object can be animated on its own.
- Built entirely as **hand-authored SVG** (no raster images, no generative imagery). About 50–60 object drawings, several with material variants (e.g. chair: rush / cane / cushioned / velvet; table: plain deal / mahogany round marble-topped / oak extending).
- Perspective kept simple and honest: back-wall objects drawn frontally, floor objects in a slight three-quarter view, side walls foreshortened. This matches how the period painters staged rooms.

**Layout**: wide margins, a centred column for text, full-bleed only for the room. Plates carry a thin double-rule border and small-caps caption, like a bound volume.

**Motion**: slow and quiet (300–600 ms fades). It is fully disabled under `prefers-reduced-motion`.

---

## 7. Technical architecture

**Constraints found on this machine.** No Node.js, Homebrew or `gh`; Python 3.13 is available; git is configured, with a stored GitHub credential. So the site is **static HTML, CSS and vanilla JavaScript (ES modules) with no build step**. That is also the most durable choice: it will still open in ten years, which suits a scholarly site.

```
/
├── index.html                 single page, semantic sections
├── css/
│   ├── base.css               typography, layout, side notes, print
│   └── room.css               stage, slider, panels
├── js/
│   ├── main.js                bootstraps, routing (#/1880/II)
│   ├── room.js                composes a room from data + rules
│   ├── objects.js             SVG object library (symbols + variants)
│   ├── slider.js              accessible 3-detent slider
│   ├── panel.js               object detail + dot plots
│   └── plates.js              3×3 overview, comparison mode
├── data/
│   ├── ownership.json         object × cluster × year (from App. 4 + ch. tables)
│   ├── rooms.json             room type, architecture, slot layout per state
│   ├── objects.json           term, gloss, drawing id, slot, material rules, refs
│   ├── clusters.json          Tables 3.2–3.7 figures
│   └── ownership.csv          downloadable copy
├── assets/
│   ├── sources/               public-domain period images (see §8)
│   └── fonts/                 self-hosted EB Garamond (no Google tracking)
├── scripts/
│   └── extract_appendix4.py   reproducible extraction from the thesis PDF (PDF itself NOT committed)
├── implementation_plan.md
├── README.md                  how the site is built, how to cite
└── LICENSE                    code: MIT; text & drawings: CC BY-NC 4.0 (your choice, §13)
```

**Composition engine.** Each room state (cluster × year) has a template: a stage geometry plus named **slots** (*mantel-centre*, *mantel-flank-L/R*, *back-wall-hang-1…4*, *window-L*, *alcove*, *floor-centre*, *corner-R*, *ceiling-centre*, *side-wall-L*…). Each object definition lists its preferred slots, z-order, quantity layout (pairs on the mantel, a row of chairs, a suite around the table) and material by state. The engine picks visible objects by the threshold rule, assigns slots in priority order, and handles transitions by matching object ids between states.

**Data pipeline.** `scripts/extract_appendix4.py` parses Tables A4.1–A4.3 from the PDF (already working in my scratchpad: 297 / 221 / 103 rows), merges the chapter-text figures (Tables 4.3–4.7, 5.1, 5.2, the gravure/painting/portrait shares), and writes JSON and CSV. A small hand-curated `objects.json` maps standardised terms to drawings, glosses and references. **The thesis PDF stays out of the repository** (`.gitignore`): before the defence only derived figures are public.

**Performance.** Target under 400 KB of transfer before images. Fonts are subset; the SVG library is loaded once. No frameworks, no trackers, no cookies, so no consent banner.

**Accessibility.** WCAG 2.2 AA: keyboard operable throughout; the slider has `role="slider"` with `aria-valuetext="1880"`; each room has a text equivalent (the inventory view); colour is never the only signal; focus is visible; reduced motion is respected; alt text on every image.

**Print stylesheet.** Scholars print. Each plate and its commentary prints cleanly on A4 with references and the permalink.

**Browser testing.** Current Safari, Chrome and Firefox, plus iOS Safari and Android Chrome at phone width (the QR-code case). I will verify in the built-in browser pane at desktop and mobile sizes.

**Hosting.** GitHub Pages from `main` (root). Address: `https://jeroenk98.github.io/antwerp-interiors/` (a custom domain can be added later). Commit and push after every meaningful change, as you asked.

---

## 8. Visual sources: images for inspiration and the gallery

Confirmed on Wikimedia Commons (public domain: artists died more than 70 years ago; the museum photographs are CC0 or public domain):

| Work | Why it matters |
|---|---|
| James Ensor, *Het burgersalon* (1881), KMSKA inv. 2735 | Your cover and Image 5.2: the canonical Antwerp/Ostend bourgeois salon; the model for the 1880 Cluster III stage |
| James Ensor, *Namiddag in Oostende* (1881), KMSKA 1852 | Bourgeois interior: table, tea, curtains, light |
| James Ensor, *De oestereetster* (1882), KMSKA 2073 | Dining-room furnishing, tableware, glass |
| Henri De Braekeleer, *De man in de stoel* (1875–76), KMSKA 1845 | Antwerp interior (Brouwershuis), window light, leather chair, tiled floor |
| Henri De Braekeleer, *Interieur* (c. 1865–70), KMSKA 1776/1777 | Plain Antwerp room: the 1835/1880 Cluster I–II register |
| Henri De Braekeleer, *De eetkamer in de woning van Henri Leys*, KMSKA 1358 | Historicising Antwerp dining room: the "Flemish" style before Willaert |
| Henri De Braekeleer, *Het Loodshuis* (1877), KMSKA 1029 | Your Image 5.3: the inn with domestic space behind (the Pierions plate) |
| Rik Wouters, *De strijkster* (1912), KMSKA 1932 | A modest 1912 interior: domestic work in the living room |
| Rik Wouters, *Huiselijke zorgen* (1913) | Domestic life around 1912 |
| Biedermeier *Zimmerbilder* (Commons series) | Room-portrait conventions of the 1830s–40s for the 1835 plates (German/Austrian, labelled as comparative) |

Not usable without permission, so cited only: Image 5.1 (Willaert-type dining room, private collection De Clercq), Image 5.5 (physician's *zit-eetkamer*, private collection Nuytinck), Image 5.4 (Orteliuskaai, FelixArchief: possibly reusable with credit; I can request it). Alfred Stevens's salon interiors (Brussels/Paris, 1860s) and Georges Lemmen's *Bourgeois Interior* study (1890/91, Art Institute of Chicago) will inform the drawings, but I will not reproduce them unless their licences are clearly open.

Use on the site: a modest **"Sources of the eye"** gallery (8–10 images, each with full museum credit, inventory number and licence), plus thumbnails beside the plate commentaries where a painting closely matches a room. Images are stored in the repository (downloaded once from Commons, resized to about 1600 px and compressed), not hot-linked, so the site keeps working.

---

## 9. Writing: what the rooms will say

Each plate gets a short, carefully hedged commentary built on the thesis's own findings. Two examples of the register I will use:

> **Plate I · Cluster I, 1835: One room for everything.** In fewer than a third of these households did the notary find a room he called a kitchen; in only one in twenty a room called a bedroom. The *kamer* shown here therefore holds the stove that cooked and heated, the bed behind its alcove curtain, the rush-seated chairs and the household's single mirror. Its comforts are real, but they are shared by every activity of the day. A print or two hangs on the wall; a painting would be the exception (17%).

> **Plate IX · Cluster III, 1912: Gas light and an open fire.** More than four in five of these households used gas in some form by 1912, yet four in five also kept an open hearth: functionally redundant, labour-intensive, and for that reason a mark of distinction. Three fauteuils on average, a piano in almost half the homes, landscapes and portraits by named painters, and a carpet that is never linoleum: by 1912 the difference from the room on the previous plate lies less in *what* was owned than in *how much*, *of what*, and *where*.

I will draft all commentary and the method text and send it to you for correction. You know the evidence better than any summary of it.

---

## 10. Probate inventories: yes, the scans would help a great deal

Your offer to share scans is the single most valuable addition, for the **"Rooms from the archive"** section: real rooms, itemised from the source, set beside the composites. In priority order:

| # | Household | Year | Reference (RAB, R02 Notariaat) | Why |
|---|---|---|---|---|
| 1 | **Gérard Bluckers**, teacher, Zurenborgstraat | 1912 | 15545 (E.C. Van der Avoort), no. 12291 | The prologue; a Cluster III front room without property |
| 2 | **Elise Lenesse**, widow of a Red Star Line dock worker | 1912 | 19287 (L.F.G. Lauwers), no. 5580 | Front room as rich as a salon, never called one |
| 3 | **Marie Veders**, rentier | 1912 | 19287 (L.F.G. Lauwers), no. 5551 | Its counterpart: the salon within a full house |
| 4 | **Anna Maria Stuyck** | 1880 | 11775 (J.F. Belloy), no. 5945 | Respectable top room with a bed in it |
| 5 | **Franciscus Pierions & Maria Josephina Marievoet**, Orteliuskaai | 1880 | *reference not given in the thesis* (fn. 494 credits Britt Denis): could you supply it? | Domestic life between an estaminet and a shop; Berrens piano |
| 6 | **Constant François Willaert**, négociant | 1912 | 15097 (R. De Gottal), no. 4961 | *Salle à manger, style flamand*, thirteen paintings |
| 7 | **Anne Marie Kets**, trader | 1835 | 10790 (E.J.S. Pissigard), no. 163 | Pair with #8: same budget, different century |
| 8 | **Jean Baptiste Walravens**, trader | 1912 per the text | 12394 (E.M.F. Deckers), **"1880, no. 38" in fn. 429** | ⚠ The text says 1912, the footnote says 1880. Worth checking before the defence as well |

Useful but lower priority: Martinus de Graef (13615, De Winter, 1912, no. 4751; dock worker with salon *and* dining room); Joannes Kennes (12395, Deckers, 1880, no. 268; bed in the salon); Amandus Bar (1286, Theunissens, 1835, no. 153; *spreekkamer*); Joseph van Rijn (21840, Janssens, 1912, no. 1541; innkeeper, nineteen ornaments).

From the scans I would transcribe only the rooms in question (room heading, items, materials, valuations), show a short excerpt of the scan beside the drawing if you approve publishing it, and draw each room from its actual contents. Any transcription goes to you for checking before it is published.

---

## 11. Phases, commits and schedule

Today is 10 December 2026, 48 days before the defence. Target: **feature-complete by 5 January, launch by 12 January**, which leaves two weeks for your review, the QR code, and fixes.

| Phase | Content | Representative commits |
|---|---|---|
| **0** | This plan, repository, `.gitignore` (PDF excluded) | `Add implementation plan` |
| **1 · Data** | Extraction script; `ownership.json/csv`; `objects.json` mapping ~60 objects; cluster tables; a validation report comparing extracted numbers with the chapter text | `Extract Appendix 4 ownership data`, `Add object catalogue and references` |
| **2 · Design system** | Typography, page grid, side notes, plate frame, colour tokens, print CSS; static text sections with placeholder copy | `Add typographic system and page layout` |
| **3 · Drawings** | SVG object library in the engraved style: furniture, lighting, heating, wall art, textiles, devotional objects, room shells for the nine states | Several commits by object family |
| **4 · Room engine** | Composition, threshold rule, slider, cluster doors, transitions, change ledger, object panel with dot plots, house-plan inset, permalinks, inventory view | `Room composition engine`, `Accessible year slider`, … |
| **5 · Text** | All prose: prologue, cluster panels, nine plate commentaries, conclusion, method. **Sent to you for review** | `Draft plate commentaries` |
| **6 · Archive rooms** | Transcribe and draw the inventories you send | One commit per room |
| **7 · Gallery & polish** | Period images with credits; overview and comparison modes; mobile; accessibility and performance audit; cross-browser check | `Add sources gallery`, `Accessibility pass` |
| **8 · Launch** | Make the repository public (if not already), enable Pages, final checks on the live URL, QR code (SVG and print PDF) for the defence | `Enable GitHub Pages`, `Add QR code for defence materials` |

I will work through the phases without interruption once you sign off, and come back to you at two points only: the text review (Phase 5) and the archive scans (Phase 6, whenever they arrive; the rest does not wait for them).

---

## 12. Risks and how they are handled

| Risk | Mitigation |
|---|---|
| The composite room is read as a real room | A permanent caption on the stage, the "composite reconstruction" heading on the inventory view, and the method section. The archive rooms are visually distinct (an "archival" stamp, with the RAB reference) |
| Household-level data placed in a room overstates the front room | The 50% rule plus Chapter 5's placement evidence; room-level data if you can share the database (§13) |
| The 1912 recording change looks like real loss | Under-recording caveats on the affected objects (candlesticks, prints, kerosene lamps, spring mattresses, silver) |
| Drawings look naive or inconsistent | One drawing language, a fixed perspective grid and a limited palette; I review every object against the period images; you see the first three finished plates before the other six are drawn |
| Publishing figures before the defence | Only aggregate tables already in the thesis; no PDF in the repo; the repository stays **private** until you say otherwise (§13) |
| GitHub Pages needs a public repository on a free account | Make it public at launch (Phase 8) with your OK, or earlier if you prefer |
| Mobile visitors from a QR code | The stage scales; on narrow screens the panel becomes a bottom sheet and the slider stays thumb-reachable |

---

## 13. Decisions for your sign-off

Please answer briefly (a simple "agree" works for any item where my default is fine):

1. **Concept**: nine composite rooms, three clusters × three years, an object shown at ≥50% ownership with a 25/50/75% threshold control, and illustrative architecture. *Default: agree.*
2. **Rendering**: hand-drawn SVG "engraved plate" style in one-point perspective, rather than 3D/WebGL. A 3D walk-around would be heavier, would look cruder with period objects, and would serve this audience less well. *Default: SVG plates.*
3. **Terminology**: "material cluster I/II/III" rather than "wealth cluster". *Default: material cluster.*
4. **Language**: English with Dutch notarial terms. A full Dutch translation is a toggle I can add after launch (about two extra days). *Default: English at launch, Dutch afterwards if time allows.*
5. **Repository visibility**: create `antwerp-interiors` under your account as **private** now and make it public at launch (Pages requires it), or public from the start? *Default: private until launch.*
6. **Database export**: can you share a CSV of the probate database (household id, year, cluster, room label, standardised object, count, material, valuation) and/or the supplementary data file deposited with the UA repository? It would make the rooms empirical rather than composite. *Optional but strongly recommended.*
7. **Scans**: inventories #1–8 in §10, in that order of priority, plus the Pierions reference. May excerpts of the scans be shown on the site, or transcriptions only?
8. **Images**: may I download the ~10 public-domain images listed in §8 from Wikimedia Commons into the repository (each about 0.3–1 MB after resizing)?
9. **Licence**: code MIT; text and drawings CC BY-NC 4.0? Or "all rights reserved", matching the thesis disclaimer?
10. **Credit lines**: may the colophon name your supervisors (Blondé, Van Damme, Saelens) and Britt Denis (1835/1880 samples)? Anything to add?
11. **Data check**: the Walravens footnote (1880 vs 1912) is flagged in §10; useful for your own errata list.

Once you approve (with any changes), I start Phase 1 immediately.
