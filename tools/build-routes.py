"""Build data/routes.json: each Overground line's stops in order, one list per route.

Source: TfL Open Data, /Line/{id}/Route/Sequence/outbound (orderedLineRoutes),
checked 13 Dec 2026. Names below are written the way they appear in
data/stations.json. Every route on a line starts from the same station, so the
game can work out where the branches split.

Run: python3 tools/build-routes.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

WINDRUSH_TRUNK = ["Highbury & Islington", "Canonbury", "Dalston Junction", "Haggerston", "Hoxton",
                  "Shoreditch High Street", "Whitechapel", "Shadwell", "Wapping", "Rotherhithe",
                  "Canada Water", "Surrey Quays"]
WINDRUSH_SOUTH = ["New Cross Gate", "Brockley", "Honor Oak Park", "Forest Hill", "Sydenham"]
WEAVER_TRUNK = ["Liverpool Street", "Bethnal Green", "Cambridge Heath", "London Fields", "Hackney Downs"]
WEAVER_ENFIELD = ["Rectory Road", "Stoke Newington", "Stamford Hill", "Seven Sisters", "Bruce Grove",
                  "White Hart Lane", "Silver Street", "Edmonton Green"]
MILDMAY_TRUNK = ["Stratford", "Hackney Wick", "Homerton", "Hackney Central", "Dalston Kingsland", "Canonbury",
                 "Highbury & Islington", "Caledonian Road & Barnsbury", "Camden Road", "Kentish Town West",
                 "Gospel Oak", "Hampstead Heath", "Finchley Road & Frognal", "West Hampstead", "Brondesbury",
                 "Brondesbury Park", "Kensal Rise", "Willesden Junction"]

ROUTES = {
    "liberty": [["Romford", "Emerson Park", "Upminster"]],
    "lioness": [["Euston", "South Hampstead", "Kilburn High Road", "Queen's Park", "Kensal Green",
                 "Willesden Junction", "Harlesden", "Stonebridge Park", "Wembley Central", "North Wembley",
                 "South Kenton", "Kenton", "Harrow & Wealdstone", "Headstone Lane", "Hatch End",
                 "Carpenders Park", "Bushey", "Watford High Street", "Watford Junction"]],
    "mildmay": [
        MILDMAY_TRUNK + ["Acton Central", "South Acton", "Gunnersbury", "Kew Gardens", "Richmond"],
        MILDMAY_TRUNK + ["Shepherd's Bush", "Kensington (Olympia)", "West Brompton", "Imperial Wharf",
                         "Clapham Junction"],
    ],
    "suffragette": [["Gospel Oak", "Upper Holloway", "Crouch Hill", "Harringay Green Lanes", "South Tottenham",
                     "Blackhorse Road", "Walthamstow Queen's Road", "Leyton Midland Road",
                     "Leytonstone High Road", "Wanstead Park", "Woodgrange Park", "Barking",
                     "Barking Riverside"]],
    "weaver": [
        WEAVER_TRUNK + ["Clapton", "St James Street", "Walthamstow Central", "Wood Street", "Highams Park",
                        "Chingford"],
        WEAVER_TRUNK + WEAVER_ENFIELD + ["Bush Hill Park", "Enfield Town"],
        WEAVER_TRUNK + WEAVER_ENFIELD + ["Southbury", "Turkey Street", "Theobalds Grove", "Cheshunt"],
    ],
    "windrush": [
        WINDRUSH_TRUNK + ["New Cross"],
        WINDRUSH_TRUNK + WINDRUSH_SOUTH + ["Crystal Palace"],
        WINDRUSH_TRUNK + WINDRUSH_SOUTH + ["Penge West", "Anerley", "Norwood Junction", "West Croydon"],
        WINDRUSH_TRUNK + ["Queens Road Peckham", "Peckham Rye", "Denmark Hill", "Clapham High Street",
                          "Wandsworth Road", "Clapham Junction"],
    ],
}


def main():
    stations = json.loads((ROOT / "data/stations.json").read_text())["stations"]
    out = {}
    for line, routes in ROUTES.items():
        on_line = {s["name"]: s["id"] for s in stations if line in s["lines"]}
        id_routes = []
        for r in routes:
            missing = [n for n in r if n not in on_line]
            assert not missing, f"{line}: not on this line in stations.json: {missing}"
            id_routes.append([on_line[n] for n in r])
        assert len({r[0] for r in id_routes}) == 1, f"{line}: routes must share a first stop"
        used = {i for r in id_routes for i in r}
        unused = sorted(n for n, i in on_line.items() if i not in used)
        assert not unused, f"{line}: in stations.json but on no route: {unused}"
        out[line] = id_routes
        print(f"{line}: {len(used)} stops, {len(routes)} route(s)")
    doc = {
        "version": 1,
        "source": "TfL Open Data, Line Route Sequence (outbound), checked 13 Dec 2026",
        "routes": out,
    }
    (ROOT / "data/routes.json").write_text(json.dumps(doc, indent=1, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
