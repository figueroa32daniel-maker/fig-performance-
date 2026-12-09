"""Check canonical pricing and entity data without client-side rendering.
Run from repository root: python _build/check_business_facts.py
Update business-facts.json and matching visible copy whenever offers change.
"""
import json, re
from pathlib import Path
root = Path(__file__).resolve().parents[1]
facts = json.loads((root / "_build/business-facts.json").read_text())
def schemas(path):
    return [json.loads(m) for m in re.findall(r'<script type="application/ld\+json">([\s\S]*?)</script>', (root/path).read_text())]
home = next(n for g in schemas("index.html") for n in g.get("@graph", []) if n.get("@id")==facts["businessId"])
pricing = next(n for n in schemas("pricing.html") if n.get("@type")=="OfferCatalog")
for catalog in (home["hasOfferCatalog"], pricing):
    offers = catalog["itemListElement"]
    assert offers[0]["price"] == 0
    assert offers[1]["priceSpecification"]["minPrice"] == facts["privatePriceMin"]
    assert offers[1]["priceSpecification"]["maxPrice"] == facts["privatePriceMax"]
    assert [o["priceSpecification"]["price"] for o in offers[2:6]] == facts["semiPrivatePrices"]
assert home["telephone"] == facts["phone"]
assert home["legalName"] == facts["legalName"]
assert home["openingHoursSpecification"][0]["closes"] == "20:30"
print("Core schema business facts consistent.")
