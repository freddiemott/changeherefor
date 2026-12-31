"""Build data/routes.json: every line's stops in order, for Line Practice.

Each line is a main run plus branches. A station appears once per line. "from" is where a branch
leaves the rest of the line; "to" is where it joins again (loops and links).
Every stop is checked against data/stations.json: right line, none missing, none twice.
Overground order: TfL Open Data (Line Route Sequence), checked 13 Dec 2026.

Run: python3 tools/build-routes.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
def L(s): return [x.strip() for x in s.split(";")]

LINES = {
 "bakerloo": [("Harrow & Wealdstone; Kenton; South Kenton; North Wembley; Wembley Central; Stonebridge Park; Harlesden; Willesden Junction; Kensal Green; Queen's Park; Kilburn Park; Maida Vale; Warwick Avenue; Paddington; Edgware Road; Marylebone; Baker Street; Regent's Park; Oxford Circus; Piccadilly Circus; Charing Cross; Embankment; Waterloo; Lambeth North; Elephant & Castle",)],
 "central": [("Epping; Theydon Bois; Debden; Loughton; Buckhurst Hill; Woodford; South Woodford; Snaresbrook; Leytonstone; Leyton; Stratford; Mile End; Bethnal Green; Liverpool Street; Bank; St Paul's; Chancery Lane; Holborn; Tottenham Court Road; Oxford Circus; Bond Street; Marble Arch; Lancaster Gate; Queensway; Notting Hill Gate; Holland Park; Shepherd's Bush; White City; East Acton; North Acton; Hanger Lane; Perivale; Greenford; Northolt; South Ruislip; Ruislip Gardens; West Ruislip",),
   ("Roding Valley; Chigwell; Grange Hill; Hainault; Fairlop; Barkingside; Newbury Park; Gants Hill; Redbridge; Wanstead", "Woodford", "Leytonstone"),
   ("West Acton; Ealing Broadway", "North Acton")],
 "circle": [("Hammersmith; Goldhawk Road; Shepherd's Bush Market; Wood Lane; Latimer Road; Ladbroke Grove; Westbourne Park; Royal Oak; Paddington; Edgware Road; Baker Street; Great Portland Street; Euston Square; King's Cross St Pancras; Farringdon; Barbican; Moorgate; Liverpool Street; Aldgate; Tower Hill; Monument; Cannon Street; Mansion House; Blackfriars; Temple; Embankment; Westminster; St James's Park; Victoria; Sloane Square; South Kensington; Gloucester Road; High Street Kensington; Notting Hill Gate; Bayswater", None, "Paddington")],
 "district": [("Upminster; Upminster Bridge; Hornchurch; Elm Park; Dagenham East; Dagenham Heathway; Becontree; Upney; Barking; East Ham; Upton Park; Plaistow; West Ham; Bromley-by-Bow; Bow Road; Mile End; Stepney Green; Whitechapel; Aldgate East; Tower Hill; Monument; Cannon Street; Mansion House; Blackfriars; Temple; Embankment; Westminster; St James's Park; Victoria; Sloane Square; South Kensington; Gloucester Road; Earl's Court; West Kensington; Barons Court; Hammersmith; Ravenscourt Park; Stamford Brook; Turnham Green; Chiswick Park; Acton Town; Ealing Common; Ealing Broadway",),
   ("Gunnersbury; Kew Gardens; Richmond", "Turnham Green"),
   ("West Brompton; Fulham Broadway; Parsons Green; Putney Bridge; East Putney; Southfields; Wimbledon Park; Wimbledon", "Earl's Court"),
   ("High Street Kensington; Notting Hill Gate; Bayswater; Paddington; Edgware Road", "Earl's Court"),
   ("Kensington (Olympia)", "Earl's Court")],
 "hammersmith-city": [("Hammersmith; Goldhawk Road; Shepherd's Bush Market; Wood Lane; Latimer Road; Ladbroke Grove; Westbourne Park; Royal Oak; Paddington; Edgware Road; Baker Street; Great Portland Street; Euston Square; King's Cross St Pancras; Farringdon; Barbican; Moorgate; Liverpool Street; Aldgate East; Whitechapel; Stepney Green; Mile End; Bow Road; Bromley-by-Bow; West Ham; Plaistow; Upton Park; East Ham; Barking",)],
 "jubilee": [("Stanmore; Canons Park; Queensbury; Kingsbury; Wembley Park; Neasden; Dollis Hill; Willesden Green; Kilburn; West Hampstead; Finchley Road; Swiss Cottage; St John's Wood; Baker Street; Bond Street; Green Park; Westminster; Waterloo; Southwark; London Bridge; Bermondsey; Canada Water; Canary Wharf; North Greenwich; Canning Town; West Ham; Stratford",)],
 "metropolitan": [("Aldgate; Liverpool Street; Moorgate; Barbican; Farringdon; King's Cross St Pancras; Euston Square; Great Portland Street; Baker Street; Finchley Road; Wembley Park; Preston Road; Northwick Park; Harrow-on-the-Hill; North Harrow; Pinner; Northwood Hills; Northwood; Moor Park; Rickmansworth; Chorleywood; Chalfont & Latimer; Amersham",),
   ("West Harrow; Rayners Lane; Eastcote; Ruislip Manor; Ruislip; Ickenham; Hillingdon; Uxbridge", "Harrow-on-the-Hill"),
   ("Croxley; Watford", "Moor Park"), ("Chesham", "Chalfont & Latimer")],
 "northern": [("High Barnet; Totteridge & Whetstone; Woodside Park; West Finchley; Finchley Central; East Finchley; Highgate; Archway; Tufnell Park; Kentish Town; Camden Town; Euston; King's Cross St Pancras; Angel; Old Street; Moorgate; Bank; London Bridge; Borough; Elephant & Castle; Kennington; Oval; Stockwell; Clapham North; Clapham Common; Clapham South; Balham; Tooting Bec; Tooting Broadway; Colliers Wood; South Wimbledon; Morden",),
   ("Mill Hill East", "Finchley Central"),
   ("Chalk Farm; Belsize Park; Hampstead; Golders Green; Brent Cross; Hendon Central; Colindale; Burnt Oak; Edgware", "Camden Town"),
   ("Mornington Crescent", "Camden Town", "Euston"),
   ("Warren Street; Goodge Street; Tottenham Court Road; Leicester Square; Charing Cross; Embankment; Waterloo", "Euston", "Kennington"),
   ("Nine Elms; Battersea Power Station", "Kennington")],
 "piccadilly": [("Cockfosters; Oakwood; Southgate; Arnos Grove; Bounds Green; Wood Green; Turnpike Lane; Manor House; Finsbury Park; Arsenal; Holloway Road; Caledonian Road; King's Cross St Pancras; Russell Square; Holborn; Covent Garden; Leicester Square; Piccadilly Circus; Green Park; Hyde Park Corner; Knightsbridge; South Kensington; Gloucester Road; Earl's Court; Barons Court; Hammersmith; Turnham Green; Acton Town; South Ealing; Northfields; Boston Manor; Osterley; Hounslow East; Hounslow Central; Hounslow West; Hatton Cross; Heathrow Terminals 2 & 3; Heathrow Terminal 5",),
   ("Ealing Common; North Ealing; Park Royal; Alperton; Sudbury Town; Sudbury Hill; South Harrow; Rayners Lane; Eastcote; Ruislip Manor; Ruislip; Ickenham; Hillingdon; Uxbridge", "Acton Town"),
   ("Heathrow Terminal 4", "Hatton Cross", "Heathrow Terminals 2 & 3")],
 "victoria": [("Walthamstow Central; Blackhorse Road; Tottenham Hale; Seven Sisters; Finsbury Park; Highbury & Islington; King's Cross St Pancras; Euston; Warren Street; Oxford Circus; Green Park; Victoria; Pimlico; Vauxhall; Stockwell; Brixton",)],
 "waterloo-city": [("Bank; Waterloo",)],
 "elizabeth": [("Shenfield; Brentwood; Harold Wood; Gidea Park; Romford; Chadwell Heath; Goodmayes; Seven Kings; Ilford; Manor Park; Forest Gate; Maryland; Stratford; Whitechapel; Liverpool Street; Farringdon; Tottenham Court Road; Bond Street; Paddington; Acton Main Line; Ealing Broadway; West Ealing; Hanwell; Southall; Hayes & Harlington; West Drayton; Iver; Langley; Slough; Burnham; Taplow; Maidenhead; Twyford; Reading",),
   ("Canary Wharf; Custom House; Woolwich; Abbey Wood", "Whitechapel"),
   ("Heathrow Terminals 2 & 3; Heathrow Terminal 4", "Hayes & Harlington"), ("Heathrow Terminal 5", "Heathrow Terminals 2 & 3")],
 "dlr": [("Stratford International; Stratford; Stratford High Street; Abbey Road; West Ham; Star Lane; Canning Town; West Silvertown; Pontoon Dock; London City Airport; King George V; Woolwich Arsenal",),
   ("Pudding Mill Lane; Bow Church; Devons Road; Langdon Park; All Saints; Poplar; West India Quay; Canary Wharf; Heron Quays; South Quay; Crossharbour; Mudchute; Island Gardens; Cutty Sark for Maritime Greenwich; Greenwich; Deptford Bridge; Elverson Road; Lewisham", "Stratford"),
   ("Blackwall; East India", "Poplar", "Canning Town"),
   ("Bank; Shadwell; Limehouse; Westferry", None, "Poplar"), ("Tower Gateway", None, "Shadwell"),
   ("Royal Victoria; Custom House; Prince Regent; Royal Albert; Beckton Park; Cyprus; Gallions Reach; Beckton", "Canning Town")],
 "liberty": [("Romford; Emerson Park; Upminster",)],
 "lioness": [("Euston; South Hampstead; Kilburn High Road; Queen's Park; Kensal Green; Willesden Junction; Harlesden; Stonebridge Park; Wembley Central; North Wembley; South Kenton; Kenton; Harrow & Wealdstone; Headstone Lane; Hatch End; Carpenders Park; Bushey; Watford High Street; Watford Junction",)],
 "mildmay": [("Stratford; Hackney Wick; Homerton; Hackney Central; Dalston Kingsland; Canonbury; Highbury & Islington; Caledonian Road & Barnsbury; Camden Road; Kentish Town West; Gospel Oak; Hampstead Heath; Finchley Road & Frognal; West Hampstead; Brondesbury; Brondesbury Park; Kensal Rise; Willesden Junction; Acton Central; South Acton; Gunnersbury; Kew Gardens; Richmond",),
   ("Shepherd's Bush; Kensington (Olympia); West Brompton; Imperial Wharf; Clapham Junction", "Willesden Junction")],
 "suffragette": [("Gospel Oak; Upper Holloway; Crouch Hill; Harringay Green Lanes; South Tottenham; Blackhorse Road; Walthamstow Queen's Road; Leyton Midland Road; Leytonstone High Road; Wanstead Park; Woodgrange Park; Barking; Barking Riverside",)],
 "weaver": [("Liverpool Street; Bethnal Green; Cambridge Heath; London Fields; Hackney Downs; Rectory Road; Stoke Newington; Stamford Hill; Seven Sisters; Bruce Grove; White Hart Lane; Silver Street; Edmonton Green; Southbury; Turkey Street; Theobalds Grove; Cheshunt",),
   ("Bush Hill Park; Enfield Town", "Edmonton Green"),
   ("Clapton; St James Street; Walthamstow Central; Wood Street; Highams Park; Chingford", "Hackney Downs")],
 "windrush": [("Highbury & Islington; Canonbury; Dalston Junction; Haggerston; Hoxton; Shoreditch High Street; Whitechapel; Shadwell; Wapping; Rotherhithe; Canada Water; Surrey Quays; New Cross Gate; Brockley; Honor Oak Park; Forest Hill; Sydenham; Penge West; Anerley; Norwood Junction; West Croydon",),
   ("New Cross", "Surrey Quays"), ("Crystal Palace", "Sydenham"),
   ("Queens Road Peckham; Peckham Rye; Denmark Hill; Clapham High Street; Wandsworth Road; Clapham Junction", "Surrey Quays")],
}

def main():
    stations = json.loads((ROOT / "data/stations.json").read_text())["stations"]
    out = {}
    for line, secs in LINES.items():
        ids = {s["name"]: s["id"] for s in stations if line in s["lines"]}
        used, res = [], []
        for sec in secs:
            stops, frm, to = L(sec[0]), *(list(sec[1:]) + [None, None])[:2]
            for n in stops + [x for x in (frm, to) if x]: assert n in ids, f"{line}: not on this line: {n}"
            used += stops
            res.append({"stops": [ids[n] for n in stops], **({"from": ids[frm]} if frm else {}), **({"to": ids[to]} if to else {})})
        assert len(used) == len(set(used)), f"{line}: twice: {[n for n in used if used.count(n) > 1]}"
        assert set(used) == set(ids), f"{line}: missing: {set(ids) - set(used)}"
        out[line] = res
        print(f"{line}: {len(used)} stops, {len(secs)} section(s)")
    (ROOT / "data/routes.json").write_text(json.dumps({"version": 2, "lines": out}, indent=1, ensure_ascii=False) + "\n")

if __name__ == "__main__":
    main()
