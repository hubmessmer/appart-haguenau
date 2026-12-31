/* Calendrier des disponibilités : lit une liste de périodes occupées, sans aucune donnée voyageur. */
(function () {
  var box = document.getElementById('disponibilites'); if (!box) return;
  var SRC = 'https://raw.githubusercontent.com/hubmessmer/appart-haguenau/dispo/dispo.json';
  if (/^(localhost|127\.)/.test(location.hostname)) SRC = 'dispo-test.json';
  var L = (document.documentElement.lang || 'fr').slice(0, 2);
  var T = {
    fr: ['Disponibilités', 'Libre', 'Occupé', 'Prochaines dates libres :', 'du {a} au {b}', 'à partir du {a}', 'Mois précédent', 'Mois suivant', 'Mis à jour le {d}. Séjour de 2 nuits minimum. Airbnb fait foi pour les dates et les tarifs.', 'Voir le calendrier'],
    en: ['Availability', 'Available', 'Booked', 'Next available dates:', '{a} to {b}', 'from {a}', 'Previous month', 'Next month', 'Updated on {d}. Minimum stay of 2 nights. Airbnb is the reference for dates and rates.', 'View calendar'],
    de: ['Verfügbarkeit', 'Frei', 'Belegt', 'Nächste freie Termine:', '{a} bis {b}', 'ab {a}', 'Vorheriger Monat', 'Nächster Monat', 'Aktualisiert am {d}. Mindestaufenthalt 2 Nächte. Maßgeblich für Termine und Preise ist Airbnb.', 'Kalender anzeigen'],
    es: ['Disponibilidad', 'Libre', 'Ocupado', 'Próximas fechas libres:', 'del {a} al {b}', 'a partir del {a}', 'Mes anterior', 'Mes siguiente', 'Actualizado el {d}. Estancia mínima de 2 noches. Airbnb es la referencia para fechas y tarifas.', 'Ver el calendario'],
    it: ['Disponibilità', 'Libero', 'Occupato', 'Prossime date libere:', 'dal {a} al {b}', 'dal {a}', 'Mese precedente', 'Mese successivo', 'Aggiornato il {d}. Soggiorno minimo di 2 notti. Per date e tariffe fa fede Airbnb.', 'Vedi il calendario'],
    nl: ['Beschikbaarheid', 'Vrij', 'Bezet', 'Eerstvolgende vrije data:', '{a} tot {b}', 'vanaf {a}', 'Vorige maand', 'Volgende maand', 'Bijgewerkt op {d}. Minimaal 2 nachten. Voor data en prijzen is Airbnb leidend.', 'Kalender bekijken']
  }; var t = T[L] || T.fr;
  var DAY = 864e5, p = function (s) { return Date.parse(s + 'T00:00:00Z'); };
  var f = function (ms, o) { o.timeZone = 'UTC'; return new Intl.DateTimeFormat(L === 'en' ? 'en-GB' : L, o).format(ms); };
  var today = p(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()));
  fetch(SRC, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
    var maj = p(d.maj); if (!(today - maj <= 3 * DAY)) throw 0;            // données trop anciennes : on n'affiche rien
    var busy = d.occupe.map(function (x) { return [p(x[0]), p(x[1])]; }), end = p(d.fin);
    var isBusy = function (n) { return n >= end || busy.some(function (b) { return n >= b[0] && n < b[1]; }); };
    // prochaines périodes libres d'au moins 2 nuits
    var free = [], n = today, s = null;
    for (; n <= end && free.length < 3; n += DAY) { if (!isBusy(n)) { if (s === null) s = n; } else if (s !== null) { if (n - s >= 2 * DAY) free.push([s, n]); s = null; } }
    var dm = function (x) { return f(x, { day: 'numeric', month: 'long' }).replace(/^1 /, L === 'fr' ? '1er ' : '1 '); };
    var jr = function (x) { var j = new Date(x).getUTCDate(); return j + (L === 'de' ? '.' : L === 'fr' && j === 1 ? 'er' : ''); };
    var txt = free.map(function (q) { return (q[1] - q[0] > 60 * DAY ? t[5] : t[4]).replace('{a}', q[1] - q[0] <= 60 * DAY && new Date(q[0]).getUTCMonth() === new Date(q[1]).getUTCMonth() ? jr(q[0]) : dm(q[0])).replace('{b}', dm(q[1])).replace(/\b(d?al) (8|11) /g, L === 'it' ? "$1l'$2 " : '$1 $2 '); });
    var N = new Date(today), y0 = N.getUTCFullYear(), m0 = N.getUTCMonth(), off = 0, E = new Date(end), max = (E.getUTCFullYear() - y0) * 12 + E.getUTCMonth() - m0;
    if (free.length) { var F = new Date(free[0][0]); off = Math.min(max, (F.getUTCFullYear() - y0) * 12 + F.getUTCMonth() - m0); }
    function month(k) {
      var a = Date.UTC(y0, m0 + k, 1), z = Date.UTC(y0, m0 + k + 1, 1), h = '<div class="dp-m"><b>' + f(a, { month: 'long', year: 'numeric' }) + '</b><div class="dp-g">', i;
      for (i = 0; i < 7; i++) h += '<i aria-hidden="true">' + f(Date.UTC(2024, 0, 1 + i), { weekday: 'short' }).slice(0, 2) + '</i>';
      for (i = (new Date(a).getUTCDay() + 6) % 7; i--;) h += '<span></span>';
      for (; a < z; a += DAY) { var c = a < today ? 'p' : isBusy(a) ? 'o' : 'l'; h += '<span class="' + c + '"' + (c === 'p' ? '' : ' title="' + (c === 'o' ? t[2] : t[1]) + '"') + '>' + new Date(a).getUTCDate() + (c === 'p' ? '' : '<u>' + (c === 'o' ? t[2] : t[1]) + '</u>') + '</span>'; }
      return h + '</div></div>';
    }
    function draw() {
      box.querySelector('.dp-ms').innerHTML = month(off) + (off + 1 <= max ? month(off + 1) : '');
      box.querySelector('.dp-prev').disabled = off <= 0; box.querySelector('.dp-next').disabled = off >= max;
    }
    box.innerHTML = '<details><summary><span class="dp-n">' + (txt.length ? '<b>' + t[3] + '</b> ' + txt.join(' · ') : '<b>' + t[0] + '</b>') + '</span><span class="dp-v">' + t[9] + '</span></summary>' +
      '<div class="dp-bar"><button type="button" class="dp-prev" aria-label="' + t[6] + '">‹</button><span class="dp-k"><em class="l"></em>' + t[1] + '<em class="o"></em>' + t[2] + '</span><button type="button" class="dp-next" aria-label="' + t[7] + '">›</button></div>' +
      '<div class="dp-ms" aria-live="polite"></div><p class="dp-f">' + t[8].replace('{d}', f(maj, { day: 'numeric', month: 'long', year: 'numeric' })) + '</p></details>';
    box.querySelector('.dp-prev').onclick = function () { off = Math.max(0, off - 1); draw(); };
    box.querySelector('.dp-next').onclick = function () { off = Math.min(max, off + 1); draw(); };
    draw(); box.hidden = false;
    if (location.hash === '#disponibilites') { box.firstChild.open = true; box.scrollIntoView(); }
  }).catch(function () { box.hidden = true; });
})();
