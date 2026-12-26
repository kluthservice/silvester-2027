import { COUPLES, ADULTS, KIDS, TEAMS, PLAN, GAMES, GAME_ORDER, CHALLENGES, WORDS_KIDS, WORDS_ADULTS, WORDS_PICTURE, MODES, SONGS, WACHS, WBI, VQ, TQ, DFO } from "./data.js";
import { HOST, MIDNIGHT } from "./config.js";
import { createStore, inc, union } from "./store.js";

/* ---------- Grundlagen ---------- */
const $app = document.getElementById("app");
const qs = new URLSearchParams(location.search);
const DEMO = qs.has("demo");
const TV = qs.has("tv");
const P = DEMO ? "silvester-demo-" : "silvester-";
const ls = (k) => { try { return localStorage.getItem(P + k); } catch { return null; } };
const lsSet = (k, v) => { try { v == null ? localStorage.removeItem(P + k) : localStorage.setItem(P + k, v); } catch {} };
if (qs.get("r")) lsSet("room", qs.get("r"));
const ROOM = DEMO ? (qs.get("r") || "demo") : (qs.get("r") || ls("room"));
let ME = TV ? null : (qs.get("as") || ls("me"));

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const T = (id) => TEAMS.find((t) => t.id === id);
const isHost = () => ME === HOST;
const pad = (n) => String(n).padStart(2, "0");

let store, S = {}, PLAYERS = {}, ANSWERS = {}, QUIZ = {}, READY = false, ERR = null;
const L = { tab: ls("tab") || "ablauf", step: 0, editing: false, act: { word: null, mode: null, show: false, lvl: "k" }, wbi: { fig: null, show: false }, clock: "mitternacht", testEnd: 0, hideFinal: false, boomed: {}, timerBeep: 0, seenTeams: "", seenFinal: false };

/* ---------- Abgeleitete Werte ---------- */
const teamOf = (n) => (S.teams || []).find((t) => t.m.includes(n));
function scores() {
  const s = Object.fromEntries(TEAMS.map((t) => [t.id, 0]));
  (S.log || []).forEach((e) => { if (e.t in s) s[e.t] += e.p; });
  return s;
}
const ranking = () => { const s = scores(); return TEAMS.map((t) => ({ ...t, pts: s[t.id], m: (S.teams || []).find((x) => x.id === t.id)?.m || [] })).sort((a, b) => b.pts - a.pts); };
const unlocked = () => Date.now() >= MIDNIGHT.getTime() || !!S.reveal?.force;
const partyTime = () => { const d = new Date(); return (d.getMonth() === 11 && d.getDate() === 31 && d.getHours() >= 12) || (d.getMonth() === 0 && d.getDate() === 1 && d.getHours() < 12); };
const toMin = (t) => { let [h, m] = t.split(":").map(Number); if (h < 12) h += 24; return h * 60 + m; };
const nowMin = () => { const d = new Date(); let h = d.getHours(); if (h < 12) h += 24; return h * 60 + d.getMinutes(); };
const hms = (ms) => { let s = Math.max(0, Math.ceil(ms / 1000)); const d = Math.floor(s / 86400); s %= 86400; return (d ? d + " T " : "") + pad(Math.floor(s / 3600)) + ":" + pad(Math.floor((s % 3600) / 60)) + ":" + pad(s % 60); };
const mmss = (s) => Math.floor(s / 60) + ":" + pad(Math.floor(s % 60));
const timerLeft = () => { const g = S.game || {}; if (g.running) return Math.max(0, (g.end - Date.now()) / 1000); return g.left ?? g.dur ?? 60; };
const teamChip = (t, extra = "") => t ? `<span class="chip" style="background:${t.bg};border-color:transparent;color:${t.tc}"><span class="dot" style="background:${t.c}"></span>${esc(t.short)}${extra}</span>` : "";

/* ---------- Schreiben ---------- */
const save = (patch) => store.update(patch).catch(fail);
const put = (col, id, patch) => store.put(col, id, patch).catch(fail);
function fail(e) { console.error(e); toast("Speichern fehlgeschlagen – Verbindung prüfen"); }
function addPoints(tid, p, label) {
  let pts = p, lab = label;
  if (p > 0 && S.game && S.joker?.[tid] === S.game.run) { pts = p * 2; lab += " · Joker"; }
  save({ log: union({ k: Date.now() + "-" + Math.random().toString(36).slice(2, 7), t: tid, p: pts, g: lab, at: Date.now() }) });
  toast(`${pts > 0 ? "+" : ""}${pts} für ${T(tid).short}`);
}

/* ---------- Himmel & Feuerwerk ---------- */
function sky() {
  const C = ["#E9C46A", "#FF4D8D", "#5EE6D0", "#A78BFA"];
  const burst = (cx, cy, r, c, n = 14, op = 0.8) => {
    let s = `<g stroke="${c}" stroke-width="1.6" stroke-linecap="round" fill="${c}" opacity="${op}">`;
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n + 0.15, r1 = r * (i % 2 ? 0.85 : 1);
      s += `<line x1="${(cx + r * 0.22 * Math.cos(a)).toFixed(0)}" y1="${(cy + r * 0.22 * Math.sin(a)).toFixed(0)}" x2="${(cx + r1 * Math.cos(a)).toFixed(0)}" y2="${(cy + r1 * Math.sin(a)).toFixed(0)}"/><circle cx="${(cx + (r1 + r * 0.1) * Math.cos(a)).toFixed(0)}" cy="${(cy + (r1 + r * 0.1) * Math.sin(a)).toFixed(0)}" r="2" stroke="none"/>`;
    }
    return s + `<circle cx="${cx}" cy="${cy}" r="3" fill="#F3EEDF" stroke="none"/></g>`;
  };
  let stars = "";
  for (let i = 0; i < 60; i++) stars += `<circle cx="${(Math.random() * 1000).toFixed(0)}" cy="${(Math.random() * 1000).toFixed(0)}" r="${rnd([1, 1.3, 1.8])}" fill="#DCE3F5" opacity="${(0.25 + Math.random() * 0.5).toFixed(2)}"/>`;
  const svg = `<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMaxYMin slice">${stars}${burst(900, 70, 70, C[0], 16, 0.5)}${burst(780, 35, 34, C[1], 12, 0.45)}${burst(975, 190, 30, C[2], 10, 0.4)}${burst(80, 40, 30, C[3], 10, 0.35)}</svg>`;
  document.getElementById("sky").innerHTML = svg;
}
const fx = (() => {
  const c = document.getElementById("fx"), x = c.getContext("2d");
  let parts = [], run = false, until = 0, dpr = 1;
  const COLS = ["#E9C46A", "#FF4D8D", "#5EE6D0", "#A78BFA", "#F3EEDF"];
  const size = () => { dpr = devicePixelRatio || 1; c.width = innerWidth * dpr; c.height = innerHeight * dpr; };
  addEventListener("resize", size); size();
  const burst = () => {
    const cx = c.width * (0.15 + Math.random() * 0.7), cy = c.height * (0.12 + Math.random() * 0.35), col = rnd(COLS), n = 70;
    for (let i = 0; i < n; i++) { const a = (2 * Math.PI * i) / n, sp = (2 + Math.random() * 3) * dpr; parts.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, l: 1, c: col }); }
  };
  const loop = () => {
    x.clearRect(0, 0, c.width, c.height);
    if (Date.now() < until && Math.random() < 0.07) burst();
    for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += 0.05 * dpr; p.vx *= 0.985; p.vy *= 0.985; p.l -= 0.012; x.globalAlpha = Math.max(0, p.l); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, 2.2 * dpr, 0, 7); x.fill(); }
    parts = parts.filter((p) => p.l > 0);
    if (parts.length || Date.now() < until) requestAnimationFrame(loop); else { run = false; x.clearRect(0, 0, c.width, c.height); }
  };
  return { go(ms = 5000) { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; until = Date.now() + ms; burst(); burst(); if (!run) { run = true; requestAnimationFrame(loop); } } };
})();
let AC = null;
const audio = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume?.(); } catch {} };
const beep = (f = 880, l = 1) => { try { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; o.connect(g); g.connect(AC.destination); g.gain.setValueAtTime(0.3, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + l); o.start(); o.stop(AC.currentTime + l); } catch {} };

/* ---------- Hilfs-UI ---------- */
let toastT;
function toast(msg) {
  let el = document.getElementById("toast");
  if (!el) { el = document.createElement("div"); el.id = "toast"; el.style.cssText = "position:fixed;left:50%;bottom:96px;transform:translateX(-50%);background:#F3EEDF;color:#0B0F2E;padding:10px 18px;border-radius:99px;font-weight:600;z-index:50;box-shadow:0 6px 24px rgba(0,0,0,.4);max-width:90vw;text-align:center"; document.body.appendChild(el); }
  el.textContent = msg; el.style.display = "block";
  clearTimeout(toastT); toastT = setTimeout(() => (el.style.display = "none"), 2200);
}
function ask(text, ok, fn) {
  const m = document.getElementById("modal");
  m.innerHTML = `<div class="modal"><div class="card stack"><p style="font-size:18px;margin:0">${text}</p><div class="grid2"><button class="btn ghost" data-m="no">Abbrechen</button><button class="btn" data-m="ok">${ok}</button></div></div></div>`;
  m.onclick = (e) => { const b = e.target.closest("[data-m]"); if (!b) return; m.innerHTML = ""; m.onclick = null; if (b.dataset.m === "ok") fn(); };
}
const awardRow = (p, label, txt) => `<div class="grid2">${TEAMS.map((t) => `<button class="tbtn" style="background:${t.bg};color:${t.tc};border-color:${t.c}" data-a="pts" data-t="${t.id}" data-p="${p}" data-l="${esc(label)}">${txt ? txt.replace("%", t.short) : (p > 0 ? "+" : "") + p + " " + t.short}</button>`).join("")}</div>`;

/* ---------- Bildschirme ---------- */
function noRoom() {
  return `<div class="screen center"><span class="kicker">Silvester 2026 → 2027</span><h1>Fast geschafft!</h1><p class="mute">Bitte öffne den Link aus der Einladung – er enthält den Code für unsere Party.</p></div>`;
}
function loginView() {
  return `<div class="screen"><div class="stack" style="gap:6px"><span class="kicker">31.12. · bei Annika &amp; Micha</span><h1>Willkommen in 2027!</h1><p class="mute">Tipp auf deinen Namen. Das Handy merkt sich dich für den ganzen Abend.</p></div>
  <div class="grid2">${ADULTS.map((n) => `<button class="btn name" data-a="login" data-n="${esc(n)}">${esc(n)}</button>`).join("")}</div>
  <p class="tiny mute center">${esc(HOST)} ist Spielleiter und sieht zusätzlich die Steuerung.${DEMO ? " · Demo-Modus" : ""}</p></div>`;
}
function lobbyView() {
  const joined = ADULTS.filter((n) => PLAYERS[n]);
  return `<div class="screen"><div class="stack" style="gap:6px"><span class="kicker">Hallo ${esc(ME)}!</span><h1>Gleich geht’s los</h1><p class="mute">${joined.length} von ${ADULTS.length} sind schon da.</p></div>
  <div class="grid2">${ADULTS.map((n) => `<span class="chip" style="justify-content:center;min-height:44px;${PLAYERS[n] ? "border-color:var(--gold);color:var(--gold)" : "color:var(--dim)"}">${esc(n)}${PLAYERS[n] ? " ✓" : ""}</span>`).join("")}</div>
  ${isHost() ? `<div class="host"><span class="kicker">Start</span><p class="small mute" style="margin:0">Die App lost 4 Zweierteams aus: je ein Mann und eine Frau, die nicht als Paar gekommen sind.</p><button class="btn wide" data-a="draw">Teams auslosen</button></div>` : `<p class="center mute">Wenn alle da sind, startet ${esc(HOST)} die Auslosung.</p>`}
  <button class="btn ghost" data-a="logout">Nicht ${esc(ME)}? Namen wechseln</button></div>`;
}
function drawView() {
  const my = teamOf(ME);
  const mate = my?.m.find((n) => n !== ME);
  const anim = JSON.stringify(S.teams || "") !== L.seenTeams;
  return `<div class="screen"><div class="stack" style="gap:6px"><span class="kicker">Die Auslosung hat gesprochen</span><h1>Eure Teams für heute</h1>${my ? `<p style="font-size:18px">Du spielst mit <b style="color:${T(my.id).c}">${esc(mate)}</b> im ${esc(T(my.id).name)}.</p>` : ""}</div>
  <div class="stack" style="gap:10px">${(S.teams || []).map((t, i) => { const d = T(t.id); return `<div class="teamcard" style="border-color:${d.c};${anim ? `animation-delay:${i * 0.35}s` : "animation:none"}"><span class="small" style="font-weight:600;color:${d.tc}">${esc(d.name)}</span><span class="names">${esc(t.m.join(" & "))}</span></div>`; }).join("")}</div>
  ${isHost() ? `<div class="grid2"><button class="btn ghost" data-a="draw">Neu auslosen</button><button class="btn" data-a="go-run">Los geht’s!</button></div>` : `<p class="center mute">${esc(HOST)} startet gleich das erste Spiel.</p>`}</div>`;
}

/* ---- Hauptansicht mit Tabs ---- */
const TABS = [["ablauf", "Ablauf"], ["spiele", "Spiele"], ["punkte", "Punkte"], ["geheim", "Geheim"], ["uhr", "Uhr"]];
function mainView() {
  const my = teamOf(ME);
  const titles = { ablauf: "Der Abend", spiele: S.game ? GAMES[S.game.id].name : "Spiele", punkte: "Spielstand", geheim: unlocked() ? "Die Aufdeckung" : "Geheime Fragen", uhr: "Countdown" };
  const body = { ablauf: tabAblauf, spiele: tabSpiele, punkte: tabPunkte, geheim: tabGeheim, uhr: tabUhr }[L.tab]();
  return `<header class="top"><span class="kicker">Silvester 2026 → 2027 · ${esc(ME)}</span><h1>${esc(titles[L.tab])}</h1>
  <div class="chips">${my ? teamChip(T(my.id), " · " + scores()[my.id]) : ""}<span class="chip">noch <b id="chip" style="color:var(--gold)">–</b></span></div></header>
  <section class="pad stack" style="padding-bottom:24px">${body}</section>
  <nav class="tabs">${TABS.map(([k, v]) => `<button class="${L.tab === k ? "on" : ""}" data-a="tab" data-k="${k}">${v}</button>`).join("")}</nav>
  ${S.final && !L.hideFinal ? `<div class="overlay">${siegerHTML(false)}<div class="pad" style="padding-bottom:40px"><button class="btn ghost wide" data-a="hide-final">Schließen</button></div></div>` : ""}`;
}

function tabAblauf() {
  const n = nowMin(), pt = partyTime();
  let cur = -1; PLAN.forEach((p, i) => { if (toMin(p.t) <= n) cur = i; });
  const g = S.game ? `<button class="card" data-a="tab" data-k="spiele" style="text-align:left;color:inherit;font:inherit;cursor:pointer;border-color:var(--pink)"><span class="kicker" style="color:var(--pink)">Gerade läuft</span><h3>${esc(GAMES[S.game.id].name)}</h3><span class="small mute">Tippen zum Mitspielen</span></button>` : "";
  return g + `<ul class="plan" style="padding:0">${PLAN.map((p, i) => {
    const cls = pt ? (i === cur ? "now" : i < cur ? "past" : "") : "";
    const act = p.game && isHost() ? `<button class="btn ${cls === "now" ? "dark" : "ghost"}" style="min-height:40px;margin-top:8px;font-size:15px" data-a="start-game" data-g="${p.game}">Spiel starten</button>` : p.clock ? `<button class="btn ${cls === "now" ? "dark" : "ghost"}" style="min-height:40px;margin-top:8px;font-size:15px" data-a="clock" data-m="${p.clock}">Countdown öffnen</button>` : "";
    return `<li class="${cls}"><span class="t">${p.t}</span><div><b>${esc(p.h)}</b>${cls === "now" ? ' <span class="chip" style="background:var(--night);color:var(--gold);border:0;padding:2px 10px;font-size:12px">Jetzt</span>' : ""}<p>${esc(p.d)}</p>${act}</div></li>`;
  }).join("")}</ul>`;
}

function kidsBlock() {
  const k = S.game?.kids;
  if (!k) return "";
  const picked = Object.values(k), rest = KIDS.map((x) => x.n).filter((n) => !picked.includes(n));
  return `<div class="card stack" style="gap:8px"><span class="small" style="font-weight:600;color:var(--gold)">Kinderrunde – diese Kinder spielen mit:</span>
  <div class="grid2" style="gap:6px">${TEAMS.map((t) => k[t.id] ? `<span style="display:flex;align-items:center;gap:8px"><span class="dot" style="background:${t.c}"></span>${esc(k[t.id])}</span>` : "").join("")}</div>
  ${rest.length ? `<span class="tiny mute">Nächstes Mal dran: ${esc(rest.join(", "))}</span>` : ""}
  ${picked.includes("Marlene") && S.game.id === "activity" ? `<span class="tiny" style="color:var(--teal)">Für Marlene: „Bilder“ wählen – da gibt’s Begriffe zum Anschauen.</span>` : ""}</div>`;
}
function timerHTML() {
  const left = timerLeft();
  return `<div class="card center" style="padding:14px"><div class="big timer js-timer ${left <= 0 ? "end" : ""}">${mmss(Math.ceil(left))}</div>
  ${isHost() ? `<div class="row" style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px"><button class="btn" data-a="t-go">${S.game?.running ? "Pause" : "Start"}</button><button class="btn ghost" data-a="t-reset">Zurück</button>${[30, 60, 90].map((s) => `<button class="btn ghost" style="${(S.game?.dur || 60) === s ? "border-color:var(--gold);color:var(--gold)" : ""}" data-a="t-dur" data-s="${s}">${s} s</button>`).join("")}</div>` : `<p class="tiny mute" style="margin:6px 0 0">Der Timer läuft auf allen Handys gleich.</p>`}</div>`;
}
function hostGamePanel() {
  if (!isHost()) return "";
  const g = S.game, def = GAMES[g.id];
  let award = "";
  if (g.id === "mtwi") award = `<span class="small">Wer hat die Challenge gewonnen? (${def.win} Punkte)</span>` + awardRow(def.win, "Minute to Win It: " + CHALLENGES[g.ch || 0].h);
  if (g.id === "activity") award = `<span class="small">Begriff erraten? (+1)</span>` + awardRow(1, "Activity");
  if (g.id === "wachs") award = `<span class="small">Lustigste Deutung (+2)</span>` + awardRow(2, "Wachsgießen");
  if (g.id === "werbinich") award = `<span class="small">Zuerst erraten (+1)</span>` + awardRow(1, "Wer bin ich?");
  return `<div class="host"><span class="kicker">${esc(def.name)}</span>${award}
  ${def.kids ? `<div class="grid2"><button class="btn gold" data-a="kids">Kinderrunde auslosen</button><button class="btn ghost" data-a="kids-off">Ohne Kinder</button></div>` : ""}
  <span class="small mute">Anderes Spiel starten:</span><div class="grid2">${GAME_ORDER.filter((id) => id !== g.id).map((id) => `<button class="btn ghost" style="min-height:44px;font-size:15px" data-a="start-game" data-g="${id}">${esc(GAMES[id].name)}</button>`).join("")}</div>
  <button class="btn ghost" data-a="end-game">Spiel beenden</button></div>`;
}
function tabSpiele() {
  const g = S.game;
  if (!g) {
    return `<p class="mute">Gerade läuft kein Spiel. ${isHost() ? "Wähle eins aus:" : `${esc(HOST)} startet das nächste Spiel.`}</p>
    ${GAME_ORDER.map((id) => `<div class="card stack" style="gap:6px"><h3>${esc(GAMES[id].name)}</h3><p class="small mute" style="margin:0">${esc(GAMES[id].rule)}</p>${isHost() ? `<button class="btn" data-a="start-game" data-g="${id}">Starten</button>` : ""}</div>`).join("")}`;
  }
  const def = GAMES[g.id];
  let body = "";
  if (g.id === "mtwi") {
    const c = CHALLENGES[g.ch || 0];
    body = `<div class="card stack" style="gap:6px;border-color:var(--gold)"><span class="kicker">Challenge ${(g.ch || 0) + 1} von ${CHALLENGES.length}</span><h2>${esc(c.h)}</h2><p style="margin:0">${esc(c.r)}</p><span class="tiny mute">Material: ${esc(c.m)}</span>
    ${isHost() ? `<div class="grid2" style="margin-top:6px"><button class="btn ghost" data-a="ch" data-d="1">Nächste</button><button class="btn ghost" data-a="ch" data-d="r">Zufall</button></div>` : ""}</div>` + kidsBlock() + timerHTML();
  } else if (g.id === "activity") {
    const a = L.act;
    body = kidsBlock() + `<div class="card stack" style="gap:10px;text-align:center">
    <div class="grid2" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[["k", "Kinder"], ["e", "Erwachsene"], ["b", "Bilder"]].map(([k, v]) => `<button class="btn ${a.lvl === k ? "gold" : "ghost"}" style="min-height:44px;font-size:15px;padding:6px" data-a="lvl" data-l="${k}">${v}</button>`).join("")}</div>
    ${a.word ? `<span class="chip" style="align-self:center">${esc(a.mode)}</span>${a.show ? `<div class="word">${a.pic ? `<div style="font-size:90px;line-height:1.1">${a.pic}</div>` : ""}${esc(a.word)}</div>` : `<div class="cover word">verdeckt</div>`}<button class="btn gold" data-a="a-show">${a.show ? "Verdecken" : "Nur ich schaue: zeigen"}</button>` : `<p class="mute" style="margin:0">Wer dran ist, zieht hier am eigenen Handy einen Begriff.</p>`}
    <button class="btn" data-a="a-new">Neuen Begriff ziehen</button></div>` + timerHTML();
  } else if (g.id === "quiz") body = quizHTML(false);
  else if (g.id === "karaoke") {
    const k = g.kar;
    body = `<div class="card center stack" style="gap:6px;border-color:var(--pink)">${k ? `<span class="kicker">Jetzt singt</span><div class="word">${esc(k.singer)}</div>${k.kid ? `<p style="margin:0">im Duett mit <b>${esc(k.kid)}</b></p>` : ""}<p class="quote" style="color:var(--gold);margin:8px 0 0">${esc(k.song)}</p>` : `<div class="word">Wer singt als Nächstes?</div>`}</div>
    <p class="small mute" style="margin:0">Song auf YouTube mit „Karaoke“ suchen und auf den Fernseher streamen.</p>
    ${isHost() ? `<div class="host"><span class="kicker">Glücksrad</span><div class="grid2"><button class="btn" data-a="kar" data-k="0">Drehen</button><button class="btn gold" data-a="kar" data-k="1">Mit Kind drehen</button></div>
    ${k ? `<div class="grid2"><button class="btn ghost" data-a="kar-pts" data-p="2">Gesungen +2</button><button class="btn ghost" data-a="kar-pts" data-p="-1">Gekniffen −1</button></div>` : ""}</div>` : ""}`;
  } else if (g.id === "wachs") {
    body = kidsBlock() + `<div class="card"><p style="margin-top:0">Wachs auf einem alten Löffel über einer Kerze schmelzen und mit Schwung in kaltes Wasser gießen. Figur gegen das Licht halten und deuten. Bei den Kindern hilft ein Erwachsener.</p>
    <table style="width:100%;border-collapse:collapse">${WACHS.map(([a, b]) => `<tr><th style="text-align:left;padding:7px 6px 7px 0;border-bottom:1px solid var(--line)">${esc(a)}</th><td style="padding:7px 0;border-bottom:1px solid var(--line);color:var(--soft)">${esc(b)}</td></tr>`).join("")}</table></div>`;
  } else if (g.id === "werbinich") {
    const w = L.wbi;
    body = kidsBlock() + `<div class="card center stack" style="gap:10px">${w.fig ? (w.show ? `<div class="word">${esc(w.fig)}</div>` : `<div class="cover word">verdeckt</div>`) : `<div class="word">Figur ziehen</div>`}
    <div class="grid2"><button class="btn" data-a="w-new">Neue Figur</button>${w.fig ? `<button class="btn gold" data-a="w-show">${w.show ? "Verdecken" : "Zeigen"}</button>` : ""}</div></div>`;
  }
  return `<p class="mute" style="margin:0">${esc(def.rule)}</p>${body}${hostGamePanel()}`;
}

function quizHTML(tv) {
  const qz = S.quiz || { i: 0 }, i = qz.i || 0, q = DFO[i], show = !!qz.show;
  const ans = QUIZ[String(i)] || {}, mine = ans[ME];
  const count = ADULTS.filter((n) => n in ans).length;
  const opts = q.o.map((o, k) => {
    let cls = "opt";
    if (show) cls += k === q.a ? " ok" : mine === k ? " bad" : "";
    else if (mine === k) cls += " sel";
    const who = show && tv ? ` <span class="tiny mute">${esc(ADULTS.filter((n) => ans[n] === k).join(", "))}</span>` : "";
    return `<button class="${cls}" ${tv || show || !ME ? "disabled" : `data-a="quiz-pick" data-k="${k}"`}>${"ABCD"[k]}) ${esc(o)}${who}</button>`;
  }).join("");
  return `<div class="card stack" style="gap:10px${tv ? ";max-width:1000px;width:100%;text-align:left" : ""}"><span class="kicker">Frage ${i + 1} von ${DFO.length} · ${count} von ${ADULTS.length} haben geantwortet</span><h2>${esc(q.q)}</h2>${opts}
  ${show && q.f ? `<p class="small mute" style="margin:0">${esc(q.f)}</p>` : ""}
  ${!tv && show && mine != null ? `<p style="margin:0;font-weight:600;color:${mine === q.a ? "var(--teal)" : "var(--pink)"}">${mine === q.a ? "Richtig – 1 Punkt fürs Team!" : "Leider daneben."}</p>` : ""}
  ${!tv && !show && mine == null ? `<p class="small mute" style="margin:0">Tipp deine Antwort an. Niemand sieht sie vor der Auflösung.</p>` : ""}</div>
  ${!tv && isHost() ? `<div class="host"><span class="kicker">Quiz</span>${show ? "" : `<button class="btn" data-a="quiz-show">Lösung zeigen &amp; Punkte vergeben</button>`}<div class="grid2"><button class="btn ghost" data-a="quiz-nav" data-d="-1" ${i === 0 ? "disabled" : ""}>Zurück</button><button class="btn gold" data-a="quiz-nav" data-d="1" ${i === DFO.length - 1 ? "disabled" : ""}>Nächste Frage</button></div></div>` : ""}`;
}

function tabPunkte() {
  const r = ranking(), my = teamOf(ME)?.id;
  const log = (S.log || []).slice(-15).reverse();
  return `${r.map((t, i) => `<div class="rank" style="border-left-color:${t.c};${t.id === my ? "box-shadow:0 0 0 1.5px " + t.c : ""}"><span class="big" style="font-size:22px;color:${i === 0 ? "var(--gold)" : "var(--mute)"}">${i + 1}</span><div style="display:flex;flex-direction:column"><span style="font-weight:600;color:${t.tc}">${esc(t.name)}</span><span class="small mute">${esc(t.m.join(" & "))} · ${S.joker?.[t.id] ? "Joker eingesetzt" : "Joker frei"}</span></div><b class="big">${t.pts}</b></div>`).join("")}
  ${isHost() ? `<div class="host"><span class="kicker">Punkte</span><span class="small mute">Bonus oder Korrektur:</span>${awardRow(1, "Bonus")}${awardRow(-1, "Korrektur")}
  <button class="btn ghost" data-a="undo" ${(S.log || []).length ? "" : "disabled"}>Letzten Eintrag zurücknehmen</button>
  ${S.game ? `<span class="small mute">Joker für „${esc(GAMES[S.game.id].name)}“ (verdoppelt die Punkte):</span><div class="grid2">${TEAMS.map((t) => `<button class="tbtn" style="background:${t.bg};color:${t.tc};border-color:${t.c}" ${S.joker?.[t.id] ? "disabled" : ""} data-a="joker" data-t="${t.id}">Joker ${t.short}</button>`).join("")}</div>` : `<span class="tiny mute">Joker lassen sich setzen, sobald ein Spiel läuft.</span>`}
  <button class="btn gold" data-a="final">${S.final ? "Siegerehrung beenden" : "Siegerehrung starten"}</button></div>` : ""}
  <h3 style="margin-top:6px">Verlauf</h3><div class="log">${log.length ? log.map((e) => `<div><span>${esc(e.g)}</span><span style="color:${T(e.t)?.tc};white-space:nowrap">${e.p > 0 ? "+" : ""}${e.p} ${esc(T(e.t)?.short)}</span></div>`).join("") : `<p class="mute">Noch keine Punkte.</p>`}</div>`;
}

/* ---- Geheime Fragen ---- */
const STEPS = VQ.length + TQ.length;
function tabGeheim() {
  if (unlocked()) return revealTab();
  const A = ANSWERS[ME] || {};
  const done = ADULTS.filter((n) => ANSWERS[n]?.done);
  const status = `<div class="card stack" style="gap:8px"><b>${done.length} von ${ADULTS.length} fertig</b><div class="prog"><i style="width:${Math.round((done.length / ADULTS.length) * 100)}%"></i></div><div class="chips">${ADULTS.map((n) => `<span class="chip" style="${ANSWERS[n]?.done ? "color:var(--gold);border-color:var(--gold)" : "color:var(--dim)"}">${esc(n)}</span>`).join("")}</div></div>`;
  const hostBox = isHost() ? `<div class="host"><span class="kicker">Aufdeckung</span><p class="small mute" style="margin:0">Die Antworten werden um 0:00 Uhr freigeschaltet.</p><button class="btn ghost" data-a="force">Jetzt schon freischalten</button></div>` : "";
  const flow = geheimFlow(A, status);
  return flow + hostBox;
}
function geheimFlow(A, status) {
  if (A.done && !L.editing) return `<div class="card center stack" style="gap:8px;border-color:var(--gold)"><h2>Fertig, ${esc(ME)}!</h2><p class="mute" style="margin:0">Deine Antworten bleiben bis Mitternacht unter Verschluss.</p><button class="btn ghost" data-a="g-edit">Antworten ändern</button></div>` + status;
  const s = Math.min(L.step, STEPS);
  const head = `<div class="stack" style="gap:8px"><span class="kicker">🔒 Geheim bis Mitternacht · nur du siehst das</span><div class="prog"><i style="width:${Math.round((s / STEPS) * 100)}%"></i></div></div>`;
  if (s < VQ.length) {
    const q = VQ[s], cur = A.votes?.[q.id];
    return head + `<span class="small mute">Frage ${s + 1} von ${STEPS} · Wer am ehesten …</span><h2>${esc(q.q)}</h2><div class="grid2">${ADULTS.map((n) => `<button class="btn name ${cur === n ? "sel" : ""}" data-a="g-vote" data-n="${esc(n)}">${esc(n)}</button>`).join("")}</div>${s > 0 ? `<button class="btn ghost" data-a="g-back">Zurück</button>` : ""}` + status;
  }
  if (s < STEPS) {
    const q = TQ[s - VQ.length];
    return head + `<span class="small mute">Frage ${s + 1} von ${STEPS} · wird anonym vorgelesen</span><h2>${esc(q.q)}</h2><textarea id="ans" maxlength="200" placeholder="Deine Antwort">${esc(A.texts?.[q.id] || "")}</textarea><div class="grid2"><button class="btn ghost" data-a="g-back">Zurück</button><button class="btn gold" data-a="g-next">Weiter</button></div>`;
  }
  return head + `<h2>Alles beantwortet?</h2><p class="mute">Nach dem Abschicken kannst du bis Mitternacht noch ändern.</p><div class="grid2"><button class="btn ghost" data-a="g-back">Zurück</button><button class="btn" data-a="g-done">Abschicken</button></div>`;
}
function slides() {
  const out = [{ k: "intro" }];
  VQ.forEach((q) => out.push({ k: "v", q }));
  (S.reveal?.order || []).forEach((x) => { const [qid, n] = x.split("|"); const q = TQ.find((t) => t.id === qid); const t = (ANSWERS[n]?.texts?.[qid] || "").trim(); if (q && t) out.push({ k: "t", q, t, n }); });
  out.push({ k: "end" });
  return out;
}
function slideHTML(tv) {
  const sl = slides(), i = Math.min(S.reveal?.i || 0, sl.length - 1), s = sl[i], show = !!S.reveal?.show;
  let b = "";
  if (s.k === "intro") b = `<h1>Die große Aufdeckung</h1><p class="mute">Erst die Abstimmungen, dann die anonymen Antworten – ratet, wer sie geschrieben hat. Richtig geraten bringt dem Team 1 Punkt.</p>`;
  else if (s.k === "end") b = `<h1>Das war’s!</h1><p class="mute">Gleich folgt die Siegerehrung.</p>`;
  else if (s.k === "v") {
    const c = {}; ADULTS.forEach((n) => { const v = ANSWERS[n]?.votes?.[s.q.id]; if (v) c[v] = (c[v] || 0) + 1; });
    const rows = Object.entries(c).sort((a, b) => b[1] - a[1]), mx = rows[0]?.[1] || 1, tot = rows.reduce((a, r) => a + r[1], 0);
    b = `<span class="kicker">Wer am ehesten …</span><h2 style="${tv ? "font-size:clamp(32px,4vw,58px)" : ""}">${esc(s.q.q)}</h2>${show ? `<div class="bars" style="width:100%">${rows.map(([n, v]) => `<div class="bar ${v === mx ? "win" : ""}"><span style="text-align:left">${esc(n)}</span><div class="tr"><i data-w="${Math.round((v / mx) * 100)}" style="width:0"></i></div><span>${v}</span></div>`).join("") || `<p class="mute">Keine Stimmen.</p>`}</div>` : `<p class="mute">${tot} Stimmen abgegeben. Erst tippen, dann aufdecken!</p>`}`;
  } else {
    const t = teamOf(s.n);
    b = `<span class="kicker">${esc(s.q.q)}</span><p class="quote" style="${tv ? "font-size:clamp(30px,4vw,60px)" : ""}">„${esc(s.t)}“</p>${show ? `<p style="font-size:${tv ? "34px" : "22px"};margin:0">geschrieben von <b style="color:${t ? T(t.id).c : "var(--pink)"}">${esc(s.n)}</b></p>` : `<p class="mute">Wer war’s?</p>`}`;
  }
  return { html: `<span class="tiny mute">${i + 1} / ${sl.length}</span>${b}`, s, i, n: sl.length, show };
}
function revealTab() {
  if (!S.reveal?.on) {
    return `<div class="card stack" style="gap:8px"><h2>Freigeschaltet!</h2><p class="mute" style="margin:0">${isHost() ? "Starte die Aufdeckung, sobald alle wieder drinnen sind. Am besten auf dem Fernseher zeigen." : `${esc(HOST)} startet die Aufdeckung gleich.`}</p>${isHost() ? `<button class="btn" data-a="rev-start">Aufdeckung starten</button>` : ""}</div>`;
  }
  const r = slideHTML(false);
  const can = (r.s.k === "v" || r.s.k === "t") && !r.show;
  return `<div class="card stack" style="gap:10px">${r.html}</div>${isHost() ? `<div class="host"><span class="kicker">Aufdeckung</span>${can ? `<button class="btn" data-a="rev-show">Aufdecken</button>` : ""}
  ${r.s.k === "t" && r.show ? `<span class="small mute">Richtig geraten (+1):</span>${awardRow(1, "Richtig geraten")}` : ""}
  <div class="grid2"><button class="btn ghost" data-a="rev-nav" data-d="-1" ${r.i === 0 ? "disabled" : ""}>Zurück</button><button class="btn gold" data-a="rev-nav" data-d="1" ${r.i >= r.n - 1 ? "disabled" : ""}>Weiter</button></div></div>` : ""}`;
}

/* ---- Uhr ---- */
function tabUhr() {
  return `<div class="grid2" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[["mitternacht", "Mitternacht"], ["kinder", "Kinder 20:00"], ["test", "Test 10 s"]].map(([k, v]) => `<button class="btn ${L.clock === k ? "" : "ghost"}" style="min-height:44px;font-size:15px;padding:6px" data-a="clock" data-m="${k}">${v}</button>`).join("")}</div>
  <div class="card center" style="padding:30px 10px"><p class="kicker" id="cdlab" style="margin:0 0 6px"></p><div class="big" id="cd" style="font-size:clamp(54px,17vw,92px)">–</div></div>
  <p class="small mute">Um 20:00 Uhr ist in Pakistan Mitternacht – Zeit für den Kinder-Countdown.</p>
  ${isHost() ? `<div class="host"><span class="kicker">Fernseher</span><p class="small mute" style="margin:0">Öffne auf dem Fernseher oder Laptop diesen Link:</p><code style="overflow-wrap:anywhere;color:var(--gold)">${esc(tvLink())}</code><span class="small mute">Was zeigt der Fernseher?</span>
  <div class="grid2">${[["auto", "Automatisch"], ["countdown", "Countdown"], ["punkte", "Spielstand"], ["spiel", "Aktuelles Spiel"], ["aufdeckung", "Aufdeckung"], ["sieger", "Siegerehrung"]].map(([k, v]) => `<button class="btn ${(S.tv || "auto") === k ? "gold" : "ghost"}" style="min-height:44px;font-size:15px" data-a="tv" data-k="${k}">${v}</button>`).join("")}</div></div>` : ""}
  ${isHost() ? `<div class="host"><span class="kicker">Neustart</span><p class="small mute" style="margin:0">Löscht Teams, Punkte, Anmeldungen und alle Antworten – zum Beispiel nach dem Testen. Alle landen wieder in der Anmeldung.</p><button class="btn ghost" data-a="reset">Alles zurücksetzen</button></div>` : ""}
  <button class="btn ghost" data-a="logout">Namen wechseln (${esc(ME)})</button>`;
}
function tvLink() { const u = new URL(location.href); u.search = ""; u.searchParams.set("r", ROOM); if (DEMO) u.searchParams.set("demo", "1"); u.searchParams.set("tv", "1"); return u.toString(); }

/* ---- Siegerehrung ---- */
function siegerHTML(tv) {
  const r = ranking(), w = r[0];
  if (!w) return "";
  const order = [r[1], r[0], r[2], r[3]].filter(Boolean), H = { 0: 1, 1: 0.72, 2: 0.52, 3: 0.34 };
  const max = tv ? 34 : 26;
  return `<div class="${tv ? "tvwrap" : "screen"}" style="justify-content:flex-start;padding-top:${tv ? "6vh" : "60px"}"><span class="kicker" style="font-size:${tv ? "26px" : "16px"}">Siegerehrung Silvester 2026/27</span>
  <h1 style="color:${w.c};font-size:${tv ? "clamp(56px,7vw,110px)" : "44px"}">${esc(w.name)}!</h1><p style="font-size:${tv ? "30px" : "19px"};margin:0">${esc(w.m.join(" & "))} · ${w.pts} Punkte</p>
  <div class="podium" style="width:100%;max-width:${tv ? "1000px" : "520px"};margin-top:${tv ? "6vh" : "30px"}">${order.map((t) => { const pl = r.indexOf(t); return `<div><span style="font-weight:600;color:${t.tc};font-size:${tv ? "22px" : "14px"}">${esc(t.short)} · ${t.pts}</span><div class="blk" style="background:${t.c};height:${(H[pl] * max).toFixed(1)}vh">${pl + 1}</div></div>`; }).join("")}</div></div>`;
}

/* ---- Fernseher ---- */
function tvView() {
  const mode = S.tv || "auto";
  let m = mode;
  if (mode === "auto") m = S.final ? "sieger" : unlocked() && S.reveal?.on ? "aufdeckung" : S.game?.id === "quiz" ? "spiel" : S.game?.running ? "spiel" : "countdown";
  const bar = `<div class="tvbar">${ranking().map((t) => `<span style="display:inline-flex;align-items:center;gap:10px;color:${t.tc}"><span class="dot" style="background:${t.c};width:14px;height:14px"></span>${esc(t.short)} ${t.pts}</span>`).join("")}</div>`;
  if (!S.teams) return `<div class="tvwrap"><span class="kicker" style="font-size:26px">Silvester 2026 → 2027</span><h1>Willkommen!</h1><p style="font-size:28px" class="mute">${ADULTS.filter((n) => PLAYERS[n]).length} von ${ADULTS.length} sind angemeldet.</p></div>`;
  if (m === "sieger") return siegerHTML(true);
  if (m === "aufdeckung" && S.reveal?.on) { const r = slideHTML(true); return `<div class="tvwrap" style="align-items:flex-start;text-align:left;max-width:1200px;margin:0 auto">${r.html}</div>` + bar; }
  if (m === "punkte") return `<div class="tvwrap"><h1>Spielstand</h1><div class="stack" style="width:min(900px,90vw);gap:14px">${ranking().map((t, i) => `<div class="rank" style="border-left-color:${t.c};font-size:28px"><span class="big" style="font-size:36px;color:${i ? "var(--mute)" : "var(--gold)"}">${i + 1}</span><div style="text-align:left;display:flex;flex-direction:column"><span style="font-weight:600;color:${t.tc}">${esc(t.name)}</span><span class="mute" style="font-size:20px">${esc(t.m.join(" & "))}</span></div><b class="big" style="font-size:56px">${t.pts}</b></div>`).join("")}</div></div>`;
  if (m === "spiel" && S.game) {
    const g = S.game;
    if (g.id === "quiz") return `<div class="tvwrap">${quizHTML(true)}</div>` + bar;
    const sub = g.id === "mtwi" ? CHALLENGES[g.ch || 0].h : g.id === "karaoke" && g.kar ? `${g.kar.singer}${g.kar.kid ? " & " + g.kar.kid : ""} – ${g.kar.song}` : "";
    return `<div class="tvwrap"><span class="kicker" style="font-size:28px">${esc(GAMES[g.id].name)}</span>${sub ? `<h1>${esc(sub)}</h1>` : ""}<div class="big js-timer tvclock" style="color:var(--gold)">${mmss(Math.ceil(timerLeft()))}</div></div>` + bar;
  }
  return `<div class="tvwrap"><span class="kicker" style="font-size:clamp(20px,2.4vw,34px)">Noch bis 2027</span><div class="big tvclock" id="cd">–</div><div style="display:flex;align-items:baseline;gap:22px"><span class="big" style="font-size:clamp(30px,3.5vw,56px);color:var(--dim)">2026</span><span style="color:var(--gold);font-size:40px">→</span><span class="big" style="font-size:clamp(40px,5vw,80px);color:var(--gold)">2027</span></div>${S.game ? `<p class="mute" style="font-size:24px">Gerade: ${esc(GAMES[S.game.id].name)}</p>` : ""}</div>` + bar;
}

/* ---------- Rendern ---------- */
let pending = false;
function view() {
  if (!ROOM) return noRoom();
  if (ERR) return `<div class="screen center"><h1>Keine Verbindung</h1><p class="mute">${esc(ERR)}</p><button class="btn" onclick="location.reload()">Neu laden</button></div>`;
  if (!READY) return `<div class="screen center"><h1>Silvester 2026/27</h1><p class="mute">Verbinde …</p></div>`;
  if (TV) return tvView();
  if (!ME) return loginView();
  if (!S.phase || S.phase === "lobby") return lobbyView();
  if (S.phase === "teams") return drawView();
  return mainView();
}
function render() {
  if (document.activeElement?.tagName === "TEXTAREA") { pending = true; return; }
  pending = false;
  const y = scrollY;
  $app.innerHTML = view();
  scrollTo(0, y);
  requestAnimationFrame(() => document.querySelectorAll(".bar i[data-w]").forEach((i) => (i.style.width = i.dataset.w + "%")));
  celebrate();
  tick();
}
document.addEventListener("focusout", () => setTimeout(() => { if (pending) render(); }, 50));
function celebrate() {
  const sig = JSON.stringify(S.teams || "");
  if (S.phase === "teams" && sig !== L.seenTeams) { L.seenTeams = sig; fx.go(4000); }
  if (S.final && !L.seenFinal) { L.seenFinal = true; L.hideFinal = false; fx.go(9000); if (!TV) render(); }
  if (!S.final) L.seenFinal = false;
}

/* ---------- Uhr-Ticker ---------- */
function tick() {
  const now = Date.now();
  const chip = document.getElementById("chip");
  if (chip) { const l = MIDNIGHT - now; chip.textContent = l > 0 ? hms(l) : "Frohes Neues!"; }
  const left = timerLeft();
  document.querySelectorAll(".js-timer").forEach((e) => { e.textContent = mmss(Math.ceil(left)); e.classList.toggle("end", left <= 0); });
  if (S.game?.running && left <= 0 && L.timerBeep !== S.game.end) { L.timerBeep = S.game.end; beep(880, 1.2); }
  const cd = document.getElementById("cd");
  if (cd) {
    let tgt, lab, msg;
    if (TV || L.clock === "mitternacht") { tgt = MIDNIGHT.getTime(); lab = "bis 2027"; msg = "Prosit Neujahr!"; }
    else if (L.clock === "kinder") { const d = new Date(); d.setHours(20, 0, 0, 0); tgt = d.getTime(); lab = "Kinder-Countdown – Mitternacht in Pakistan"; msg = "Frohes Neues!"; }
    else { tgt = L.testEnd; lab = "Probelauf"; msg = "Prosit Neujahr!"; }
    const lb = document.getElementById("cdlab"); if (lb) lb.textContent = lab;
    const diff = tgt - now, key = L.clock + tgt;
    if (diff > 0) { const s = Math.ceil(diff / 1000); cd.textContent = s <= 10 ? s : hms(diff); cd.style.color = s <= 10 ? "var(--gold)" : ""; }
    else if (diff > -20 * 60000) { cd.textContent = msg; cd.style.color = "var(--gold)"; if (!L.boomed[key]) { L.boomed[key] = 1; fx.go(10000); beep(660, 0.4); setTimeout(() => beep(990, 1.2), 300); } }
    else cd.textContent = "00:00:00";
  }
  if (!TV && ME && S.phase === "running" && L.tab === "geheim" && unlocked() && !document.querySelector("[data-unl]")) { /* nach Mitternacht neu zeichnen */ if (!L.unlRendered) { L.unlRendered = true; render(); } }
  const m = new Date().getMinutes();
  if (m !== L.lastMin) { const first = L.lastMin === undefined; L.lastMin = m; if (!first && L.tab === "ablauf" && !TV) render(); }
}

/* ---------- Aktionen ---------- */
const ACT = {
  login(el) { ME = el.dataset.n; lsSet("me", ME); put("players", ME, { at: Date.now() }); render(); },
  logout() { ask("Namen wechseln?", "Ja", () => { ME = null; lsSet("me", null); render(); }); },
  tab(el) { L.tab = el.dataset.k; lsSet("tab", L.tab); render(); scrollTo(0, 0); },
  draw() {
    const men = COUPLES.map((c) => c[0]), women = COUPLES.map((c) => c[1]);
    let w; do { w = shuffle(women); } while (w.some((x, i) => x === women[i]));
    const ids = shuffle(TEAMS.map((t) => t.id));
    const teams = men.map((m, i) => ({ id: ids[i], m: [m, w[i]] })).sort((a, b) => TEAMS.findIndex((t) => t.id === a.id) - TEAMS.findIndex((t) => t.id === b.id));
    save({ phase: "teams", teams, log: [], joker: {} });
  },
  "go-run"() { save({ phase: "running" }); },
  "start-game"(el) {
    const id = el.dataset.g, patch = { game: { id, run: Date.now(), ch: 0, dur: 60, left: 60, running: false, end: 0, kids: null } };
    if (id === "quiz") patch.quiz = { i: 0, show: false, awarded: {} };
    save(patch); L.tab = "spiele"; lsSet("tab", "spiele"); render(); scrollTo(0, 0);
  },
  "end-game"() { save({ game: null }); },
  ch(el) { const n = CHALLENGES.length, cur = S.game.ch || 0; save({ "game.ch": el.dataset.d === "r" ? Math.floor(Math.random() * n) : (cur + 1) % n, "game.running": false, "game.left": S.game.dur || 60 }); },
  kids() {
    const plays = S.kidPlays || {};
    const order = shuffle(KIDS.map((k) => k.n)).sort((a, b) => (plays[a] || 0) - (plays[b] || 0));
    const ids = shuffle(TEAMS.map((t) => t.id)), kids = {}, patch = {};
    ids.forEach((id, i) => { kids[id] = order[i]; patch["kidPlays." + order[i]] = inc(1); });
    patch["game.kids"] = kids; save(patch);
  },
  "kids-off"() { save({ "game.kids": null }); },
  "t-go"() {
    audio();
    const g = S.game;
    if (g.running) save({ "game.running": false, "game.left": Math.max(0, (g.end - Date.now()) / 1000) });
    else { const left = (g.left ?? g.dur) <= 0 ? g.dur : (g.left ?? g.dur); save({ "game.running": true, "game.end": Date.now() + left * 1000 }); }
  },
  "t-reset"() { save({ "game.running": false, "game.left": S.game.dur || 60 }); },
  "t-dur"(el) { const s = +el.dataset.s; save({ "game.dur": s, "game.left": s, "game.running": false }); },
  pts(el) { addPoints(el.dataset.t, +el.dataset.p, el.dataset.l); },
  undo() { const log = (S.log || []).slice(0, -1); ask("Letzten Punkte-Eintrag zurücknehmen?", "Zurücknehmen", () => save({ log })); },
  joker(el) { const t = T(el.dataset.t); ask(`Joker für ${t.name} auf „${GAMES[S.game.id].name}“ setzen? Punkte in diesem Spiel zählen doppelt.`, "Joker setzen", () => save({ ["joker." + t.id]: S.game.run })); },
  final() { save({ final: !S.final, tv: "auto" }); },
  "hide-final"() { L.hideFinal = true; render(); },
  lvl(el) { L.act.lvl = el.dataset.l; render(); },
  "a-new"() {
    const a = L.act; a.mode = rnd(MODES); a.show = false; a.pic = null;
    if (a.lvl === "b") { const [w, p] = rnd(WORDS_PICTURE); a.word = w; a.pic = p; a.mode = rnd(["Pantomime", "Zeichnen"]); }
    else a.word = rnd(a.lvl === "k" ? WORDS_KIDS : WORDS_ADULTS);
    render();
  },
  "a-show"() { L.act.show = !L.act.show; render(); },
  "w-new"() { L.wbi = { fig: rnd(WBI), show: false }; render(); },
  "w-show"() { L.wbi.show = !L.wbi.show; render(); },
  kar(el) { const singer = rnd(ADULTS), kid = el.dataset.k === "1" ? rnd(KIDS).n : null; save({ "game.kar": { singer, kid, song: rnd(SONGS), team: teamOf(singer)?.id || null } }); },
  "kar-pts"(el) { const k = S.game.kar; if (!k?.team) return; addPoints(k.team, +el.dataset.p, "Karaoke: " + k.singer); },
  "quiz-pick"(el) { if (S.quiz?.show) return; put("quiz", String(S.quiz?.i || 0), { [ME]: +el.dataset.k }); },
  "quiz-show"() {
    const i = S.quiz?.i || 0, q = DFO[i], ans = QUIZ[String(i)] || {};
    if (!S.quiz?.awarded?.[i]) {
      (S.teams || []).forEach((t) => { const c = t.m.filter((n) => ans[n] === q.a).length; if (c) addPoints(t.id, c, `Quiz Frage ${i + 1}`); });
    }
    save({ "quiz.show": true, ["quiz.awarded." + i]: true });
  },
  "quiz-nav"(el) { const i = Math.max(0, Math.min(DFO.length - 1, (S.quiz?.i || 0) + +el.dataset.d)); save({ "quiz.i": i, "quiz.show": !!S.quiz?.awarded?.[i] }); },
  "g-vote"(el) { const q = VQ[L.step]; put("answers", ME, { ["votes." + q.id]: el.dataset.n }); L.step++; render(); scrollTo(0, 0); },
  "g-back"() { saveText(); L.step = Math.max(0, L.step - 1); render(); },
  "g-next"() { saveText(); L.step++; render(); scrollTo(0, 0); },
  "g-done"() { put("answers", ME, { done: true }); L.editing = false; L.step = 0; render(); toast("Abgeschickt!"); },
  "g-edit"() { L.editing = true; L.step = 0; render(); },
  force() { ask("Die geheimen Antworten jetzt schon für alle freischalten?", "Freischalten", () => save({ "reveal.force": true })); },
  "rev-start"() { const order = []; TQ.forEach((q) => shuffle(ADULTS).forEach((n) => order.push(q.id + "|" + n))); save({ reveal: { ...(S.reveal || {}), on: true, i: 0, show: false, order } }); },
  "rev-show"() { save({ "reveal.show": true }); fx.go(1500); },
  "rev-nav"(el) { const n = slides().length; save({ "reveal.i": Math.max(0, Math.min(n - 1, (S.reveal?.i || 0) + +el.dataset.d)), "reveal.show": false }); },
  clock(el) { L.clock = el.dataset.m; if (L.clock === "test") L.testEnd = Date.now() + 10500; audio(); L.tab = "uhr"; render(); },
  tv(el) { save({ tv: el.dataset.k }); },
  reset() { ask("Wirklich alles zurücksetzen? Teams, Punkte und alle Antworten werden gelöscht.", "Zurücksetzen", async () => { try { await store.reset(); L.step = 0; L.editing = false; L.tab = "ablauf"; lsSet("tab", "ablauf"); await store.put("players", ME, { at: Date.now() }); toast("Alles zurückgesetzt"); } catch (e) { fail(e); } }); },
};
function saveText() { const ta = document.getElementById("ans"); if (!ta) return; const q = TQ[L.step - VQ.length]; if (q) put("answers", ME, { ["texts." + q.id]: ta.value.trim() }); }
document.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (!b || b.disabled) return; audio(); ACT[b.dataset.a]?.(b); });
document.addEventListener("keydown", (e) => {
  if (!isHost() || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if (L.tab === "geheim" && S.reveal?.on) { if (e.key === "ArrowRight") ACT["rev-nav"]({ dataset: { d: 1 } }); if (e.key === "ArrowLeft") ACT["rev-nav"]({ dataset: { d: -1 } }); if (e.key === " ") { e.preventDefault(); ACT["rev-show"](); } }
});

/* ---------- Start ---------- */
document.body.classList.toggle("tv", TV);
sky();
render();
if (ROOM) {
  createStore(ROOM, DEMO).then((st) => {
    store = st;
    let first = true;
    const to = setTimeout(() => { if (!READY) { ERR = "Die Datenbank antwortet nicht. Internet prüfen – oder die Firestore-Regeln sind noch nicht eingetragen."; render(); } }, 12000);
    st.onState((d) => { S = d || {}; if (first) { first = false; READY = true; clearTimeout(to); } render(); });
    st.onCol("players", (d) => { PLAYERS = d; if (ME && !TV && READY && !d[ME] && !L.rejoin) { L.rejoin = 1; st.put("players", ME, { at: Date.now() }).catch(() => {}).finally(() => setTimeout(() => (L.rejoin = 0), 3000)); } render(); });
    st.onCol("answers", (d) => { ANSWERS = d; if (!TV && ME && L.tab === "geheim" && document.activeElement?.tagName === "TEXTAREA") return; render(); });
    st.onCol("quiz", (d) => { QUIZ = d; render(); });
    if (ME) st.put("players", ME, { at: Date.now() }).catch(() => {});
  }).catch((e) => { console.error(e); ERR = "Verbindung zur Datenbank fehlgeschlagen."; render(); });
}
setInterval(tick, 250);
