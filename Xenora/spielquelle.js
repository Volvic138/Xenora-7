import * as T from "three";
import { team, regions, story, chapters, builds, jobs } from "./daten.js";
import {
  scene,
  breeze,
  cam,
  renderer,
  world,
  title,
  space,
  hero,
  dust,
  stars,
  orb,
  flight,
  light,
  group,
  obj,
  ball,
  box,
  person,
  animal,
  walk,
  stream,
  ground,
  height,
  place,
  zone,
  dist,
  loc,
  hut,
  items,
  fire,
  rain,
  clamp,
  sin,
  cos,
  hypot,
  floor,
  min,
  max,
  abs,
  rng,
} from "./welt.js";
import {
  prefs,
  unlock,
  toggleMute,
  setVol,
  sfx,
  updateAudio,
} from "./audio.js";
const ui = document.querySelector("#ui"),
  shade = document.querySelector("#shade"),
  flash = document.querySelector("#flash"),
  key = "xenora7-save-v1",
  home = loc(0),
  pad = (n) => String(n).padStart(3, "0"),
  types = ["Holz", "Metall", "Frucht", "Wasser", "Kristall"],
  building = Object.keys(builds),
  names = ["Logbuch", "Rucksack", "Bauen", "Crew", "Karte", "Optionen"],
  keys = new Set(),
  rand = rng(747);
const inventory = () =>
  types
    .map((k) => `${k}: <b class="mint">${S.bag[k]}</b>`)
    .join(" &nbsp; · &nbsp; ");
function open(n, keep = false) {
  let scroll = keep ? document.querySelector(".panel")?.scrollTop : 0;
  if (!keep && !panel) sfx("open");
  panel = n;
  keys.clear();
  document.exitPointerLock?.();
  let body = "";
  if (n === "Abgleich")
    body = `<small>Endeavour · Diagnose</small><h2>${objective().name}</h2><p>Verbinde die Frequenzen in ${S.q % 2 ? "absteigender" : "aufsteigender"} Reihenfolge. Ein falscher Kontakt setzt die Schaltung zurück.</p><div class="row">${tones.map((f, j) => btn("tone:" + j, f + " Hz", sequence.includes(f) ? "on" : "")).join("")}</div><h3>${sequence.join(" → ") || "…"}</h3>`;
  if (n === "Hilfe") body = help;
  if (n === names[0]) {
    let s = story[S.q];
    body =
      (s
        ? `<h2>${chapters[floor(S.q / 4)]}</h2><small>${pad(S.q + 1)} / 040 · ${regions[s[4]][0]}</small><h3>${s[0]}</h3>${s[1]}<p>${team[s[2]][0]}: „${s[3]}“</p>${costText(s[7])} ${s[8] || ""} · +2 ${types[S.q % 5]} ${btn("track:-1", S.track < 0 ? "Aktiv" : "Verfolgen")}`
        : "<h2>Staffel abgeschlossen</h2>") +
      `<h3>Nebenaufträge · ${S.done.length} / 150</h3><nav>${regions.map(([r], i) => btn("region:" + i, r, i === chosen ? "on" : "")).join("")}</nav>` +
      jobs
        .map((_, j) => {
          let i = chosen * 15 + j,
            m = side(i);
          return row(
            `<b>${m.name}</b><br>${team[m.speaker][0]}: „${m.desc}.“ ${costText(m.cost)} · +4 ${m.reward}`,
            S.done.includes(i)
              ? "✓"
              : btn("track:" + i, S.track === i ? "Aktiv" : "Verfolgen"),
          );
        })
        .join("");
  }
  if (n === names[1])
    body =
      `<h2>Vorräte</h2>${inventory()}<p>Alle Vorräte werden mit der Crew geteilt. Mit Q findest du die nächste Ressource.</p>` +
      row("Frucht · Hunger stillen", btn("eat", "Essen [1]")) +
      row("Trinkwasser · Durst löschen", btn("drink", "Trinken [2]")) +
      row(
        "Verband · 2 Früchte + 1 Wasser",
        btn("heal", "Herstellen & nutzen"),
      ) +
      row("Werkstatt · 3 Metall → 2 Kristalle", btn("craft", "Verarbeiten")) +
      row(
        `Expeditionslager · ${S.out.length} errichtet`,
        btn("rest", "Rasten [R]"),
      ) +
      row("Funkstation · Rettungstransport", btn("recall", "Zurück ins Camp"));
  if (n === names[2])
    body =
      `<h2>Camp · ${S.built.length} / ${building.length}</h2>${inventory()}<p>${dist(S, home) < 26 ? "Bauplatz am Wrack" : "Hauptgebäude nur am Wrack verfügbar."}</p>` +
      row(
        "Außenlager · 3 Holz + 1 Metall · Rasten und Speichern",
        btn("out", "Hier bauen"),
      ) +
      building
        .map((b, i) => {
          let [h, m, desc] = builds[b];
          return row(
            `<b>${b}</b> · ${desc}<br><small>${h} Holz + ${m} Metall</small>`,
            has(b) ? "✓" : btn("build:" + i, "Errichten"),
          );
        })
        .join("");
  if (n === names[3])
    body =
      `<h2>Endeavour · ${1 + S.crew.length} / 12</h2>${S.q >= 8 ? "Nox · Vertrauen " + S.trust + " / 4" : ""}<p>Klicke auf einen Auftrag, um ihn zu wechseln. Freie Crewmitglieder sammeln alle 40 Sekunden Vorräte.</p>` +
      team
        .map(([name, c, line, job], i) =>
          row(
            `<b style="border-left:6px solid #${c.toString(16).padStart(6, "0")};padding-left:10px">${name} · ${job}</b><br>${line}`,
            i === 0
              ? "Du"
              : !S.crew.includes(i)
                ? "Vermisst"
                : btn(
                    "order:" + i,
                    ["Automatisch", "Folgen", ...types][S.orders[i] || 0],
                  ),
          ),
        )
        .join("");
  if (n === names[4]) {
    let p = objective().p;
    let mark = (p, s) =>
      `<span style="left:${clamp(50 + (p.x - S.x) / 102, 6, 94)}%;top:${clamp(50 + (p.z - S.z) / 102, 4, 96)}%">${s}</span>`;
    body = `<h2>Expeditionskarte · Nord ↑</h2><p>10,2 km Ausschnitt · Randmarken zeigen die Richtung. Position ${Math.round(S.x)} / ${Math.round(S.z)} m</p><div class="map">${regions.map(([r], i) => mark(loc(i), r)).join("")}${S.out.map((p) => mark(p, "△")).join("")}${mark(p, "<b>◆</b>")}${mark(S, '<strong style="color:#ff5544;font-size:22px">▲</strong>')}</div><p>◆ Ziel · ▲ Rot · △ Außenlager · ${S.visits.length} von 10 Gebieten besucht</p>`;
  }
  if (n === names[5])
    body =
      `<div class="hero" style="margin-top:18px">${btn("save", "Speichern")}${btn("audio", prefs.muted ? "Ton einschalten" : "Ton ausschalten")}${btn("menu", "Speichern & Titel")}</div>` +
      `<h3>Audio</h3>` +
      `<div class="slider-row"><small>Gesamtlautstärke</small><input type="range" min="0" max="100" value="${Math.round(prefs.master * 100)}" data-vol="master"><span class="mono" id="vol-master">${Math.round(prefs.master * 100)}%</span></div>` +
      `<div class="slider-row"><small>Musik &amp; Atmosphäre</small><input type="range" min="0" max="100" value="${Math.round(prefs.music * 100)}" data-vol="music"><span class="mono" id="vol-music">${Math.round(prefs.music * 100)}%</span></div>` +
      `<div class="slider-row"><small>Effekte &amp; Natur</small><input type="range" min="0" max="100" value="${Math.round(prefs.sfx * 100)}" data-vol="sfx"><span class="mono" id="vol-sfx">${Math.round(prefs.sfx * 100)}%</span></div>` +
      help;
  ui.innerHTML = `<section class="panel"><header>${logo}${btn("close", "Schließen ×")}</header>${n === "Hilfe" ? "" : `<nav>${names.map((v, i) => btn("tab:" + i, v, n === v ? "on" : "")).join("")}</nav>`}<div class="mint" style="position:sticky;top:0;background:#061b20">${t < until && mode === "play" ? msg : ""}</div>${body}</section>`;
  document.querySelector(".panel").scrollTop = scroll || 0;
}
function close() {
  if (panel) sfx("close");
  panel = "";
  if (mode === "title") menu();
  else {
    ui.innerHTML = "";
    lastUI = -1;
  }
}
function build(i) {
  if (dist(S, home) > 26) {
    sfx("error");
    return say("Kehre zuerst zum Hauptlager zurück.");
  }
  let b = building[i],
    [Holz, Metall] = builds[b];
  if (has(b) || !enough({ Holz, Metall })) {
    sfx("error");
    return say("Baumaterial fehlt.");
  }
  pay({ Holz, Metall });
  construct(i);
  S.built.push(b);
  sfx("build");
  say(b + " errichtet.");
  save();
}
ui.oninput = (e) => {
  let k = e.target.dataset.vol;
  if (!k) return;
  unlock();
  let pct = Number(e.target.value);
  setVol(k, pct / 100);
  let lbl = document.querySelector("#vol-" + k);
  if (lbl) lbl.textContent = pct + "%";
};
ui.onclick = (e) => {
  let id = e.target.dataset.id;
  if (!id) return;
  unlock();
  let [a, num] = id.split(":"),
    i = Number(num);
  if (a === "tone") {
    let f = tones[i],
      sorted = [...tones].sort((x, y) => (S.q % 2 ? y - x : x - y));
    if (f !== sorted[sequence.length]) {
      sequence = [];
      sfx("toneErr");
    } else {
      sequence.push(f);
      sfx("tone", f);
    }
    if (sequence.length === tones.length) {
      close();
      return complete(true);
    }
    return open(panel);
  }
  if (a === "audio") {
    let m = toggleMute();
    if (!m) sfx("click");
    if (mode === "title") return menu();
    if (panel) return open(panel, true);
    return;
  }
  if (
    ![
      "close",
      "tab",
      "build",
      "save",
      "heal",
      "craft",
      "recall",
      "out",
    ].includes(a)
  )
    sfx("click");
  if (a === "new") {
    if (localStorage.getItem(key) && !confirm) {
      confirm = true;
      return menu();
    }
    return intro();
  }
  if (a === "load") return begin(JSON.parse(localStorage.getItem(key)));
  if (a === "help") return open("Hilfe");
  if (a === "menu") {
    save();
    confirm = false;
    return menu();
  }
  if (a === "free") {
    mode = "play";
    lastUI = -1;
    return;
  }
  if (a === "close") return close();
  if (a === "tab") return open(names[i]);
  if (a === "region") {
    chosen = i;
    return open(panel);
  }
  if (a === "track") {
    S.track = i;
    save();
    if (i >= 0) {
      let m = side(i);
      say(m.desc + ".", m.speaker);
    }
    return close();
  }
  if (a === "order") S.orders[i] = ((S.orders[i] || 0) + 1) % 7;
  if (a === "save") {
    save();
    sfx("save");
    say("Spielstand gesichert.");
  }
  if (a === "build") build(i);
  if (a === "eat" || a === "drink") consume(+(a === "drink"));
  if (a === "rest") rest();
  if (a === "heal") {
    if (enough({ Frucht: 2, Wasser: 1 })) {
      pay({ Frucht: 2, Wasser: 1 });
      S.hp = min(100, S.hp + 45);
      sfx("heal");
      say("Verband angelegt.");
    } else {
      sfx("error");
      say("Material fehlt.");
    }
  }
  if (a === "craft") {
    if (has("Werkstatt") && S.bag.Metall >= 3) {
      add("Metall", -3);
      add("Kristall", 2);
      sfx("craft");
      say("Zwei Kristalle gewonnen.");
    } else {
      sfx("error");
      say("Werkstatt und 3 Metall benötigt.");
    }
  }
  if (a === "recall") {
    if (has("Funkstation")) {
      S.x = 0;
      S.z = 5;
      zip = 0;
      sfx("recall");
      return close();
    }
    sfx("error");
    say("Baue zuerst die Funkstation.");
  }
  if (a === "out") {
    if (nearCamp() || height(S.x, S.z) < 0) {
      sfx("error");
      say("Suche trockenen Boden außerhalb des Lagers.");
    } else if (!enough({ Holz: 3, Metall: 1 })) {
      sfx("error");
      say("Baumaterial fehlt.");
    } else {
      pay({ Holz: 3, Metall: 1 });
      S.out.push({ x: S.x, z: S.z });
      sites.push(hut(S.x, S.z, 0));
      sfx("build");
      save();
      say("Außenlager gesichert.");
    }
  }
  if (panel) open(panel, true);
};
onkeydown = (e) => {
  let k = e.code;
  if (e.repeat) return;
  unlock();
  if (k === "Space" || k.startsWith("Arrow")) e.preventDefault();
  if (k === "KeyN" && mode !== "intro") {
    let m = toggleMute();
    if (!m) sfx("click");
    if (mode === "title") menu();
    else if (panel === names[5]) open(panel, true);
    else if (mode === "play")
      say(m ? "Ton ausgeschaltet" : "Ton eingeschaltet");
    return;
  }
  if (mode === "intro" && k === "Space") return begin(fresh());
  if (panel && k === "Escape") return close();
  if (mode !== "play") return;
  let index = ["KeyJ", "KeyI", "KeyB", "KeyU", "KeyM", "KeyP"].indexOf(k);
  if (index >= 0) {
    chosen = area;
    return panel === names[index] ? close() : open(names[index]);
  }
  if (panel) return;
  keys.add(k);
  if (k === "KeyE") interact();
  if (k === "KeyF" && S.energy >= 12) {
    S.energy -= 12;
    attack = t + 4;
    sfx("repel");
  }
  if (k === "Space" && !jump && S.energy >= 10) {
    vy = 7.7;
    jump = 0.01;
    S.energy -= 10;
    sfx("jump");
  }
  if (k === "Digit1" || k === "Digit2") consume(+(k === "Digit2"));
  if (k === "Digit3") {
    if (height(S.x, S.z) > 0) {
      sfx("error");
      say("Keine Wasserquelle in Reichweite.");
    } else {
      S.water = min(100, S.water + 40);
      if (rand() < 0.35) {
        S.hp -= 15;
        sfx("poison");
        say("Verunreinigtes Wasser · −15 Gesundheit");
      } else {
        sfx("drink");
      }
    }
  }
  if (k === "KeyR") rest();
  if (k === "KeyV") {
    if (has("Fahrzeuggarage")) {
      ride = !ride;
      sfx("rover", ride);
    } else {
      sfx("error");
      say("Baue zuerst die Fahrzeuggarage.");
    }
  }
  if (k === "KeyZ") {
    if (S.q >= 7 && dist(S, loc(1, 120, -160)) < 12) {
      zip = 1;
      sfx("zip");
    } else {
      sfx("error");
      say("Nur an der reparierten Winde im Urwald.");
    }
  }
  if (k === "KeyQ") {
    let a = items
      .filter((o) => o.o.visible)
      .sort((a, b) => dist(S, a) - dist(S, b))[0];
    if (a) {
      yaw = Math.atan2(a.x - S.x, S.z - a.z);
      sfx("ping");
      say(a.type + " · " + Math.round(dist(S, a)) + " m");
    }
  }
};
onkeyup = (e) => keys.delete(e.code);
onblur = () => keys.clear();
onmousemove = (e) => {
  if (
    mode === "play" &&
    !panel &&
    (document.pointerLockElement || e.buttons === 1)
  ) {
    yaw += e.movementX * 0.003;
    pitch = clamp(pitch + e.movementY * 0.003, -0.18, 0.99);
  }
};
renderer.domElement.onclick = () => {
  unlock();
  if (mode === "play" && !panel)
    renderer.domElement.requestPointerLock?.()?.catch(() => {});
};
onpointerdown = () => unlock();
onpagehide = () => {
  if (mode === "play") save();
};
let prev = performance.now();
function frame(now) {
  let dt = min(0.08, (now - prev) / 1000);
  prev = now;
  if (!panel) t += dt;
  title.visible = mode === "title";
  world.visible = mode === "play";
  space.visible = !world.visible && !title.visible;
  if (!panel) {
    breeze(t);
    cockpit.visible = false;
    flight.visible = true;
    if (title.visible) {
      cam.position.set(0.12 * sin(t * 0.14), 3.05, 10);
      cam.lookAt(0, 3.36, 0);
      dust.position.y = sin(t * 0.35) * 0.6;
      dust.rotation.y = t * 0.018;
      hero.rotation.y = 2.73 + 0.08 * sin(t);
      light(0x176f87, 0xffc994, 0.0065);
    } else if (mode === "intro") movie(t - start);
    else if (mode === "end") {
      cam.position.set(11, 4, 25);
      cam.lookAt(0, 0, 0);
      flight.position.set(0, min(50, (t - start) * 2), -3 * (t - start));
      flight.rotation.set(0.22, 3.14, 0);
      light(0x01051b, 0x090d22, 0.0004);
    } else update(dt);
    renderer.render(scene, cam);
  }
  updateAudio({
    mode,
    panel,
    paused: Boolean(panel),
    t,
    dt,
    clock: S?.clock || 0,
    introAge: max(0, t - start),
    endAge: max(0, t - start),
    area,
    night,
    storm,
    wet: mode === "play" && height(S.x, S.z) < -0.25,
    boat: mode === "play" && raft.visible,
    ride: mode === "play" && ride && height(S.x, S.z) >= -0.25,
    zip: Boolean(zip),
    underwater: mode === "play" && cam.position.y < 0,
    nearFire: mode === "play" && nearCamp(),
    moving:
      mode === "play" &&
      !panel &&
      (keys.has("KeyW") ||
        keys.has("KeyS") ||
        keys.has("KeyA") ||
        keys.has("KeyD")),
    run: keys.has("ShiftLeft"),
    grounded: jump <= 0.001,
    fallSpeed: Math.abs(lastFallVy),
    danger: warning.includes("Raubtier") || warning.includes("Angriff"),
    noxNear: mode === "play" && S.q >= 12 && dist(nox.position, S) < 16,
  });
  requestAnimationFrame(frame);
}
addEventListener("DOMContentLoaded", () => {
  menu();
  requestAnimationFrame(frame);
});
let mode = "title",
  panel = "",
  t = 0,
  start = 0,
  yaw = 0,
  pitch = 0.22,
  jump = 0,
  vy = 0,
  dive = 0,
  msg = "",
  until = 0,
  area = 0,
  target,
  ride = false,
  zip = 0,
  lastFallVy = 0,
  nextDmgSfx = 0,
  lastUI = 0,
  nextSave = 0,
  attack = 0,
  storm = false,
  night = false,
  chosen = 0,
  confirm = false,
  warning = "",
  prompt = "",
  S;
function fresh() {
  return {
    x: 0,
    z: 6,
    hp: 100,
    food: 93,
    water: 96,
    energy: 100,
    sleep: 100,
    hour: 8,
    day: 1,
    q: 0,
    bag: { Holz: 0, Metall: 0, Frucht: 3, Wasser: 3, Kristall: 0 },
    built: [],
    crew: [],
    orders: {},
    used: {},
    out: [],
    done: [],
    track: -1,
    clock: 0,
    cache: 0,
    visits: [0],
    stock: 0,
    prod: 0,
    trust: 0,
  };
}
const has = (n) => S.built.includes(n),
  nearCamp = () => dist(S, home) < 26 || S.out.some((p) => dist(S, p) < 12),
  costText = (c) =>
    Object.entries(c || {})
      .map(([k, v]) => v + " " + k)
      .join(" · "),
  enough = (c) => Object.entries(c || {}).every(([k, v]) => S.bag[k] >= v),
  pay = (c) => {
    for (let k in c) S.bag[k] -= c[k];
  },
  add = (k, n) => (S.bag[k] += n);
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(S));
    nextSave = t + 12;
  } catch {
    say("Speicher nicht verfügbar – bitte Browserfreigabe prüfen.");
  }
}
function say(s, i) {
  msg = (i == null ? "" : `<b class="mint">${team[i][0]}:</b> `) + s;
  until = t + 5;
  if (i != null) sfx("radio", i);
}
const btn = (id, text, cls = "") =>
    `<button data-id="${id}" class="${cls}">${text}</button>`,
  row = (text, button = "") =>
    `<div class="item"><div>${text}</div>${button}</div>`,
  logo = `<div class="row logo"><svg width="42" height="42" viewBox="0 0 44 44" fill="none" stroke="#90ffdd" stroke-width="2"><circle cx="22" cy="22" r="14"/><ellipse cx="22" cy="22" rx="22" ry="5" transform="rotate(-36 22 22)"/><path d="M18 5l4-4 4 4"/></svg>XENORA–7</div>`;
function menu() {
  mode = "title";
  panel = "";
  shade.style.display = "";
  let resume = localStorage.getItem(key);
  ui.innerHTML = `<div class="brand">${logo}<div class="mono">${btn("audio", prefs.muted ? "Ton aus" : "Ton an")}</div></div><div class="title"><div class="mono mint"><i class="dash"></i>Staffel 01 &nbsp; / &nbsp; Survival-Adventure</div><h1>Der verlorene<br><span>Planet</span></h1><div class="hero">${resume ? btn("load", "Fortsetzen &nbsp; →", "primary") : ""}${btn("new", confirm ? "Spielstand ersetzen?" : "Neues Spiel &nbsp; →", resume ? "" : "primary")}${btn("help", "Steuerung")}</div></div><div class="foot mono"><span>ENDEAVOUR &nbsp; / &nbsp; EXPEDITION 07</span><span>PC &nbsp; • &nbsp; PROTOTYP 0.1</span></div>`;
}
const help = `<h2>Steuerung</h2><p>Klicke ins Spiel, um die Maus zu fangen. Alternativ: Ziehen mit gedrückter Maustaste oder Pfeiltasten. Esc löst den Mauszeiger.</p>${[
  ["W A S D", "Bewegen · automatisch klettern und schwimmen"],
  ["Shift / Leertaste / C", "Sprinten / Springen / Tauchen"],
  ["E / F", "Crew, Ziel oder Beute / Tier vertreiben"],
  ["1 / 2 / 3", "Essen / Trinken / Flusswasser trinken"],
  ["J / I / B / U / M", "Logbuch / Rucksack / Bau / Crew / Karte"],
  ["R / V / Z", "Rasten / Rover / Seilrutsche am Urwaldmast"],
  ["Q / P / N", "Ressourcen orten / Pause & Ton / Ton stumm"],
]
  .map(([a, b]) => row(`<kbd>${a}</kbd> &nbsp; ${b}`))
  .join(
    "",
  )}<p>Folge dem gelben Kompass. Goldene Punkte markieren Rohstoffe. E am Lagerfeuer schließt die erste Rettung ab. Mit J wechselst du zwischen Story und Aufträgen.</p>`;
function intro() {
  lastLine = -1;
  mode = "intro";
  shade.style.display = "none";
  start = t;
  ui.innerHTML = "";
  confirm = false;
}
let lastLine = -1;
const cockpit = group(space, 0, 0, 0),
  alarm = new T.PointLight(0xff260a, 36, 12);
cockpit.add(alarm);
alarm.position.set(0, 3, 0.8);
box(cockpit, 0x152c39, 0, -0.12, 0, 13, 0.24, 10);
box(cockpit, 0x273747, 0, 4.3, 0, 13, 0.24, 10);
const actors = [1, 4, 0, 2].map((id, i) => {
  let x = (i - 1.5) * 1.72,
    g = person(cockpit, id);
  g.position.x = x;
  box(cockpit, 0x1a2633, x, 0.96, -0.55, 1.16, 2, 0.27);
  box(cockpit, 0x65788a, x, 0.59, 0.99, 1.55, 1.2, 0.64);
  box(cockpit, 0x52f9f4, x, 1.2, 0.99, 1.33, 0.05, 0.43, true);
  box(cockpit, 0x415569, x + 0.82, 2, -2.3, 0.18, 4, 0.27).rotation.z = 0.18;
  return g;
});
function movie(a) {
  let lines = [
      "Pink: Wenn wir wieder Empfang haben, rufe ich zu Hause an.",
      "Grün: Bestell ihnen zwölf Portionen Frühstück!",
      "Blau: Beide Triebwerke sind aus. Ich starte das System neu!",
      "Weiß: Schub korrigieren! Rot, halt dich am Sitz fest!",
      "Rot: Ich hab ihn! Der Planet füllt schon das ganze Fenster!",
      "Grün: Wir stürzen ab!",
      "XENORA–7   /   SIGNAL VERLOREN",
    ],
    i = min(6, floor(a / 2.7));
  if (i !== lastLine) {
    lastLine = i;
    ui.innerHTML = `<div class="cinema"><div class="center sub">${lines[i]}</div><div class="keys mono">Leertaste · Überspringen</div></div>`;
  }
  cam.position.set(12, 6, 20);
  cam.lookAt(0, 0, -5);
  flight.position.set(4 - a * 0.54, 2 - max(0, a - 8) ** 2 * 0.28, 4 - a * 1.8);
  flight.rotation.set(max(0, a - 6) * -0.09, 3.38, a * 0.08);
  orb.rotation.y = a * 0.08;
  stars.rotation.y = a * 0.016;
  light(0x030617, 0x080c20, 0.00012);
  if (i >= 2 && i <= 4) {
    cockpit.visible = true;
    flight.visible = false;
    alarm.intensity = 38 + 35 * sin(11 * a);
    cam.position.set(
      (i - 3) * 1.25 + sin(a * 42) * 0.045,
      2.54 + cos(a * 23) * 0.07,
      4.8,
    );
    cam.lookAt((i - 3) * 1.36, 1.48, 0);
    actors.forEach((g, j) => {
      g.rotation.z = 0.08 * sin(9 * a + j);
      g.limbs[1].rotation.x = -1.34 + 0.32 * sin(13 * a + j);
      g.limbs[3].rotation.x = j === 2 ? 1.48 : -1.15;
    });
  } else if (i === 5) {
    space.visible = false;
    world.visible = true;
    for (let o of [
      player,
      ...friends.slice(1),
      nox,
      marker,
      terminal,
      sample,
      signal,
      raft,
      rideMesh,
    ])
      o.visible = false;
    stream(0, 0, t, {});
    rain.visible = false;
    cam.position.set(26, 98 - (a - 13.5) * 34, 30 - (a - 13.5) * 12);
    cam.lookAt(6, 1, -16);
    light(0x298eaa, 0xe5f2d8, 0.008);
  }
  flash.style.opacity = a > 15.8 ? 1 : 0;
  if (a > 18) begin(fresh());
}
const player = person(world, 0),
  friends = team.map((_, i) => (i ? person(world, i) : null)),
  nox = animal(world, true),
  beasts = Array.from({ length: 9 }, (_, i) => {
    let g = animal(world);
    g.hostile = i % 3 === 0;
    g.scale.setScalar(g.hostile ? 1.34 : 0.8);
    g.position.set(450, 0, 0);
    return g;
  }),
  sites = [],
  marker = group(world),
  rideMesh = group(world);
const raft = group(world);
for (let i = -2; i <= 2; i++)
  obj(
    raft,
    "pole",
    i % 2 ? 0xad7133 : 0x935229,
    i * 0.42,
    0.17,
    0,
    0.27,
    3.7,
    0.27,
  ).rotation.x = Math.PI / 2;
for (let j of [-1, 1]) box(raft, 0x4c3324, 0, 0.41, j, 2.21, 0.16, 0.18);
const shadowMaterial = new T.MeshBasicMaterial({
  color: 0x061c17,
  opacity: 0.29,
  transparent: true,
  depthWrite: false,
});
const shadowGeometry = new T.CircleGeometry(0.58, 14);
shadowGeometry.rotateX(-Math.PI / 2);
const shadows = [player, ...friends.slice(1), nox, ...beasts].map((actor) => {
  let shape = new T.Mesh(shadowGeometry, shadowMaterial);
  world.add(shape);
  return { actor, shape };
});
obj(marker, "leaf", 0xffda66, 0, 0, 0, 0.39, 0.72, 0.39, true);
obj(marker, "ring", 0xffdf72, 0, 0, 0, 0.83, 0.83, 0.83, true);
box(rideMesh, 0xcd692b, 0, 0.34, 0, 1.6, 0.47, 2.75);
for (let s of [-1, 1])
  for (let j of [-1, 1])
    ball(rideMesh, 0x23333a, s * 0.83, 0.35, j * 0.91, 0.29, 0.42, 0.42);
function construct(i) {
  let d = i === 14 ? 47 : 18;
  sites.push(hut(sin(i * 2.4) * d, cos(i * 2.4) * d, i));
}
function flag(p) {
  let g = place(group(world), p.x, p.z);
  box(g, 0x343937, 0, 1, 0, 0.1, 2, 0.1);
  box(g, 0x69ffcd, 0.42, 1.74, 0, 0.84, 0.48, 0.07, true);
  sites.push(g);
}
function begin(state) {
  S = state;
  player.visible = marker.visible = true;
  mode = "play";
  panel = "";
  ride = false;
  zip = jump = dive = vy = yaw = 0;
  pitch = 0.22;
  keys.clear();
  shade.style.display = "none";
  flash.style.opacity = 0;
  for (let g of sites) world.remove(g);
  sites.length = 0;
  S.built.forEach((n) => construct(building.indexOf(n)));
  S.out.forEach((p) => sites.push(hut(p.x, p.z, 0)));
  S.done.forEach((i) => flag(side(i).p));
  for (let i = 1; i < 12; i++) {
    let d = S.crew.includes(i) ? 6 : 8 + i * 1.65;
    place(friends[i], sin(i * 2.4) * d, cos(i * 2.4) * d);
  }
  if (S.q >= 8 && S.q < 12) {
    let p = loc(2, story[S.q][5], story[S.q][6]);
    place(nox, p.x + 4, p.z + 2);
  } else place(nox, S.x + 3, S.z + 2);
  S.scans ??= [];
  say(story[S.q]?.[3] || "Morgenrot liegt vor uns.", story[S.q]?.[2] ?? 4);
  save();
  if (S.q === 40) ending();
}
function side(i) {
  let a = i % 15,
    b = floor(i / 15),
    [name, desc, type, n] = jobs[a],
    d = 65 + a * 24;
  return {
    name: name + " · " + regions[b][0],
    desc,
    cost: type ? { [type]: n } : {},
    p: loc(b, sin(a * 2.4) * d, cos(a * 2.4) * d),
    reward: types[(a + b) % 5],
    speaker: 1 + (i % 11),
  };
}
function objective() {
  if (S.track >= 0) return side(S.track);
  if (S.q === 40)
    return {
      name: "Freie Erkundung",
      desc: "Wähle ein Ziel im Logbuch.",
      p: home,
    };
  let [name, desc, , , k, x, z, cost, need] = story[S.q],
    p = loc(k, x, z);
  if (S.q === 0) {
    let rest = friends.slice(1).filter((_, j) => !S.crew.includes(j + 1));
    p =
      rest.map((g) => g.position).sort((a, b) => dist(a, S) - dist(b, S))[0] ||
      home;
    desc = rest.length
      ? `Crew rufen · E &nbsp; ${S.crew.length} / 11`
      : "Kehre zum Feuer zurück · E";
  }
  return { name, desc, cost, need, p };
}
let tones = [],
  sequence = [];
function complete(tuned = false) {
  let m = objective();
  if (m.need && !has(m.need)) {
    sfx("error");
    return say("Im Baumenü errichten: " + m.need);
  }
  if (!enough(m.cost)) {
    sfx("error");
    return say("Benötigt: " + costText(m.cost));
  }
  if (
    !tuned &&
    S.track < 0 &&
    [2, 4, 15, 19, 21, 22, 25, 27, 29, 31, 35, 36, 38].includes(S.q)
  ) {
    tones = [430, 270, 610, 350, 510].map((f, j) => f + S.q + j * 3);
    for (let j = 4; j > 0; j--) {
      let k = floor(rand() * (j + 1));
      [tones[j], tones[k]] = [tones[k], tones[j]];
    }
    sequence = [];
    return open("Abgleich");
  }
  if (S.track >= 0) {
    let a = S.track % 15;
    if (a === 10 && !night) {
      sfx("error");
      return say("Komm bei Nacht zurück.");
    }
    if (a === 12 && S.q < 12) {
      sfx("error");
      return say("Nox muss dir zuerst vertrauen.");
    }
    pay(m.cost);
    add(m.reward, 4);
    flag(m.p);
    S.done.push(S.track);
    S.track = -1;
    sfx("side");
    say(`Station gesichert. Ich schicke dir 4 ${m.reward}.`, m.speaker);
  } else {
    pay(m.cost);
    let q = S.q++;
    if (q >= 8 && q < 12) {
      S.trust++;
      sfx("nox");
    }
    add(types[q % 5], 2);
    if (S.q === 40) {
      save();
      return ending();
    }
    let n = story[S.q];
    sfx("mission");
    say(`+2 ${types[q % 5]} · ${n[3]}`, n[2]);
    if (S.q === 8) place(nox, loc(2).x + 4, loc(2).z + 3);
  }
  save();
}
function ending() {
  mode = "end";
  start = t;
  document.exitPointerLock?.();
  ui.innerHTML = `<div class="cinema"><div class="center sub"><small>Ende der ersten Staffel</small><h2>Kurs Morgenrot</h2>Zwölf Stimmen und ein leises Schnurren. Unter dem Tisch der Messe wacht der alte Seenotempfänger auf.<p>„Hier ist Doktor Mara Voss. Auf Omega neun ist noch jemand am Leben …“</p><small>Staffel 02 · Das Geheimnis der Infektion</small><p>${btn("menu", "Zum Titel")} ${btn("free", "Weiter erkunden")}</p></div></div>`;
}
function closest() {
  let m = objective(),
    near = dist(m.p, S);
  target = m.p;
  let interaction =
    near < 4 ? { kind: "goal", text: "Ziel abschließen" } : null;
  if (!S.q) {
    let i = friends.findIndex(
      (g, i) => i && !S.crew.includes(i) && dist(g.position, S) < 4,
    );
    if (i > 0) return { kind: "crew", i, text: team[i][0] + " rufen" };
  }
  if (interaction && (S.q < 40 || S.track >= 0)) return interaction;
  let scan = records.findIndex(
    (p, j) => !S.scans.includes(j) && dist(p, S) < 4,
  );
  if (scan >= 0) return { kind: "scan", scan, text: "Feldarchiv sichern" };
  let a = items
    .filter((a) => a.o.visible && dist(a, S) < (has("Wachturm") ? 7 : 3.5))
    .sort((a, b) => dist(a, S) - dist(b, S))[0];
  if (a) return { kind: "loot", a, text: a.type + " sammeln" };
  let i = friends.findIndex((g, i) => i && dist(g.position, S) < 3);
  if (i > 0)
    return { kind: "talk", i, text: "Mit " + team[i][0] + " sprechen" };
  return null;
}
function interact() {
  let a = closest();
  if (a?.kind === "scan") {
    S.scans.push(a.scan);
    add("Kristall", 1);
    S.hp = min(100, S.hp + 10);
    sfx("scan");
    say(
      `${regions[floor(a.scan / 30)][0]} · Archiv ${S.scans.length}/300 · +1 Kristall, +10 Gesundheit`,
      10,
    );
    save();
    return;
  }
  if (!a) {
    sfx("error");
    return say("Gehe näher an das Ziel oder an einen goldenen Punkt.");
  }
  if (a.kind === "goal") return complete();
  if (a.kind === "loot") {
    let { id, type, o } = a.a;
    S.used[id] = S.clock + 155;
    o.visible = false;
    add(type, type === "Kristall" && has("Forschungsstation") ? 4 : 2);
    sfx("pickup", type);
    say(`${type} · ${S.bag[type]} im Rucksack`);
    return;
  }
  if (a.kind === "crew") {
    S.crew.push(a.i);
    sfx("crew");
    save();
  }
  say(team[a.i][2], a.i);
}
function consume(k) {
  let food = k === 0,
    n = food ? "Frucht" : "Wasser";
  if (!S.bag[n]) {
    sfx("error");
    return say("Kein Vorrat: " + n);
  }
  add(n, -1);
  S[food ? "food" : "water"] = min(
    100,
    S[food ? "food" : "water"] + (food && has("Küche") ? 86 : 43),
  );
  sfx(food ? "eat" : "drink");
  say(food ? "Frucht gegessen" : "Wasser getrunken");
}
function rest() {
  if (!nearCamp()) {
    sfx("error");
    return say("Raste im Camp oder baue ein Außenlager mit B.");
  }
  S.hour = 7;
  S.day++;
  S.sleep = S.energy = 100;
  S.hp = has("Schlafhütten") ? 100 : min(100, S.hp + 35);
  S.food = max(0, S.food - 8);
  if (has("Wasserfilter")) {
    S.water = 100;
    add("Wasser", 2);
  }
  if (has("Lagerhaus") && dist(S, home) > 26) {
    add("Frucht", 2);
    add("Metall", 1);
  }
  sfx("rest");
  say("Morgengrauen · Tag " + S.day);
  save();
}
function move(g, x, z, s, dt, i = 0) {
  let dx = x - g.position.x,
    dz = z - g.position.z,
    d = hypot(dx, dz),
    a = min(d, s * dt) / max(0.001, d);
  if (d > 1) {
    g.rotation.y = Math.atan2(dx, dz);
    place(g, g.position.x + dx * a, g.position.z + dz * a);
  }
  walk(g, t + i, d > 1);
}
function ai(dt) {
  for (let i = 1; i < 12; i++) {
    let g = friends[i],
      found = S.crew.includes(i),
      order = S.orders[i] || 0,
      follow = found && (!S.q || order === 1),
      a = i * 2.4 + (follow ? 0 : sin(t * 0.17 + i) * 0.84),
      d = follow ? 3 + (i % 3) : night ? 5 : 7 + sin(t * 0.3 + i) * 4;
    g.visible = dist(g.position, S) < 130;
    if (!found) continue;
    if (follow && dist(g.position, S) > 55) place(g, S.x + 3, S.z + 3);
    move(
      g,
      (follow ? S.x : 0) + sin(a) * d,
      (follow ? S.z : 0) + cos(a) * d,
      follow ? 10 : 1.75,
      dt,
      i,
    );
    g.rotation.z = night && !follow ? 1.32 : 0;
  }
  S.prod += dt;
  if (S.prod > (has("Generatorstation") ? 22 : 40)) {
    S.prod = 0;
    for (let i of S.crew) {
      let n = S.orders[i] || 0;
      if (n === 1) continue;
      let type = n ? types[n - 2] : types[i % 5];
      if (S.bag[type] < 20) add(type, has("Gemeinschaftshütte") ? 2 : 1);
    }
    if (has("Gewächshaus")) add("Frucht", 3);
  }
  nox.visible = S.q >= 8;
  if (S.q >= 8 && S.q < 12) {
    let p = loc(2, story[S.q][5], story[S.q][6]);
    move(nox, p.x + 4 - S.trust, p.z + 2, 7, dt);
  } else if (S.q >= 12) {
    if (dist(nox.position, S) > 35) place(nox, S.x + 2, S.z);
    let d = max(1, dist(S, target));
    move(
      nox,
      S.x + ((target.x - S.x) / d) * 5 + sin(t),
      S.z + ((target.z - S.z) / d) * 5,
      12,
      dt,
    );
    nox.tail.rotation.x = 0.17 * sin(t * 4);
  }
  warning = "";
  for (let [i, g] of beasts.entries()) {
    let d = dist(g.position, S);
    if (d > 95) {
      let a = rand() * 6.28;
      place(g, S.x + sin(a) * 65, S.z + cos(a) * 65);
      continue;
    }
    let danger = g.hostile && dist(S, home) > 70 && d < 22,
      scared = t < attack || (has("Tiergehege") && S.q >= 12);
    if (danger && S.q >= 12) warning = "Nox knurrt · Raubtier in der Nähe";
    if (danger && d < 2.4 && !scared) {
      S.hp -= dt * 9;
      warning = "Angriff! F · Vertreiben";
      if (t >= nextDmgSfx) {
        nextDmgSfx = t + 0.75;
        sfx("damage");
      }
    }
    let p = g.position;
    move(
      g,
      danger ? (scared ? 2 * p.x - S.x : S.x) : p.x + sin(i + t * 0.22) * 5,
      danger ? (scared ? 2 * p.z - S.z : S.z) : p.z + cos(i + t * 0.31) * 5,
      danger ? 4 : 1.3,
      dt,
      i,
    );
  }
}
function reset() {
  S.x = 0;
  S.z = 5;
  S.hp = 75;
  S.sleep = S.water = S.food = 70;
  S.bag.Holz = floor(S.bag.Holz / 2);
  zip = jump = vy = dive = 0;
  say("Die Crew hat dich geborgen. Die Hälfte des Holzes ging verloren.", 8);
  save();
}
const records = Array.from({ length: 300 }, (_, i) => {
  const d = 35 + (i % 30) * 29,
    p = loc(floor(i / 30), sin(i * 2.4) * d, cos(i * 2.4) * d);
  const g = place(group(world), p.x, p.z);
  obj(g, "ring", 0xe699ff, 0, 1.6, 0, 0.62, 0.62, 0.62, true);
  obj(g, "leaf", 0xffadeb, 0, 1.6, 0, 0.23, 0.44, 0.23, true);
  return { ...p, g };
});
const terminal = group(world),
  sample = group(world),
  signal = group(world);
box(terminal, 0x314351, 0, 0.69, 0, 1.2, 1.38, 0.86);
box(terminal, 0xd39038, 0, 0.34, 0, 1.25, 0.2, 0.91);
for (let s of [-1, 1]) {
  box(terminal, 0x78f5e7, 0, 1, s * 0.44, 0.82, 0.31, 0.03, true);
  box(terminal, 0x293245, s * 0.46, 1.57, 0, 0.048, 0.97, 0.048);
}
for (let j = 0; j < 9; j++)
  obj(
    sample,
    "leaf",
    j % 2 ? 0xff5e53 : 0x55993a,
    sin(j * 2.4) * 0.49,
    0.6,
    cos(j * 2.4) * 0.49,
    0.21,
    0.84,
    0.23,
  ).rotation.z = sin(j) * 0.7;
for (let j = 0; j < 4; j++)
  obj(
    signal,
    "pole",
    0x50616d,
    sin(j * 1.57) * 0.6,
    1,
    cos(j * 1.57) * 0.6,
    0.16,
    2,
    0.16,
  );
obj(signal, "ring", 0x82ffcf, 0, 2, 0, 0.98, 0.98, 0.98, true).rotation.x =
  Math.PI / 2;
function update(dt) {
  S.clock += dt;
  S.hour += dt / 56;
  if (S.hour >= 24) {
    S.day++;
    S.hour -= 24;
  }
  night = S.hour < 6 || S.hour >= 19;
  storm = S.clock % 245 > 192;
  area = zone(S.x, S.z);
  if (!S.visits.includes(area)) S.visits.push(area);
  for (let k in S.used) if (S.used[k] < S.clock) delete S.used[k];
  const hit = (k) => +keys.has(k);
  yaw += (hit("ArrowRight") - hit("ArrowLeft")) * dt * 2;
  pitch = clamp(pitch + (hit("ArrowDown") - hit("ArrowUp")) * dt, -0.18, 0.99);
  let f = hit("KeyW") - hit("KeyS"),
    r = hit("KeyD") - hit("KeyA"),
    len = hypot(f, r),
    wet = height(S.x, S.z) < -0.25,
    boat = wet && S.q >= 18 && !hit("KeyC") && dive === 0,
    run = hit("ShiftLeft") && S.energy > 1 && len,
    speed =
      (ride && !wet ? 33 : boat ? 16 : wet ? 3 : run ? 9 : 5) *
      (S.sleep < 10 ? 0.6 : 1),
    dx = ((sin(yaw) * f + cos(yaw) * r) * speed * dt) / max(1, len),
    dz = ((-cos(yaw) * f + sin(yaw) * r) * speed * dt) / max(1, len);
  if (zip) {
    let p = loc(2),
      d = dist(p, S);
    dx = ((p.x - S.x) * dt * 54) / max(d, 1);
    dz = ((p.z - S.z) * dt * 54) / max(d, 1);
    if (d < 4) zip = 0;
  }
  let x = clamp(S.x + dx, -10000, 10000),
    z = clamp(S.z + dz, -10000, 10000),
    climb = ground(x, z) - ground(S.x, S.z) > dt * speed * 0.65;
  if (S.q < 32 && dist({ x, z }, loc(8)) < 240) {
    if (t > until) say("Quarantäne · Öffne das Siegel in Kapitel 8.");
  } else if (!climb || S.energy > 1 || ride || zip) {
    S.x = x;
    S.z = z;
  }
  S.energy = clamp(S.energy + dt * (run || climb ? -8 : 12), 0, 100);
  vy -= dt * 18;
  lastFallVy = vy;
  jump = max(0, jump + vy * dt);
  if (!jump) vy = 0;
  dive = clamp(
    dive + dt * (wet && hit("KeyC") ? 2 : -3),
    0,
    max(0, min(3, -height(x, z) - 0.4)),
  );
  place(
    player,
    S.x,
    S.z,
    jump + (zip ? 8 : wet && !boat ? -0.95 - dive : boat || ride ? 0.55 : 0),
  );
  if (len) player.rotation.y = Math.atan2(dx, dz);
  walk(player, t, len && !ride && !boat);
  rideMesh.visible = ride && !wet;
  raft.visible = boat;
  raft.rotation.y = player.rotation.y;
  place(raft, S.x, S.z);
  rideMesh.rotation.y = player.rotation.y;
  place(rideMesh, S.x, S.z);
  let temp = regions[area][3] - (night ? 5 : 0);
  S.water = max(0, S.water - dt * (temp > 32 ? 0.26 : 0.145));
  S.food = max(0, S.food - dt * 0.115);
  S.sleep = max(0, S.sleep - dt * 0.073);
  if (!S.water || !S.food || !S.sleep || (temp < 0 && S.q < 24) || dive > 2.6)
    S.hp -= dt * 2;
  else if (nearCamp() && has("Krankenstation")) S.hp = min(100, S.hp + dt * 4);
  if (S.hp <= 0) reset();
  if (storm && floor(S.clock / 20) > S.cache) {
    add("Wasser", 1);
    S.cache = floor(S.clock / 20);
  }
  stream(S.x, S.z, t, S.used);
  let m = objective();
  target = m.p;
  records.forEach(({ x, z, g }, j) => {
    g.visible =
      abs(x - S.x) < 120 && abs(z - S.z) < 120 && !S.scans.includes(j);
    if (g.visible) g.rotation.y = t;
  });
  terminal.visible = sample.visible = signal.visible = false;
  if (S.track >= 0 || (S.q > 0 && S.q < 40)) {
    let prop =
      S.track >= 0
        ? signal
        : [5, 7, 8, 9, 10, 11, 12, 14, 34].includes(S.q)
          ? sample
          : terminal;
    prop.visible = true;
    place(prop, target.x, target.z);
  }
  ai(dt);
  for (let { actor, shape } of shadows) {
    let { x, z } = actor.position;
    shape.visible = actor.visible && height(x, z) > 0;
    place(shape, x, z, 0.045);
    shape.rotation.z = Math.atan(height(x + 0.5, z) - height(x - 0.5, z));
    shape.rotation.x = -Math.atan(height(x, z + 0.5) - height(x, z - 0.5));
  }
  let p = player.position,
    zoom = dive ? 2.6 : 5.1,
    cx = p.x - sin(yaw) * zoom * cos(pitch),
    cz = p.z + cos(yaw) * zoom * cos(pitch);
  cam.position.set(
    cx,
    max(height(cx, cz) + 0.6, p.y + 1.65 + sin(pitch) * zoom),
    cz,
  );
  cam.lookAt(p.x + sin(yaw) * 1.8, p.y + 1.29, p.z - cos(yaw) * 1.8);
  place(marker, target.x, target.z, 3 + sin(t * 2) * 0.19);
  marker.rotation.y = t;
  fire.scale.y = 1 + 0.13 * sin(t * 19);
  rain.visible = storm;
  rain.position.copy(p);
  if (storm) {
    let a = rain.geometry.attributes.position;
    for (let i = 0; i < a.count; i++)
      a.setY(i, ((a.getY(i) + 37.5 - dt * 16) % 25) - 12.5);
    a.needsUpdate = true;
  }
  let underwater = cam.position.y < 0,
    daylight = clamp(sin(((S.hour - 6) * Math.PI) / 13) + 0.38, 0.28, 1);
  light(
    night ? 0x080e23 : 0x298eaa,
    underwater ? 0x086468 : night ? 0x163247 : storm ? 0x778e97 : 0xc0ecda,
    underwater ? 0.18 : area === 2 ? 0.046 : storm ? 0.026 : 0.014,
    storm && S.clock % 12 < 0.12 ? 2 : daylight,
  );
  if (t > nextSave) save();
  if (t > lastUI + 0.095) {
    lastUI = t;
    hud(m, temp, boat);
  }
}
function hud(m, temp, boat) {
  let a = closest(),
    d = dist(S, target),
    ang = Math.atan2(target.x - S.x, S.z - target.z) - yaw,
    arrow = Math.atan2(sin(ang), cos(ang)),
    info = warning || (t < until ? msg : ""),
    label =
      S.track >= 0
        ? "Nebenauftrag"
        : S.q === 40
          ? "Epilog"
          : `Mission ${pad(S.q + 1)} · Kap. ${floor(S.q / 4) + 1}`;
  ui.innerHTML = `<div class="hud mission"><small>${label}</small><h3>${m.name}</h3>${m.desc}<div class="mint">${costText(m.cost)} ${m.need && !has(m.need) ? " · B: " + m.need : ""}</div></div><div class="center mark"><div style="transform:rotate(${arrow}rad);font-size:32px;color:#ffda66">↑</div>${d > 1000 ? (d / 1000).toFixed(2) + " km" : Math.round(d) + " m"}</div><div class="hud right"><small>${regions[area][0]}</small><br>Tag ${S.day} · ${String(floor(S.hour)).padStart(2, 0)}:${String(floor((S.hour % 1) * 60)).padStart(2, 0)} · ${temp} °C<br>${storm ? "Gewitter" : night ? "Nacht" : area === 2 ? "Nebel" : "Klar"} ${boat ? " · Boot" : ride ? " · Rover" : ""}</div><div class="hud stats">${[
    "Gesundheit",
    "Ausdauer",
    "Hunger",
    "Durst",
    "Schlaf",
  ]
    .map((k, i) => {
      let v = S[["hp", "energy", "food", "water", "sleep"][i]];
      return `<small>${k} ${Math.ceil(v)}</small><div class="bar"><div style="width:${v}%;${v < 22 ? "background:#ff794d" : ""}"></div></div>`;
    })
    .join(
      "",
    )}</div><div class="keys mono">J Logbuch · I Inventar<br>B Bauen · M Karte · P Pause</div>${a ? `<div class="center prompt"><kbd>E</kbd> ${a.text}</div>` : ""}${info ? `<div class="center sub">${info}</div>` : ""}`;
}
