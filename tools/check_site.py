"""Validate a units.json dataset and that local asset references exist.
Usage: python3 tools/check_site.py [path/to/units.json]"""
import json, pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
data = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else root / 'data' / 'units.json'
units = json.loads(data.read_text(encoding='utf-8'))
assert isinstance(units, list) and units, 'dataset must be a non-empty list'
codes = set()
for u in units:
    for key in ('code', 'area', 'size', 'walls', 'footprint', 'rooms'):
        assert key in u, f"{u.get('code')}: missing {key}"
    assert u['code'] not in codes, f"duplicate code {u['code']}"
    codes.add(u['code'])
    for r in u['rooms']:
        assert len(r['poly']) >= 3, f"{u['code']}/{r['name']}: room polygon needs 3+ points"
html = (root / 'index.html').read_text(encoding='utf-8')
for ref in re.findall(r'(?:href|src)="(\./|)((?:css|vendor|src)/[^"#?]+|[a-z]+\.js)"', html):
    assert (root / ref[1]).exists(), f'missing {ref[1]}'
print(f'ok: {len(units)} units in {data}')
