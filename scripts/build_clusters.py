"""Cluster profiles for the site, from the cluster workbooks (git-ignored).

    python3 scripts/build_clusters.py   ->  data/clusters.json
"""
import json
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
out = {}
for y in ("1835", "1880", "1912"):
    x = pd.read_excel(ROOT / f"{y}ClusterVariabelen.xlsx")
    x = x[x.Cluster.notna()]
    prop = [c for c in x.columns if str(c).startswith("Property")][0]
    lux = [c for c in x.columns if str(c).strip() == "Luxury Index"][0]
    dining = "Dining room Presence"
    res = {}
    for c, g in x.groupby("Cluster"):
        p = g[prop]
        known = p[p.isin([0, 1, 2])]
        occ = g["OccupationCategory2"].replace({"Domsetic service": "Domestic Service"}).value_counts(normalize=True)
        occ = occ.drop(labels=[l for l in occ.index if l in ("No Information",)], errors="ignore")
        res[str(int(c))] = {
            "n": int(len(g)),
            "rooms": round(float(g.RoomCount.mean()), 1),
            "movables_median": round(float(g.TotValueMoveables.median())),
            "objects_mean": round(float(g.ObjectCountTotal.mean())),
            "luxury_index": round(float(g[lux].mean()), 2),
            "mci": round(float(g.MCI.mean())),
            "servants": round(100 * float(g["Servants?"].mean())),
            "salon": round(100 * float(g.Salon.mean())),
            "dining": round(100 * float(g[dining].mean())),
            "bedroom": round(100 * float(g.Bedroom.mean())),
            "kitchen": round(100 * float(g.Kitchen.mean())),
            "property": round(100 * float((known > 0).mean())) if len(known) else None,
            "property_known": int(len(known)),
            "occupations": [[k, round(100 * float(v))] for k, v in occ.head(4).items()],
        }
    out[y] = res
(ROOT / "data" / "clusters.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
print(json.dumps(out)[:600])
