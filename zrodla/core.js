/* Silnik: kalendarz PL, czas pracy, płace, import. Bez zależności. */
const Core = (() => {
  const p2 = n => String(n).padStart(2, '0');
  const iso = (y, m, d) => `${y}-${p2(m)}-${p2(d)}`;
  const dim = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
  const dow = s => new Date(s + 'T00:00:00Z').getUTCDay();
  const addD = (s, n) => new Date(Date.parse(s + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const r2 = x => Math.round((x + Number.EPSILON * Math.sign(x)) * 100 + 1e-7) / 100;
  const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };

  /* ---------- święta ---------- */
  const hc = {};
  function holidays(y) {
    if (hc[y]) return hc[y];
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, f = Math.floor((b + 8) / 25),
      g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4,
      l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      mo = Math.floor((h + l - 7 * m + 114) / 31), da = (h + l - 7 * m + 114) % 31 + 1;
    const E = iso(y, mo, da), o = {};
    o[iso(y, 1, 1)] = 'Nowy Rok'; o[iso(y, 1, 6)] = 'Trzech Króli'; o[E] = 'Wielkanoc';
    o[addD(E, 1)] = 'Poniedziałek Wielkanocny'; o[iso(y, 5, 1)] = 'Święto Pracy'; o[iso(y, 5, 3)] = 'Święto Konstytucji 3 Maja';
    o[addD(E, 49)] = 'Zielone Świątki'; o[addD(E, 60)] = 'Boże Ciało'; o[iso(y, 8, 15)] = 'Wniebowzięcie NMP';
    o[iso(y, 11, 1)] = 'Wszystkich Świętych'; o[iso(y, 11, 11)] = 'Święto Niepodległości';
    if (y >= 2025) o[iso(y, 12, 24)] = 'Wigilia';
    o[iso(y, 12, 25)] = 'Boże Narodzenie'; o[iso(y, 12, 26)] = 'Drugi dzień świąt';
    return hc[y] = o;
  }
  const kind = s => holidays(+s.slice(0, 4))[s] ? 'hol' : dow(s) === 0 ? 'sun' : dow(s) === 6 ? 'sat' : 'work';
  /* art. 130 KP: dni pn–pt minus święta przypadające w innym dniu niż niedziela */
  function nominal(y, m) {
    let n = 0; const H = holidays(y);
    for (let d = 1; d <= dim(y, m); d++) { const s = iso(y, m, d), w = dow(s); if (w > 0 && w < 6) n++; if (H[s] && w !== 0) n--; }
    return n * 8;
  }

  /* ---------- parametry roczne ---------- */
  const PAR = { 2025: { min: 4666, lim: 260190 }, 2026: { min: 4806, lim: 282600 }, 2027: { min: 4950, lim: 300990 } };
  const par = y => PAR[y] || (y > 2027 ? PAR[2027] : PAR[2025]);
  const parKnown = y => !!PAR[y];

  const ABS = {
    U: 'Urlop wypoczynkowy', UZ: 'Urlop na żądanie', OK: 'Urlop okolicznościowy', OP: 'Opieka nad dzieckiem (art. 188)',
    SW: 'Siła wyższa (płatne 50%)', L4: 'Zwolnienie lekarskie (L4)', UB: 'Urlop bezpłatny',
    OD: 'Odbiór dnia wolnego', WS: 'Wolne za święto w sobotę', IN: 'Inna płatna nieobecność'
  };
  const DEF = {
    pensje: [], kup: 250, pit2: true, ppkE: 0, ppkF: 0, dzielnik: 'nom', dzielnikH: 168,
    mW: 1.5, mS: 2, mN: 2, zus: 'zdr', zaokr: 'm30', nocOd: '22:00', urlop: 26, dodatek: 0
  };

  /* ---------- jeden dzień ---------- */
  function day(s, e, st) {
    const k0 = kind(s), r = { kind: k0, worked: 0, wd: 0, sat: 0, sun: 0, s50: 0, s100: 0, night: 0, comp: 0, open: false, abs: e && e.abs || '' };
    if (!e) return r;
    let f = [];
    if (e.h > 0) f = new Array(Math.round(e.h * 60)).fill(0);
    else {
      const n0 = toMin(st.nocOd || '22:00');
      (e.in || []).forEach(([a, b], i) => {
        if (!a || !b) { r.open = true; return; }
        let A = toMin(a), B = toMin(b);
        if (B <= A && b !== a && toMin(b) <= toMin(a)) B += 1440;
        for (let t = A; t < B; t++) f.push(((t % 1440) - n0 + 1440) % 1440 < 480 ? 1 : 0);
      });
    }
    r.worked = f.length; if (!f.length) return r;
    r.night = f.reduce((a, b) => a + b, 0);
    let k = k0; if (k === 'work' && (r.abs === 'OD' || r.abs === 'WS')) k = 'sat';
    if (k === 'work') {
      const o = f.slice(480); r.wd = o.length; const n = o.reduce((a, b) => a + b, 0); r.s100 = n; r.s50 = o.length - n;
    } else {
      const all = f, a = all.slice(0, 480), b = all.slice(480), first = e.off ? 0 : a.length;
      if (e.off) r.comp = a.length;
      const n = b.reduce((x, y) => x + y, 0);
      if (k === 'sat') { r.sat = first + b.length; r.s100 = first + n; r.s50 = b.length - n; }
      else { r.sun = first + b.length; r.s100 = first + b.length; }
    }
    return r;
  }

  function month(y, m, days, st) {
    const t = { nom: nominal(y, m), worked: 0, wd: 0, sat: 0, sun: 0, s50: 0, s100: 0, night: 0, comp: 0, abs: {}, absH: 0, open: [], days: {}, satHol: [] };
    for (let d = 1; d <= dim(y, m); d++) {
      const s = iso(y, m, d), e = days[s], r = day(s, e, st); t.days[s] = r;
      ['worked', 'wd', 'sat', 'sun', 's50', 's100', 'night', 'comp'].forEach(k => t[k] += r[k]);
      if (r.open) t.open.push(s);
      if (r.abs && (r.abs === 'L4' || r.kind === 'work')) { t.abs[r.abs] = (t.abs[r.abs] || 0) + 1; if (r.kind === 'work' && r.abs !== 'WS') t.absH += 8; }
      if (r.kind === 'hol' && dow(s) === 6) t.satHol.push(s);
    }
    t.ot = t.otDok = t.wd + t.sat + t.sun;
    /* suma miesiąca do najbliższej pół godziny; różnica trafia do dni roboczych, a gdy ich nie ma, do sobót lub niedziel */
    if (st.zaokr === 'm30' && t.ot) {
      const R = Math.floor((t.ot + 15) / 30) * 30, k = t.wd + R - t.ot >= 0 && t.wd ? 'wd' : t.sat >= t.sun ? 'sat' : 'sun', q = k === 'wd' && t.s50 + R - t.ot >= 0 ? 's50' : 's100';
      t[k] += R - t.ot; t[q] += R - t.ot; t.ot = R;
    }
    return t;
  }

  /* ---------- płace ---------- */
  /* c: {soc: podstawa społecznych, chor: wynagrodzenie chorobowe, zas: zasiłek}, ytd: {soc, inc} */
  function uop(c, st, y, ytd) {
    const L = par(y).lim, er = Math.max(0, Math.min(c.soc, L - ytd.soc));
    const em = r2(er * .0976), re = r2(er * .015), ch = r2(c.soc * .0245), soc = r2(em + re + ch);
    const zdr = r2((c.soc - soc + c.chor) * .09);
    const ppk = r2(c.soc * (+st.ppkE || 0) / 100), ppkF = r2(c.soc * (+st.ppkF || 0) / 100);
    const brutto = r2(c.soc + c.chor + c.zas);
    const doch = Math.max(0, Math.round(brutto + ppkF - soc - (brutto > 0 ? +st.kup : 0)));
    const pit = Math.max(0, Math.round(doch * .12 - (st.pit2 ? 300 : 0)));
    return { brutto, soc, zdr, pit, ppk, doch, netto: r2(brutto - soc - zdr - pit - ppk), er };
  }
  const Z = { soc: 0, inc: 0 };
  function search(net, fn) {
    if (!(net > 0)) return 0;
    let a = Math.floor(net * 100), b = a * 3;
    while (a < b) { const m = (a + b) >> 1; if (fn(m / 100) >= net - .001) b = m; else a = m + 1; }
    return a / 100;
  }
  const grossUop = (net, st, y, ytd) => search(net, g => uop({ soc: g, chor: 0, zas: 0 }, st, y, ytd || Z).netto);
  function zlec(g, mode) {
    const soc = mode === 'pelne' ? r2(r2(g * .0976) + r2(g * .015) + r2(g * .0245)) : 0, b = r2(g - soc);
    const zdr = r2(b * .09), kup = r2(b * .2), doch = Math.round(b - kup), pit = Math.round(doch * .12);
    return { brutto: g, soc, zdr, pit, doch, netto: r2(b - zdr - pit) };
  }
  const grossZl = (net, mode) => search(net, g => zlec(g, mode).netto);
  const pensja = (st, y, m) => {
    const k = `${y}-${p2(m)}`; let v = 0;
    [...st.pensje].sort((a, b) => a.od < b.od ? -1 : 1).forEach(p => { if (p.od <= k) v = +p.netto; });
    return v;
  };

  function pay(y, M, days, st, inny) {
    const A = { ...Z }, B = { ...Z }, rok = []; let sick = 0, out, cum = +inny || 0;
    for (let m = 1; m <= M; m++) {
      const net0 = pensja(st, y, m), t = month(y, m, days, st), g = grossUop(net0, st, y, A), nom = t.nom;
      /* potrącenia za nieobecności */
      const l4 = t.abs.L4 || 0, own = Math.max(0, Math.min(l4, 33 - sick)), zas = l4 - own; sick += l4;
      const dz = g * (1 - .1371) / 30 * .8;
      const minus = g / 30 * l4 + g / nom * 8 * (t.abs.UB || 0) + g / nom * 4 * (t.abs.SW || 0);
      const c = { soc: Math.max(0, r2(g - minus)), chor: r2(dz * own), zas: r2(dz * zas) };
      const full = uop({ soc: g, chor: 0, zas: 0 }, st, y, A).netto, base = uop(c, st, y, A); A.soc += c.soc; A.inc += base.doch;
      /* nadgodziny według ustaleń: od stawki netto */
      const div = st.dzielnik === 'nom' ? nom : (+st.dzielnikH || 168), sn = net0 / div;
      const dod = net0 > 0 ? r2(+st.dodatek || 0) : 0;
      const parts = [['Dni robocze', t.wd, +st.mW], ['Soboty', t.sat, +st.mS], ['Niedziele i święta', t.sun, +st.mN]]
        .map(([n, min, x]) => ({ n, min, x, kw: r2(min / 60 * sn * x) }));
      const otNet = r2(parts.reduce((a, q) => a + q.kw, 0)), zl = zlec(grossZl(otNet, st.zus), st.zus);
      /* wariant ustawowy: nadgodziny z umowy o pracę */
      const sh = g / nom, otG = r2(sh * t.ot / 60 + sh * (.5 * t.s50 + t.s100) / 60), noc = r2(.2 * par(y).min / nom * t.night / 60);
      const cl = { ...c, soc: r2(c.soc + otG + noc) }, law = uop(cl, st, y, B); B.soc += cl.soc; B.inc += law.doch;
      /* drugi próg: 20 punktów procentowych (32% − 12%) od dochodu z obu umów ponad 120 000 zł */
      const inc = base.doch + zl.doch, before = Math.max(0, cum - 120000); cum += inc;
      rok.push({ m, t, sn, net0, uop: r2(base.netto + dod), ot: t.ot, otNet, razem: r2(base.netto + dod + otNet), inc, cum, dop: Math.round((Math.max(0, cum - 120000) - before) * .2) });
      out = { t, net0, g, dod, full, rok, dop: rok[m - 1].dop, dopRok: rok.reduce((a, q) => a + q.dop, 0), base, sn, div, parts, otNet, zl, razem: r2(base.netto + dod + otNet), law, otG, noc, sh, own, zas };
    }
    return out;
  }

  return { iso, dim, dow, addD, r2, p2, toMin, holidays, kind, nominal, par, parKnown, ABS, DEF, day, month, uop, grossUop, zlec, grossZl, pensja, pay };
})();
if (typeof module !== 'undefined') module.exports = Core;
