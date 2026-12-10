# Antwerp Interiors, 1835 · 1880 · 1912

Nine reconstructed front rooms from 435 Antwerp probate inventories: three material clusters in three benchmark years. A companion to the doctoral thesis *Escaping Inequality? Domesticity in Nineteenth-Century Antwerp (1834–1912)* by Jeroen Kole (University of Antwerp, defended 27 January 2027).

## What is here

| Path | Contents |
|---|---|
| `index.html`, `css/`, `js/` | The site: static HTML, CSS and ES modules, no build step |
| `js/geom.js` | One-point perspective engine for the plates |
| `js/shell.js`, `js/objects.js` | Room architecture and the drawn object library |
| `js/compose.js` | Turns the data for one cluster and year into a furnished room |
| `js/content.js` | Plate commentaries and archive-room texts |
| `data/` | Derived, aggregate figures only (see below) |
| `scripts/` | The Python pipeline that produces `data/` from the probate databases |
| `assets/sources/` | Public-domain paintings (KMSKA, via Wikimedia Commons) |

## Data

`data/objects.json` gives, per year and material cluster, the share of representative rooms holding each object, typical counts and the materials recorded. `data/appendix4.json` holds the household ownership figures of Appendix 4 of the thesis. `data/validation.md` compares the two.

The probate databases and cluster workbooks contain personal data and are **not** in this repository (see `.gitignore`). The scripts expect them under `data/raw/`.

## Running locally

```
python3 -m http.server 8765
```

then open http://localhost:8765/.

## Rebuilding the data

```
python3 scripts/build_rooms.py
python3 scripts/build_rooms.py --objects
python3 scripts/build_rooms.py --archive
python3 scripts/build_clusters.py
```

## Licence

Code: MIT (see `LICENSE`). Text, plate drawings and derived data: © Jeroen Kole, all rights reserved. EB Garamond: SIL Open Font Licence (`assets/fonts/OFL.txt`). Paintings: public domain / CC0, credited on the page.
