"""Lit le calendrier iCal (stdin) et n'en garde que les dates occupées : ni lien, ni téléphone, ni nom."""
import sys, re, json, datetime as dt
txt = re.sub(r'\r?\n[ \t]', '', sys.stdin.read())
if 'BEGIN:VCALENDAR' not in txt or 'END:VCALENDAR' not in txt:
    sys.exit('Calendrier illisible : rien n\'est modifié.')
day = lambda s: dt.datetime.strptime(s, '%Y%m%d').date()
today = dt.datetime.now(dt.timezone.utc).date()
limit = today + dt.timedelta(days=365)
per = []
for ev in re.findall(r'BEGIN:VEVENT(.*?)END:VEVENT', txt, re.S):
    a, b = (re.search(k + r'[^:\n]*:(\d{8})', ev) for k in ('DTSTART', 'DTEND'))
    if not a or not b: sys.exit('Période sans dates : rien n\'est modifié.')
    a, b = max(day(a[1]), today), min(day(b[1]), limit)
    if a < b: per.append([a, b])
per.sort(); out = []
for a, b in per:
    if out and a <= out[-1][1]: out[-1][1] = max(out[-1][1], b)
    else: out.append([a, b])
print(json.dumps({'maj': str(today), 'occupe': [[str(a), str(b)] for a, b in out], 'fin': str(limit)}))
