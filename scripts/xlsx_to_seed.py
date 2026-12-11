"""Convert data/cbhs-dummy-data.xlsx into src/data/seed.json (offline fallback data)."""
import json, sys, datetime as dt
from openpyxl import load_workbook
src, out = sys.argv[1], sys.argv[2]
wb = load_workbook(src, data_only=True)
db = {}
for ws in wb:
    if ws.title in ("README", "lookups"):
        continue
    rows = list(ws.iter_rows(values_only=True))
    head = rows[0]
    recs = []
    for r in rows[1:]:
        if all(v is None for v in r):
            continue
        rec = {}
        for k, v in zip(head, r):
            if isinstance(v, dt.datetime):
                v = v.strftime("%Y-%m-%d") if (v.hour, v.minute) == (0, 0) else v.strftime("%Y-%m-%dT%H:%M")
            elif isinstance(v, dt.date):
                v = v.isoformat()
            rec[k] = v
        recs.append(rec)
    db[ws.title] = recs
json.dump(db, open(out, "w"), indent=1)
print({k: len(v) for k, v in db.items()})
