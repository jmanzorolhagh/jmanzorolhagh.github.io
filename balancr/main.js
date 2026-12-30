'use strict';
const D = window.DATA, ST = D.st, N = 72, T = D.ms.length, DAYS = D.days.length, A = D.all;
const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
const COL = {rule: '#d98a00', model: '#0072b2', perfect: '#14233a', you: '#b8327a'}, INKED = {...COL, rule: '#8f5b00'};
const NAME = {you: 'You', rule: 'Simple rule', model: 'My model', perfect: 'Perfect forecast'}, INK = '#14233a', SOFT = '#55657a', LINE = '#d9e0e8';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const clock = m => { const q = (m + 300) % 1440, h = Math.floor(q / 60); return `${h % 12 || 12}:${String(q % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
const hour = m => clock(m).replace(':00', ''), font = (size, weight = 400) => `${weight} ${size}px Overpass, Arial, sans-serif`;
const place = n => n.replace('Adam Clayton Powell Blvd', 'A.C. Powell Blvd').replace('Frederick Douglass Blvd', 'F. Douglass Blvd');

// One character per day, time and station, in that order.
const at = (d, t, s) => (d * T + t) * N + s;
const bikes = j => A.b.charCodeAt(j) - 35, minutes = j => A.true.charCodeAt(j) - 256, rate = j => (A.rate.charCodeAt(j) - 256) / 20;
const valid = j => A.valid[j] == '1', room = j => A.ok[j] == '1', riders = j => minutes(j) * rate(j) / 60;
const returns = (d, t, s) => (D.returns.charCodeAt((D.dow[d] * 16 + (t >> 2)) * N + s) - 256) / 10;
const DAY0 = D.exDay, T0 = D.exTime, CATHEDRAL = 35, HUNDREDTH = 30;

function fit(canvas) {
  const w = canvas.clientWidth, h = canvas.clientHeight, k = Math.min(devicePixelRatio || 1, 2);
  if (canvas.width != Math.round(w * k) || canvas.height != Math.round(h * k)) { canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); }
  const x = canvas.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, w, h); return [x, w, h];
}

// ---- map, shared by the opening and the explorer ----
class StationMap {
  constructor(canvas) { this.canvas = canvas; this.now = ST.map(() => ({r: 0, dark: 0, show: 1, out: 0})); this.ground = document.createElement('canvas'); this.key = ''; this.awake = false; }
  frame() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight, xs = ST.map(s => s.x), ys = ST.map(s => s.y);
    const s = Math.min(w / (Math.max(...xs) - Math.min(...xs) + 560), h / (Math.max(...ys) - Math.min(...ys) + 480));
    const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    this.s = s; this.at = (x, y) => [w / 2 + (x - cx) * s, h / 2 - (y - cy) * s]; this.dot = clamp(s * 62, 8.5, 17); this.big = clamp(s * 60, 5.5, 17);
  }
  drawGround(w, h) {
    const key = [w, h, devicePixelRatio].join(); if (key == this.key) return; this.key = key;
    const k = Math.min(devicePixelRatio || 1, 2), g = this.ground; g.width = Math.round(w * k); g.height = Math.round(h * k);
    const x = g.getContext('2d'); x.scale(k, k); x.fillStyle = '#cfe3ee'; x.fillRect(0, 0, w, h); x.lineJoin = 'round';
    const trace = (points, close) => { x.beginPath(); points.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...this.at(q[0], q[1]))); if (close) x.closePath(); };
    trace(D.geo.land, true); x.fillStyle = '#f7f9fb'; x.fill(); x.strokeStyle = '#e0e6ec';
    for (const [big, p] of D.geo.roads) { trace(p); x.lineWidth = big ? 2.2 : 1; x.stroke(); }
    x.fillStyle = '#d6e6cf'; for (const p of D.geo.parks) { trace(p.p, true); x.fill(); }
  }
  // look: {day, time, mode: counts | empty | outcome | pair, marks: [[station, [names], text]], only: [stations]}
  set(look) { this.look = look; if (!this.awake) { this.awake = true; this.last = performance.now(); requestAnimationFrame(t => this.tick(t)); } }
  goal(s) {
    const {day, time, mode, only} = this.look, j = at(day, time, s), on = valid(j), none = bikes(j) == 0, v = riders(j), outcome = mode == 'outcome' || mode == 'pair';
    const faint = (only && !only.includes(s)) || (mode == 'empty' && !none);
    return {r: !on ? 0 : outcome ? Math.max(3, Math.sqrt(v) * this.big) : this.dot, dark: none && !outcome ? 1 : 0, show: faint ? (outcome ? .28 : .38) : 1, out: outcome ? 1 : 0};
  }
  tick(t) {
    this.frame(); const ease = calm ? 1 : 1 - Math.exp(-clamp(t - this.last, 0, 60) / 130); this.last = t; let moving = false;
    this.now.forEach((n, s) => { const g = this.goal(s); for (const k in g) { const d = g[k] - n[k]; if (Math.abs(d) > .01) { n[k] += d * ease; moving = true; } else n[k] = g[k]; } });
    this.draw(); if (moving) requestAnimationFrame(q => this.tick(q)); else this.awake = false;
  }
  draw() {
    const [x, w, h] = fit(this.canvas), {day, time, marks = []} = this.look; if (!w || !h) return; this.drawGround(w, h); x.drawImage(this.ground, 0, 0, w, h);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    const order = [...ST.keys()].sort((a, b) => this.now[b].r - this.now[a].r);
    for (const s of order) {
      const n = this.now[s], [px, py] = this.at(ST[s].x, ST[s].y), j = at(day, time, s); if (n.r < .5) continue;
      x.globalAlpha = n.show; x.beginPath(); x.arc(px, py, n.r, 0, 7);
      x.fillStyle = n.out > .5 ? 'rgba(0,103,77,.82)' : n.dark > .5 ? INK : '#fff'; x.fill(); x.lineWidth = 1.5; x.strokeStyle = n.out > .5 ? '#fff' : '#8494a8'; x.stroke();
      const text = n.out > .5 ? (riders(j) >= .95 ? Math.round(riders(j)) : '') : bikes(j);
      x.fillStyle = n.out > .5 || n.dark > .5 ? '#fff' : INK; x.font = font(n.out > .5 ? clamp(n.r * .85, 10, 25) : n.r * .98, 600); if (text !== '') x.fillText(text, px, py + n.r * .07);
    }
    x.globalAlpha = 1; const taken = [], shown = marks.filter(m => valid(at(day, time, m[0]))), size = w < 500 ? 14 : 16, lh = size + 13;
    const spots = shown.map(([s, names]) => [...this.at(ST[s].x, ST[s].y), this.now[s].r + 5 + names.length * 4.5]);
    shown.forEach(([s, names], n) => names.forEach((k, i) => { x.beginPath(); x.arc(spots[n][0], spots[n][1], this.now[s].r + 3.5 + i * 4.5, 0, 7); x.lineWidth = 4; x.strokeStyle = COL[k]; x.stroke(); }));
    // Each name tag takes the first place where it covers no chosen station and no other tag.
    shown.forEach(([s, names, text], n) => {
      const [px, py, r] = spots[n], label = text || names.map(k => NAME[k]).join(' + '); x.font = font(size, 600); const lw = x.measureText(label).width + 18, mid = clamp(px - lw / 2, 4, w - lw - 4), g = r + 4;
      const options = [[px + g, py - lh / 2], [px - g - lw, py - lh / 2], [mid, py - g - lh], [mid, py + g], [px + g * .8, py - g - lh * .6], [px + g * .8, py + g - lh * .4], [px - g * .8 - lw, py - g - lh * .6], [px - g * .8 - lw, py + g - lh * .4], [mid, py - g - lh * 2.2], [mid, py + g + lh * 1.2]];
      const cost = ([a, b]) => (a < 3 || b < 3 || a + lw > w - 3 || b + lh > h - 3 ? 10 : 0) + taken.filter(q => a < q[0] + q[2] + 3 && a + lw + 3 > q[0] && b < q[1] + lh + 3 && b + lh + 3 > q[1]).length * 3 + spots.filter(q => Math.hypot(clamp(q[0], a, a + lw) - q[0], clamp(q[1], b, b + lh) - q[1]) < q[2]).length * 2;
      const costs = options.map(cost), low = Math.min(...costs), [lx, ly] = options[costs.indexOf(low)]; this.clash = (this.clash || 0) + (low > 0 ? 1 : 0); taken.push([lx, ly, lw]);
      x.fillStyle = names.length == 1 ? INKED[names[0]] : INK; x.beginPath(); x.roundRect(lx, ly, lw, lh, 4); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'left'; x.fillText(label, lx + 9, ly + lh / 2 + 1.5); x.textAlign = 'center';
    });
  }
  hit(e) {
    const box = this.canvas.getBoundingClientRect(), mx = e.clientX - box.left, my = e.clientY - box.top; let best = 28, found = null;
    ST.forEach((s, k) => { if (!valid(at(this.look.day, this.look.time, k))) return; const [x, y] = this.at(s.x, s.y), d = Math.hypot(mx - x, my - y); if (d < best) { best = d; found = k; } }); return found;
  }
}

// ---- opening: one moment, step by step ----
const first = new StationMap($('#map1')); let you = null, step1 = 'counts';
function opening() {
  const base = {day: DAY0, time: T0}, mine = you == null ? [] : [[you, ['you']]], pair = [HUNDREDTH, CATHEDRAL];
  const both = [[HUNDREDTH, ['perfect'], 'W 100 St & Manhattan Ave'], [CATHEDRAL, ['perfect'], 'Cathedral Pkwy & Broadway']];
  first.set({counts: {...base, mode: 'counts'}, choose: {...base, mode: 'empty', marks: mine}, outcome: {...base, mode: 'outcome', marks: mine}, pair: {...base, mode: 'pair', only: pair, marks: both}, pairnow: {...base, mode: 'counts', only: pair, marks: both}}[step1]);
  $('#map1').classList.toggle('pick', step1 == 'choose' || step1 == 'counts');
}
function chosen() {
  if (you == null) return; const j = at(DAY0, T0, you), v = riders(j), m = minutes(j), b = bikes(j);
  $('#picked').textContent = `You chose ${ST[you].n}. Scroll to see how it turned out.`;
  const count = v < .5 ? 'almost no riders' : v < 1.5 ? 'about one rider' : `about ${Math.round(v)} riders`;
  $('#yours').innerHTML = `<b style="color:${COL.you}">Your choice, ${ST[you].n},</b> ${b ? `had ${b} ${b == 1 ? 'bike' : 'bikes'} left and ` : ''}was empty for ${m} of the next 120 minutes. That’s ${count} without a bike.`;
}
$('#map1').onclick = e => { if (step1 != 'choose' && step1 != 'counts') return; const s = first.hit(e); if (s != null) { you = s; chosen(); opening(); explore(); } };

// ---- query builder ----
const mean = v => v.reduce((a, r) => a + r.reduce((p, q) => p + q, 0), 0) / (DAYS * T);
const scores = {}; for (const k of ['rule', 'model', 'perfect']) scores[k] = D.pick[k].map((row, d) => row.map((s, t) => riders(at(d, t, s))));
function runQuery(most, back, by) {
  return D.days.map((_, d) => D.ms.map((_, t) => {
    let best = -1e9, pick = -1;
    for (let s = 0; s < N; s++) {
      const j = at(d, t, s), u = returns(d, t, s); if (!room(j) || bikes(j) > most || u > back) continue; const r = rate(j);
      const z = by == 'rate' ? r : by == 'net' ? r - u : by == 'b' ? -100 * bikes(j) + r : 100 * (A[by].charCodeAt(j) - 35) + r; if (z > best) { best = z; pick = j; }
    }
    return pick < 0 ? 0 : riders(pick);
  }));
}
const averages = Object.fromEntries(Object.entries(scores).map(([k, v]) => [k, mean(v)]));
function query() {
  scores.you = runQuery(+$('#q1').value, +$('#q2').value, $('#q3').value); averages.you = mean(scores.you);
  $('#bars').innerHTML = ['you', 'rule', 'model', 'perfect'].map(k => `<div class="bar"><span><i class="k ${k}"></i>${k == 'you' ? 'Your query' : NAME[k]}</span><div><i class="b ${k}" style="width:${averages[k] / 9.4 * 100}%;${k == 'perfect' ? '' : `background:${COL[k]}`}"></i><b>${averages[k].toFixed(1)}</b></div></div>`).join('');
  const total = r => r.reduce((a, b) => a + b, 0), wins = scores.you.filter((r, d) => total(r) > total(scores.model[d])).length, p = Math.round((averages.you / averages.model - 1) * 100);
  $('#say').innerHTML = `Your query’s picks are worth <b>${Math.abs(p)}% ${p < 0 ? 'less' : 'more'}</b> than the model’s. It did better on <b>${wins} of the 20</b> days.`; hours();
}
function axes(x, l, r, top, bottom, ticks, y) { x.font = font(15); x.textBaseline = 'middle'; for (const v of ticks) { x.strokeStyle = v == 0 ? '#8494a8' : LINE; x.lineWidth = 1; x.beginPath(); x.moveTo(l, y(v)); x.lineTo(r, y(v)); x.stroke(); x.fillStyle = SOFT; x.textAlign = 'right'; x.fillText(v, l - 9, y(v) + 1); } }
function hours() {
  const [x, w, h] = fit($('#hours')); if (!w) return; const slim = w < 560, l = 30, r = w - (slim ? 12 : 150), top = slim ? 52 : 12, low = h - 28, X = i => l + 12 + (r - l - 12) * i / 15, Y = v => low - (low - top) * v / 12.6;
  axes(x, l, r, top, low, [0, 4, 8, 12], Y); x.textAlign = 'center'; for (let i = 0; i < 16; i += slim ? 3 : 1) x.fillText(hour(60 + i * 60), X(i), h - 9);
  const ends = []; for (const k of ['perfect', 'rule', 'model', 'you']) {
    const v = [...Array(16)].map((_, i) => scores[k].reduce((a, q) => a + q[i * 4] + q[i * 4 + 1] + q[i * 4 + 2] + q[i * 4 + 3], 0) / DAYS / 4);
    x.strokeStyle = COL[k]; x.lineWidth = k == 'perfect' ? 1.5 : 3; x.lineJoin = 'round'; x.setLineDash(k == 'perfect' ? [5, 4] : []); x.beginPath(); v.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](X(i), Y(q))); x.stroke(); x.setLineDash([]); ends.push([Y(v[15]), k]);
  }
  const label = k => k == 'you' ? 'Your query' : NAME[k]; x.textAlign = 'left'; x.font = font(slim ? 14 : 16, 600);
  if (slim) { let px = 2, py = 10; for (const k of ['you', 'rule', 'model', 'perfect']) { x.fillStyle = INKED[k]; const lw = x.measureText(label(k)).width; if (px + lw > w) { px = 2; py += 21; } x.fillText(label(k), px, py); px += lw + 18; } return; }
  ends.sort((a, b) => a[0] - b[0]); for (let i = 1; i < 4; i++) ends[i][0] = Math.max(ends[i][0], ends[i - 1][0] + 20); const over = Math.max(0, ends[3][0] - low + 4); for (const [y, k] of ends) { x.fillStyle = INKED[k]; x.fillText(label(k), r + 12, y - over); }
}
$$('#query select').forEach(s => s.onchange = query);
function bestQuery() { let best = 0; for (const a of $('#q1').options) for (const b of $('#q2').options) for (const c of $('#q3').options) best = Math.max(best, mean(runQuery(+a.value, +b.value, c.value))); return best; }
$('#best').textContent = '5.3'; // bestQuery() recomputes this; it takes about a second.

// ---- why the query falls short ----
$('#forecast').innerHTML = `<div class="fk"><span><i class="act"></i>What happened</span><span class="n1"><i class="vr"></i>Simple rule</span><span class="n2"><i class="k model"></i>My model</span></div>` +
  D.ex.map(q => `<div class="fr" data-s="${q.s}"><span>${ST[q.s].n}</span><div class="t"><i class="a" style="width:${q.true / 1.2}%"></i><i class="r" style="left:${q.rule / 1.2}%"></i><i class="m" style="left:${q.model / 1.2}%"></i></div><em>${q.rate.toFixed(1)}</em></div>`).join('') +
  `<div class="fax"><i></i><div><span>0</span><span>30</span><span>60</span><span>90</span><span>120 min</span></div><span class="rh">riders/hour</span></div>`;
$(`.fr[data-s="${CATHEDRAL}"] span`).insertAdjacentHTML('beforeend', '<br><b class="tag tr">Rule’s choice</b>'); $(`.fr[data-s="${HUNDREDTH}"] span`).insertAdjacentHTML('beforeend', '<br><b class="tag tm">Model’s choice</b>');
function forecast(s) { $('#forecast').dataset.s = s; $$('.fr').forEach(r => { const k = +r.dataset.s, win = s == 3 && k == CATHEDRAL || s == 5 && k == HUNDREDTH; r.classList.toggle('win', win); r.classList.toggle('dim', (s == 3 || s == 5) && !win); }); }
forecast(1);

// ---- what the model knows ----
$('#flow').innerHTML = [CATHEDRAL, HUNDREDTH].map(s => { const q = D.ex.find(e => e.s == s); return `<h4>${ST[s].n}</h4>` + [['Bikes returned', q.ur, ''], ['Bikes taken', q.up, 'out']].map(([n, v, c]) => `<div class="hb" style="--w:128px"><span>${n}</span><div><i class="${c}" style="width:${v / 7.4 * 100}%"></i><span>${v.toFixed(1)}</span></div></div>`).join(''); }).join('');
$('#lean').innerHTML = [['Usual rides at this hour', 75], ['Time of day and weekday', 14], ['Which station it is', 12], ['Time since the last ride', 11], ['Activity across the area', 10], ['Bikes at nearby stations', 8], ['Rides in the past hour', 0]].map(([n, v]) => `<div class="hb"><span>${n}</span><div><i style="width:${Math.max(v, .6) / 86 * 100}%"></i><span>${v ? v + '%' : 'less than 1%'}</span></div></div>`).join('');

// ---- training and test periods, October 19 to December 28 ----
$('#folds').innerHTML = [['Version 1', 50, 7, 'Dec 8–14'], ['Version 2', 57, 7, 'Dec 15–21'], ['Version 3', 64, 6, 'Dec 22–27']].map(([n, a, b, text]) => `<div class="fold"><span>${n}${innerWidth > 860 ? '' : ', tested on ' + text}</span><div><i class="tr" style="width:${a / 71 * 100}%">${innerWidth > 860 ? 'Trained on October 19 to December' : 'Trained Oct 19 to Dec'} ${a - 43}</i><i class="te" style="left:${a / 71 * 100}%;width:${b / 71 * 100}%" title="Tested on ${text}">${innerWidth > 860 ? text : ''}</i></div></div>`).join('');

// ---- does it hold up ----
function daily() {
  const [x, w, h] = fit($('#daily')); if (!w) return; const v = D.days.map((_, d) => scores.model[d].reduce((a, b, t) => a + b - scores.rule[d][t], 0) / T), top = Math.max(...v), low = Math.min(...v), l = 40, slim = w < 560;
  const Y = q => 14 + (h - 50) * (top - q) / (top - low), step = (w - l) / DAYS; axes(x, l, w, 0, 0, [-1, 0, 1, 2].filter(q => q <= top && q >= low), Y);
  v.forEach((q, d) => { const px = l + d * step + step * .16, y = Math.min(Y(0), Y(q)); x.fillStyle = q > 0 ? COL.model : COL.rule; x.beginPath(); x.roundRect(px, y, step * .68, Math.max(1.5, Math.abs(Y(q) - Y(0))), q > 0 ? [3, 3, 0, 0] : [0, 0, 3, 3]); x.fill(); if (!slim || d % 4 == 0) { x.fillStyle = SOFT; x.textAlign = 'center'; x.font = font(15); x.fillText((d == 0 || slim ? 'Dec ' : '') + +D.days[d].slice(8), px + step * .34, h - 9); } });
}
$('#fleet').innerHTML = D.fleet.map(f => `<div class="fl"><h4>${f.trucks} ${f.trucks == 1 ? 'truck' : 'trucks'}</h4><div>${['rule', 'model', 'perfect'].map(k => `<div><i class="b ${k}" style="width:${f[k] / 247 * 88}%;${k == 'perfect' ? '' : `background:${COL[k]}`}"></i><span>${Math.round(f[k])}</span></div>`).join('')}</div></div>`).join('');

// ---- explorer ----
const second = new StationMap($('#map2')); let day = DAY0, time = T0;
$('#day').innerHTML = D.days.map((d, i) => `<option value="${i}">${new Date(d + 'T12:00').toLocaleDateString('en-US', {weekday: 'short', month: 'long', day: 'numeric'})}</option>`).join('');
const choice = (k, t = time) => k == 'you' ? you : D.pick[k][day][t];
function explore() {
  $('#day').value = day; $('#time').textContent = clock(D.ms[time]); const by = new Map();
  for (const k of ['you', 'rule', 'model', 'perfect']) { const s = choice(k); if (s != null) by.set(s, [...(by.get(s) || []), k]); }
  second.set({day, time, mode: 'counts', marks: [...by]});
  $('#rows').innerHTML = ['you', 'rule', 'model', 'perfect'].map(k => { const s = choice(k), name = `<i class="k ${k}"></i>${NAME[k]}`; if (s == null) return `<tr><td colspan="3">${name}<small>Click a station on the map</small></td></tr>`; const j = at(day, time, s); return valid(j) ? `<tr><td>${name}<small>${place(ST[s].n)}</small></td><td>${minutes(j)}</td><td>${riders(j).toFixed(1)}</td></tr>` : `<tr><td>${name}<small>${place(ST[s].n)}</small></td><td colspan="2">no data</td></tr>`; }).join('');
  const r = riders(at(day, time, choice('rule'))), m = riders(at(day, time, choice('model'))), same = choice('rule') == choice('model');
  const gone = ST.filter((_, s) => !valid(at(day, time, s))).length;
  $('#hint').textContent = (gone > 9 ? `${gone} of the 72 stations had no usable data at this moment. ` : '') + (same ? 'The rule and the model chose the same station here. That happens 59% of the time.' : Math.abs(m - r) < .05 ? 'The rule and the model chose different stations that turned out about the same.' : m > r ? 'The model made the better choice here.' : 'The rule made the better choice here.');
  timeline(); const l = $('#line'); l.setAttribute('aria-valuenow', time); l.setAttribute('aria-valuetext', clock(D.ms[time]));
}
let toTime = () => 0;
function timeline() {
  const [x, w, h] = fit($('#line')); if (!w) return; const l = 30, r = w - 14, top = 8, low = h - 26, X = t => l + 6 + (r - l - 6) * t / (T - 1), keys = ['perfect', 'rule', 'model', ...(you == null ? [] : ['you'])];
  const value = (k, t) => { const j = at(day, t, choice(k, t)); return valid(j) ? riders(j) : 0; }, most = Math.max(10, ...keys.flatMap(k => D.ms.map((_, t) => value(k, t)))), Y = v => low - (low - top) * v / most;
  axes(x, l, r, top, low, [0, 10, 20].filter(v => v <= most), Y); x.textAlign = 'center'; for (let t = 0; t < T; t += w < 560 ? 12 : 8) x.fillText(hour(D.ms[t]), X(t) + (t ? 0 : 10), h - 8); x.lineJoin = 'round';
  for (const k of keys) { x.strokeStyle = COL[k]; x.lineWidth = k == 'perfect' ? 1.4 : 2.5; x.setLineDash(k == 'perfect' ? [4, 4] : []); x.beginPath(); D.ms.forEach((_, t) => x[t ? 'lineTo' : 'moveTo'](X(t), Y(value(k, t)))); x.stroke(); } x.setLineDash([]);
  x.strokeStyle = INK; x.lineWidth = 2; x.beginPath(); x.moveTo(X(time), 0); x.lineTo(X(time), low); x.stroke();
  for (const k of keys) { x.beginPath(); x.arc(X(time), Y(value(k, time)), 6, 0, 7); x.fillStyle = k == 'perfect' ? '#fff' : COL[k]; x.fill(); x.strokeStyle = k == 'perfect' ? INK : '#fff'; x.stroke(); }
  toTime = px => clamp(Math.round((px - l - 6) / (r - l - 6) * (T - 1)), 0, T - 1);
}
$('#map2').onclick = e => { const s = second.hit(e); if (s != null) { you = s; chosen(); explore(); } };
$('#day').onchange = e => { day = +e.target.value; explore(); };
const L = $('#line'); let drag = false; const move = e => { time = toTime(e.clientX - L.getBoundingClientRect().left); explore(); };
L.onpointerdown = e => { drag = true; try { L.setPointerCapture(e.pointerId); } catch {} move(e); }; L.onpointermove = e => { if (drag) move(e); }; L.onpointerup = L.onpointercancel = () => drag = false;
L.onkeydown = e => { const q = {ArrowLeft: -1, ArrowRight: 1, PageDown: -4, PageUp: 4}[e.key]; if (q) { e.preventDefault(); time = clamp(time + q, 0, T - 1); explore(); } };
$$('.jump button').forEach(b => b.onclick = () => { const [d, m] = b.dataset.j.split(','); day = D.days.indexOf(d); time = D.ms.indexOf(+m); explore(); $('.board').scrollIntoView({block: 'nearest', behavior: calm ? 'auto' : 'smooth'}); });

// ---- scrolling ----
function scroll() {
  const line = innerHeight * (innerWidth <= 860 ? .8 : .62);
  for (const [id, key] of [['#problem', 'map'], ['#why', 'f']]) {
    let now = null; for (const s of $$(`${id} .step`)) if (!now || s.getBoundingClientRect().top <= line) now = s;
    const v = now.dataset[key]; if (key == 'map') { if (v != step1) { step1 = v; opening(); } } else if ($('#forecast').dataset.s != v) forecast(+v);
  }
}
function size() { opening(); query(); daily(); explore(); scroll(); }
addEventListener('scroll', scroll, {passive: true}); addEventListener('resize', size); size(); if (document.fonts) document.fonts.ready.then(size);
