"""Build the room-level data for the site from the probate databases.

    python3 scripts/build_rooms.py

Writes (all aggregates; no personal data except the case rooms already discussed in the thesis):
    data/rooms.json           object shares, counts and materials in representative rooms, per year x cluster
    data/room_types.json      which kind of room served as the representative room, per year x cluster
    data/archive_rooms.json   case rooms transcribed from the inventories (see ARCHIVE below)
    data/validation.md        database-derived household ownership vs Appendix 4, object by object
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import pandas as pd

sys.path.insert(0, str(Path(__file__).parent))
from common import ROOT, YEARS, load_year, norm_term, representative_rooms  # noqa: E402

OUT = ROOT / "data"
CODES_UNKNOWN = {666, 999}  # database codes for "several / unspecified number"


def clean_number(n):
    try:
        n = float(n)
    except (TypeError, ValueError):
        return None
    if n != n or n in CODES_UNKNOWN or n <= 0:  # NaN, coded or empty
        return None
    return n


def main_material(series: pd.Series) -> str | None:
    s = series.dropna().astype(str).map(norm_term)
    s = s[s != ""]
    if s.empty:
        return None
    vc = s.value_counts()
    return vc.index[0] if vc.iloc[0] >= 2 or len(vc) == 1 else vc.index[0]


def build_year(year: str):
    df = load_year(year)
    rep = representative_rooms(df)
    rep = rep[rep.cluster.notna()]
    objs = df[df.room_id.isin(rep.room_id)].copy()
    objs["n"] = objs.number.map(clean_number)
    n_rooms = rep.groupby("cluster").size()

    rows = []
    for (term, cl), g in objs.groupby(["object_std", "cluster"]):
        if not term:
            continue
        rooms_with = g.room_id.nunique()
        per_room = g.groupby("room_id").n.apply(lambda s: s.fillna(1).sum())
        mats = g.material.dropna().astype(str).map(norm_term)
        mats = mats[mats != ""]
        rows.append({
            "term": term, "cluster": int(cl), "rooms": int(rooms_with), "of": int(n_rooms[cl]),
            "share": round(100 * rooms_with / n_rooms[cl], 1),
            "median_count": float(per_room.median()),
            "materials": {k: int(v) for k, v in mats.value_counts().head(4).items()},
            "examples": list(dict.fromkeys(g.object_orig.dropna().astype(str).str.strip().str[:60]))[:4],
        })
    shares = pd.DataFrame(rows)

    kinds = rep.groupby("cluster").room_kind.value_counts().unstack(fill_value=0)
    floors = rep.merge(df.drop_duplicates("room_id")[["room_id", "floor", "orientation"]], on="room_id", how="left")
    room_types = {
        str(int(cl)): {
            "n": int(n_rooms[cl]),
            "kinds": {k: int(v) for k, v in kinds.loc[cl].items() if v},
            "floor": {str(k): int(v) for k, v in floors[floors.cluster == cl].floor.value_counts().head(5).items()},
            "orientation": {str(k): int(v) for k, v in floors[floors.cluster == cl].orientation.value_counts().head(5).items()},
            "median_value": None if rep[rep.cluster == cl].room_value.dropna().empty
            else float(rep[rep.cluster == cl].room_value.median()),
            "median_objects": float(rep[rep.cluster == cl].n_objects.median()),
        }
        for cl in n_rooms.index
    }
    return df, shares, room_types


def household_shares(df: pd.DataFrame) -> pd.DataFrame:
    d = df[df.cluster.notna()]
    n = d.groupby("cluster").doc.nunique()
    own = d.groupby(["object_std", "cluster"]).doc.nunique().unstack(fill_value=0)
    return (own / n * 100).round(1)


def validation(year: str, df: pd.DataFrame, a4: list[dict]) -> list[str]:
    pct = household_shares(df)
    lines = [f"\n## {year}\n", "| Object (Appendix 4) | A4: I / II / III | Database: I / II / III | Max. diff. |", "|---|---|---|---|"]
    close = 0
    for row in a4:
        k = norm_term(row["obj"])
        exp = [row["c1"], row["c2"], row["c3"]]
        if k in pct.index:
            got = [float(pct.loc[k].get(c, 0)) for c in (1.0, 2.0, 3.0)]
            diff = max(abs(a - b) for a, b in zip(got, exp))
            close += diff <= 1.5
            got_s = " / ".join(f"{v:g}" for v in got)
        else:
            diff, got_s = None, "—"
        lines.append(f"| {row['obj']} | {' / '.join(f'{v:g}' for v in exp)} | {got_s} | "
                     f"{'' if diff is None else f'{diff:.1f}'} |")
    lines.insert(1, f"{close} of {len(a4)} Appendix 4 objects reproduced within 1.5 percentage points.\n")
    return lines


def main():
    a4 = json.loads((OUT / "appendix4.json").read_text()) if (OUT / "appendix4.json").exists() else {}
    rooms, types, report = {}, {}, ["# Validation: database vs Appendix 4\n",
                                     "Household-level ownership recomputed from the probate databases, compared with "
                                     "Tables A4.1–A4.3. Differences reflect term merging in the analysis dataset; the "
                                     "site always displays the Appendix 4 figures.\n"]
    for y in YEARS:
        df, shares, rt = build_year(y)
        rooms[y] = shares.sort_values(["cluster", "share"], ascending=[True, False]).to_dict("records")
        types[y] = rt
        if y in a4:
            report += validation(y, df, a4[y])
        print(y, "representative rooms:", {k: v["n"] for k, v in rt.items()})
    (OUT / "rooms.json").write_text(json.dumps(rooms, ensure_ascii=False, indent=0))
    (OUT / "room_types.json").write_text(json.dumps(types, ensure_ascii=False, indent=1))
    (OUT / "validation.md").write_text("\n".join(report) + "\n")


if __name__ == "__main__" and len(sys.argv) == 1:
    main()


# ====================================================================== concepts (drawable objects)
import re  # noqa: E402

from concepts import CONCEPTS  # noqa: E402

_COMPILED = [(c["id"], [re.compile(p) for p in c["patterns"]]) for c in CONCEPTS]


def concepts_for(term: str) -> list[str]:
    return [cid for cid, pats in _COMPILED if any(p.search(term) for p in pats)]


def concept_table(year: str):
    """Room-level presence of every concept in the representative rooms of one year."""
    df = load_year(year)
    rep = representative_rooms(df)
    rep = rep[rep.cluster.notna()]
    objs = df[df.room_id.isin(rep.room_id)].copy()
    objs["n"] = objs.number.map(clean_number)
    objs["concepts"] = objs.object_std.map(concepts_for)
    unmatched = objs[objs.concepts.str.len() == 0].groupby("object_std").room_id.nunique().sort_values(ascending=False)
    ex = objs.explode("concepts").dropna(subset=["concepts"])
    n_rooms = rep.groupby("cluster").size()
    out = {}
    for (cid, cl), g in ex.groupby(["concepts", "cluster"]):
        per_room = g.groupby("room_id").n.apply(lambda s: s.fillna(1).sum())
        mats = g.material.dropna().astype(str).map(norm_term)
        mats = mats[(mats != "") & (mats != "?")]
        out.setdefault(cid, {})[str(int(cl))] = {
            "share": round(100 * g.room_id.nunique() / n_rooms[cl], 1),
            "rooms": int(g.room_id.nunique()),
            "count": float(per_room.median()),
            "materials": {k: int(v) for k, v in mats.value_counts().head(5).items()},
            "orig": [w for w, _ in g.object_orig.dropna().astype(str).str.strip().str.lower()
                     .str.replace(r"\s+", " ", regex=True).value_counts().head(6).items()],
        }
    return out, {str(int(k)): int(v) for k, v in n_rooms.items()}, unmatched


def a4_lookup():
    a4 = json.loads((OUT / "appendix4.json").read_text())
    idx = {y: {norm_term(r["obj"]): r for r in rows} for y, rows in a4.items()}
    res = {}
    for c in CONCEPTS:
        for y, terms in c["a4"].items():
            for t in terms:
                r = idx[y].get(norm_term(t))
                if r is None:
                    print(f"  ! Appendix 4 term not found: {y} {t!r} ({c['id']})")
                    continue
                res.setdefault(c["id"], {}).setdefault(y, []).append({
                    "term": r["obj"], "pct": [r["c1"], r["c2"], r["c3"]],
                    "mean": [r.get("c1m"), r.get("c2m"), r.get("c3m")], "sig": r.get("sig")})
    return res


def build_objects():
    a4 = a4_lookup()
    rooms, sizes, report = {}, {}, ["# Notarial terms in representative rooms not assigned to a drawn object\n",
                                     "Room counts; reviewed by hand. Clothing, linen and small kitchen goods are "
                                     "deliberately left out of the drawings.\n"]
    for y in YEARS:
        t, n, unmatched = concept_table(y)
        rooms[y], sizes[y] = t, n
        report.append(f"\n## {y}\n")
        report.append(", ".join(f"{k} ({v})" for k, v in unmatched.head(120).items()))
    objects = [{k: c[k] for k in ("id", "en", "nl", "group", "note")} | {"a4": a4.get(c["id"], {})} for c in CONCEPTS]
    (OUT / "objects.json").write_text(json.dumps({"rooms_n": sizes, "objects": objects, "presence": rooms},
                                                 ensure_ascii=False, separators=(",", ":")))
    (OUT / "unmatched_terms.md").write_text("\n".join(report) + "\n")
    return rooms, sizes


if __name__ == "__main__" and "--objects" in sys.argv:
    build_objects()


# ====================================================================== archive rooms
# Households discussed in the thesis; one or two rooms drawn from each, in the notary's words.
ARCHIVE = [
    {"key": "bluckers", "year": "1912", "doc": "61_Jeroen", "rooms": ["dans la chambre de devant", "chambre a cote"]},
    {"key": "lenesse", "year": "1912", "doc": "9_Blijke", "rooms": ["In de voorkamer beneden"]},
    {"key": "veders", "year": "1912", "doc": "7_Blijke", "rooms": ["res de chaussée salon", "salle à manger"]},
    {"key": "willaert", "year": "1912", "doc": "18_Jeroen", "rooms": ["salle a manger, style flamand", "salon du rez de chaussée"]},
    {"key": "stuyck", "year": "1880", "doc": "36", "rooms": ["voorkamer op het eerste verdiep"]},
    {"key": "pierions", "year": "1880", "doc": "119", "rooms": ["in de estaminetzaal", "achterkamer tegen de estaminet"]},
    {"key": "kets", "year": "1835", "doc": "45", "rooms": ["Dans une chambre au premier donnant sur la rue",
                                                         "Dans une chambre au rez de chaussée donnant sur la cour"]},
]


def build_archive():
    out = []
    cache = {}
    for case in ARCHIVE:
        y = case["year"]
        if y not in cache:
            cache[y] = load_year(y)
        g = cache[y][cache[y].doc == case["doc"]]
        r0 = g.iloc[0]
        house = (g.groupby("room_id", sort=False)
                 .agg(orig=("room_orig", "first"), kind=("room_kind", "first"), value=("room_value", "first"),
                      n=("object_std", "size")).reset_index(drop=True))
        rooms = []
        for prefix in case["rooms"]:
            rg = g[g.room_orig.astype(str).str.startswith(prefix)]
            if rg.empty:
                print("  ! room not found", case["key"], prefix)
                continue
            rr = rg.iloc[0]
            items = []
            for o in rg.itertuples():
                std = o.object_std
                cs = concepts_for(std)
                orig_l = str(o.object_orig).lower()
                if re.search(r"\bglace\b", orig_l) and "mirror" not in cs:
                    cs = ["mirror"]  # 'glace de cheminée' was standardised as a screen in two inventories
                items.append({"orig": str(o.object_orig).strip() if isinstance(o.object_orig, str) else "",
                              "std": std, "n": clean_number(o.number),
                              "material": norm_term(o.material) or None, "concepts": cs})
            rooms.append({"orig": rr.room_orig, "kind": rr.room_kind,
                          "value": None if pd.isna(rr.room_value) else float(rr.room_value), "items": items})
        out.append({
            "key": case["key"], "year": y, "cluster": int(r0.cluster),
            "deceased": f"{r0.firstname} {r0.surname}", "occupation": r0.occupation if isinstance(r0.occupation, str) else None,
            "partner": None if not isinstance(r0.surname_p, str) else f"{r0.firstname_p} {r0.surname_p}",
            "partner_occupation": r0.occupation_p if isinstance(r0.occupation_p, str) else None,
            "street": r0.street, "notary": r0.notary, "code": r0.code,
            "reference": r0.reference if isinstance(r0.reference, str) else None, "date": str(r0.date)[:10],
            "house": [{"orig": h.orig, "kind": h.kind, "value": None if pd.isna(h.value) else float(h.value)}
                      for h in house.itertuples()],
            "rooms": rooms,
        })
    (OUT / "archive_rooms.json").write_text(json.dumps(out, ensure_ascii=False, indent=1, default=lambda v: v.item() if hasattr(v, "item") else str(v)))
    return out


if __name__ == "__main__" and "--archive" in sys.argv:
    for a in build_archive():
        print(f"\n#### {a['key']} {a['year']} C{a['cluster']} {a['deceased']} | {a['street']} | {a['notary']} {a['code']}")
        for r in a["rooms"]:
            print(f"  [{r['orig']}] {r['value']}")
            print("   " + "; ".join(f"{i['orig']}" + (f" <{','.join(i['concepts'])}>" if i['concepts'] else " <->") for i in r["items"]))
