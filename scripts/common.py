"""Shared loading and room-selection logic for the Antwerp Interiors data build.

Reads the CSV exports of the three probate databases (data/raw/<year>/, produced by
ExportAccess.java and never committed) plus the cluster workbooks, and returns one
tidy object table per sample year:

    year, doc, cluster, room_id, room_orig, room_std, room_kind, floor, orientation,
    room_value, object_orig, object_std, number, material

Room kinds are assigned with one rule set for all three years, so that 1912 (which has
no RoomUni field) is classified in the same way as 1835 and 1880.
"""
from __future__ import annotations

import re
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data" / "raw"
YEARS = ("1835", "1880", "1912")


def _read(year: str, table: str) -> pd.DataFrame:
    return pd.read_csv(RAW / year / f"{table}.csv", low_memory=False)


def norm_term(s) -> str:
    """Normalise a standardised notarial term: lower case, no hyphens, single spaces."""
    if not isinstance(s, str):
        return ""
    s = s.lower().replace("-", " ")
    s = re.sub(r"\s*,\s*", ", ", s)
    s = re.sub(r"\s+", " ", s).strip(" ,")
    return s


# ---------------------------------------------------------------- room kinds
# Order matters: the first matching rule wins.
ROOM_RULES: list[tuple[str, str]] = [
    (r"^(contant|geld|juweel|juwelen|sieraden|goud|zilver|zilverwerk|engels metaal|metaal)", "valuables"),
    (r"(kled|kleding|kledij|linnen|lijnwaad|lijfgoed|beddengoed|huislinnen|habillement)", "linen"),
    (r"(kelder|cave)", "cellar"),
    (r"(zolder|mansarde|grenier|dak)", "attic"),
    (r"(^stal|stal en|paardenstal|schuur|remise|koetshuis|paard)", "stable"),
    (r"(^hof|tuin|koer|plaats, open|open plaats|^allee|binnenplaats|^erf)", "yard"),
    (r"(winkel|werkhuis|atelier|magazijn|smidse|smederij|bakkerij|brouwerij|estaminet|herberg|cafe|gelag|toog|"
     r"comptoir|kantoor|apotheek|winkelwaren|koopwaar|werk,)", "work"),
    (r"(bureau|spreekkamer|bibliothe)", "office"),
    (r"(keuken|kookplaats|cuisine|washuis|kamer, was)", "kitchen"),
    (r"(gang|trap|overloop|portaal|vestibule|inkom|corridor|hal$)", "passage"),
    (r"(meid|dienst|bediende|knecht)", "servants"),
    (r"^salon", "salon"),
    (r"(eetkamer|eetzaal|kamer, eet|salle a manger|zaal, eet)", "dining"),
    (r"(slaap|slaapkamer|kamer, bed)", "bedroom"),
    (r"(kamer, voor|voorkamer|^kamer voor)", "front"),
    (r"(kamer|zaal|plaats|veranda|kabinet|cabinet|chambre|zitkamer|woonkamer|huis, woon|entresol)", "room"),
]


def room_kind(room_std: str, room_orig: str = "") -> str:
    s = norm_term(room_std)
    if not s or s in {"?", "geen kamer", "divers", "[varia]", "varia", "rommel"}:
        return "other"
    for pattern, kind in ROOM_RULES:
        if re.search(pattern, s):
            return kind
    return "other"


DOMESTIC_KINDS = {"salon", "dining", "front", "room", "bedroom"}
# Representative receiving room, in order of preference (Chapter 5): a named salon; otherwise
# the voorkamer; otherwise a dining room; otherwise the most heavily appraised generic room;
# for one-room households whose only living space is recorded as a bedroom, that bedroom.
PREFERENCE = ["salon", "front", "dining", "room", "bedroom"]


# ---------------------------------------------------------------- loading
def load_clusters(year: str) -> pd.DataFrame:
    x = pd.read_excel(ROOT / f"{year}ClusterVariabelen.xlsx")
    x = x.rename(columns={"DocID": "doc"})
    x["doc"] = x["doc"].astype(str).str.replace(r"\.0$", "", regex=True)
    return x


def load_year(year: str) -> pd.DataFrame:
    if year == "1912":
        doc = _read(year, "TblDoc")[["DocID_Nieuw", "Notary", "Reference", "Code", "D/M/Y"]].rename(
            columns={"DocID_Nieuw": "doc"})
        hh = _read(year, "TblHousehold")[["HouseholdID_Nieuw", "DocID_Nieuw", "SurnameD", "FirstNameD", "OccupationD",
                                          "SurnameP", "FirstNameP", "OccupationP"]].rename(
            columns={"HouseholdID_Nieuw": "hh", "DocID_Nieuw": "doc"})
        house = _read(year, "TblHouse")[["HouseID_Nieuw", "HouseholdID_Nieuw", "Street", "Number", "Property", "Rent"]].rename(
            columns={"HouseID_Nieuw": "house", "HouseholdID_Nieuw": "hh", "Number": "house_no"})
        rog = _read(year, "TblRoom_ObjectGroup").rename(columns={"ROGID_Nieuw": "rog", "HouseID_Nieuw": "house"})
        lot = _read(year, "TblLot").rename(columns={"LotID_Nieuw": "lot", "ROGID_Nieuw": "rog"})
        obj = _read(year, "TblObject").rename(columns={"LotID_Nieuw": "lot"})
        obj["material_extra"] = None
    else:
        doc = _read(year, "TblDoc")[["DocID", "Notary", "Code", "D/M/Y"]].rename(columns={"DocID": "doc"})
        doc["Reference"] = None
        hh = _read(year, "TblHousehold").rename(columns={"HouseholdID": "hh", "DocID": "doc"})
        hh = hh[["hh", "doc", "SurnameD", "FirstNameD", "OccupationD", "SurnameP", "FirstNameP", "OccupationP"]]
        house = _read(year, "TblHouse")[["HouseID", "HouseholdID", "Street", "Number", "Property", "Rent"]].rename(
            columns={"HouseID": "house", "HouseholdID": "hh", "Number": "house_no"})
        rog = _read(year, "TblRoom_ObjectGroup").rename(columns={"ROGID": "rog", "HouseID": "house"})
        lot = _read(year, "TblLot").rename(columns={"LotId": "lot", "ROGID": "rog"})
        obj = _read(year, "TblObject").rename(columns={"LotID": "lot"})
        # 1835 keeps many materials in a separate table
        try:
            mat = _read(year, "TblObjectMaterial")
            if len(mat):
                extra = mat.groupby("ObjectID")["MaterialStd"].apply(lambda s: ", ".join(s.dropna().astype(str)))
                obj["material_extra"] = obj["ObjectID"].map(extra)
            else:
                obj["material_extra"] = None
        except FileNotFoundError:
            obj["material_extra"] = None

    for d in (doc, hh, house, rog, lot, obj):
        for c in ("doc", "hh", "house", "rog", "lot"):
            if c in d.columns:
                d[c] = d[c].astype(str).str.replace(r"\.0$", "", regex=True)

    lot_value = lot.groupby("rog")["LotValue"].sum(min_count=1)
    rog["lot_value"] = rog["rog"].map(lot_value)
    rog["room_value"] = rog["Appraisal"].where(rog["Appraisal"].notna() & (rog["Appraisal"] > 0), rog["lot_value"])
    rog["room_kind"] = [room_kind(a, b) for a, b in zip(rog["RoomStd"], rog["RoomOrig"])]

    m = (obj.merge(lot[["lot", "rog"]], on="lot")
         .merge(rog[["rog", "house", "RoomOrig", "RoomStd", "room_kind", "room_value", "OrientationFloor",
                     "OrientationHouse", "RoomSequence"]], on="rog")
         .merge(house, on="house").merge(hh, on="hh").merge(doc, on="doc"))

    cl = load_clusters(year)[["doc", "Cluster"]]
    m = m.merge(cl, on="doc", how="left")
    mat = m["ObjectMaterial"].where(m["ObjectMaterial"].notna(), m["material_extra"])
    out = pd.DataFrame({
        "year": year, "doc": m["doc"], "cluster": m["Cluster"], "room_id": m["rog"],
        "room_orig": m["RoomOrig"], "room_std": m["RoomStd"], "room_kind": m["room_kind"],
        "floor": m["OrientationFloor"], "orientation": m["OrientationHouse"], "room_seq": m["RoomSequence"],
        "room_value": m["room_value"], "object_orig": m["ObjectOrig"], "object_std": m["ObjectStd"].map(norm_term),
        "number": m["Number"], "material": mat,
        "surname": m["SurnameD"], "firstname": m["FirstNameD"], "occupation": m["OccupationD"],
        "surname_p": m["SurnameP"], "firstname_p": m["FirstNameP"], "occupation_p": m["OccupationP"],
        "street": m["Street"], "house_no": m["house_no"], "owned": m["Property"],
        "notary": m["Notary"], "code": m["Code"], "reference": m["Reference"], "date": m["D/M/Y"],
    })
    return out


def representative_rooms(df: pd.DataFrame) -> pd.DataFrame:
    """One representative receiving room per inventory (see PREFERENCE)."""
    rooms = (df[df.room_kind.isin(PREFERENCE)]
             .groupby(["doc", "room_id"], as_index=False)
             .agg(cluster=("cluster", "first"), room_kind=("room_kind", "first"), room_std=("room_std", "first"),
                  room_orig=("room_orig", "first"), room_value=("room_value", "first"),
                  n_objects=("object_std", "size")))
    rooms["pref"] = rooms.room_kind.map({k: i for i, k in enumerate(PREFERENCE)})
    rooms["value_sort"] = rooms.room_value.fillna(-1)
    rooms = rooms.sort_values(["doc", "pref", "value_sort", "n_objects"], ascending=[True, True, False, False])
    return rooms.groupby("doc", as_index=False).first()
