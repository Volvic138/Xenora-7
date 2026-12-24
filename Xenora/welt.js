import * as T from "three";
import { regions, team } from "./daten.js";
export const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(60, 1, 0.075, 2600),
  renderer = new T.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
  });
document.body.prepend(renderer.domElement);
export function resize() {
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.4));
  renderer.setSize(innerWidth, innerHeight);
}
resize();
onresize = resize;
export const { sin, cos, abs, max, min, hypot, floor } = Math,
  clamp = (x, a, b) => max(a, min(b, x)),
  rng = (s) => () =>
    ((s = (Math.imul(s, 1664525) + 1013904223) | 0) >>> 0) / 4294967296;
export function group(parent, x = 0, y = 0, z = 0) {
  let g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
export const title = group(scene),
  world = group(scene),
  space = group(scene),
  hemi = new T.HemisphereLight(0xfff4da, 0x69969a, 1.8),
  sun = new T.DirectionalLight(0xffdda4, 2.25);
scene.add(hemi, sun);
sun.position.set(50, 55, -35);
const geos = {
  box: new T.BoxGeometry(),
  ball: new T.DodecahedronGeometry(1),
  round: new T.SphereGeometry(1, 24, 16),
  rock: new T.IcosahedronGeometry(1),
  pole: new T.CylinderGeometry(0.72, 1, 1, 8),
  cone: new T.ConeGeometry(1, 1, 7),
  ring: new T.TorusGeometry(1, 0.065, 6, 48),
  leaf: new T.OctahedronGeometry(1),
};
const mats = new Map();
export function obj(p, k, c, x, y, z, a = 1, b = a, d = a, lit = false) {
  const id = c + "_" + lit;
  if (!mats.has(id))
    mats.set(
      id,
      lit
        ? new T.MeshBasicMaterial({ color: c })
        : new T.MeshStandardMaterial({
            color: c,
            flatShading: k !== "round",
            roughness: 0.79,
          }),
    );
  let o = new T.Mesh(geos[k], mats.get(id));
  o.position.set(x, y, z);
  o.scale.set(a, b, d);
  p.add(o);
  return o;
}
export const box = (p, ...args) => obj(p, "box", ...args),
  ball = (p, ...args) => obj(p, "ball", ...args);
function beam(p, c, A, B, r) {
  let a = new T.Vector3(...A),
    b = new T.Vector3(...B),
    m = a.clone().lerp(b, 0.5),
    o = obj(p, "pole", c, ...m, r, a.distanceTo(b), r);
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize());
  return o;
}
export function person(p, i) {
  let g = group(p),
    c = team[i][1],
    dark = 0x152836,
    white = 0xe5e6cc;
  g.limbs = [];
  for (let s of [-1, 1]) {
    let l = group(g, s * 0.18, 0.89, 0),
      a = group(g, s * 0.385, 1.42, 0);
    g.limbs.push(l, a);
    box(l, dark, 0, -0.38, 0, 0.255, 0.76, 0.26);
    box(l, c, 0, -0.53, 0.03, 0.27, 0.29, 0.29);
    box(l, dark, 0, -0.78, 0.06, 0.29, 0.22, 0.42);
    ball(a, c, 0, -0.1, 0, 0.19, 0.23, 0.22);
    box(a, dark, 0, -0.4, 0, 0.19, 0.5, 0.21);
    box(a, white, 0, -0.37, 0, 0.21, 0.085, 0.24);
    ball(a, c, 0, -0.64, 0.03, 0.13, 0.17, 0.15);
  }
  box(g, dark, 0, 1.06, 0, 0.57, 0.48, 0.4);
  box(g, c, 0, 1.31, 0, 0.65, 0.45, 0.48);
  box(g, white, 0, 1.39, 0, 0.67, 0.09, 0.5);
  obj(g, "round", c, 0, 1.79, 0, 0.365, 0.38, 0.365);
  obj(g, "round", 0x102637, 0, 1.8, 0.144, 0.337, 0.274, 0.29);
  box(g, 0x81ffff, 0, 1.82, 0.431, 0.21, 0.035, 0.01, true);
  box(g, dark, 0, 1.29, -0.31, 0.48, 0.63, 0.25);
  box(g, c, 0, 1.3, -0.45, 0.4, 0.49, 0.09);
  box(g, 0x85ffea, 0, 1.39, -0.5, 0.25, 0.05, 0.02, true);
  box(g, dark, -0.2, 1.7, -0.36, 0.028, 0.5, 0.028);
  return g;
}
export function animal(p, nox = false) {
  let g = group(p),
    c = nox ? 0x27336c : 0xb96338;
  g.limbs = [];
  ball(g, c, 0, 0.6, 0, 0.38, 0.32, 0.69);
  ball(g, c, 0, 0.93, 0.53, 0.46, 0.43, 0.42);
  g.tail = group(g, 0, 0.6, -0.45);
  beam(g.tail, c, [0, 0, 0], [0.13, 0.5, -1.22], 0.1);
  ball(g.tail, 0x59ffdc, 0.13, 0.5, -1.22, 0.09, 0.09, 0.09, true);
  for (let s of [-1, 1]) {
    obj(g, "cone", c, s * 0.3, 1.31, 0.48, 0.18, 0.51, 0.17).rotation.z =
      -s * 0.45;
    ball(g, 0x4fffe5, s * 0.206, 1, 0.86, 0.126, 0.16, 0.085, true);
    ball(g, 0x0e1d31, s * 0.206, 1, 0.93, 0.07, 0.1, 0.04);
    for (let j of [-1, 1]) {
      let l = group(g, s * 0.21, 0.58, j * 0.38);
      g.limbs.push(l);
      ball(l, c, 0, -0.26, 0, 0.115, 0.35, 0.13);
      ball(g, 0x74fbe4, s * 0.32, 0.73, j * 0.19, 0.055, 0.056, 0.075, true);
    }
  }
  return g;
}
export function walk(g, t, moving) {
  g.limbs.forEach(
    (l, i) =>
      (l.rotation.x =
        sin(t * 10) * (moving ? 0.58 : 0.025) * [1, -1, -1, 1][i]),
  );
  if (g.tail) g.tail.rotation.y = sin(t * 4) * 0.45;
}
export function ship(p) {
  let g = group(p),
    metal = 0xc7d6cf,
    dark = 0x233743;
  obj(g, "pole", metal, 0, 0, 0, 2.28, 14, 2.2).rotation.x = Math.PI / 2;
  obj(g, "cone", metal, 0, 0, 8.8, 1.7, 4, 1.7).rotation.x = Math.PI / 2;
  ball(g, dark, 0, 1.14, 6.5, 1.46, 0.88, 2.36);
  for (let s of [-1, 1]) {
    box(g, metal, s * 4, 0, -1, 6, 0.55, 4).rotation.y = s * 0.48;
    box(g, 0xe95c25, s * 5.6, 0.31, -1.9, 0.76, 0.09, 3.6).rotation.y =
      s * 0.48;
    box(g, dark, s * 3.5, 1.7, -5, 0.34, 4, 2.3).rotation.z = -s * 0.32;
    for (let j = 0; j < 3; j++) {
      let z = -2 - j * 2;
      obj(
        g,
        "pole",
        j === 1 ? 0xf26823 : metal,
        s * 3.4,
        0,
        z,
        1.36,
        2.1,
        1.36,
      ).rotation.x = Math.PI / 2;
    }
    obj(g, "ring", dark, s * 3.4, 0, -7.1, 1.37);
    obj(g, "round", 0x58e6ff, s * 3.4, 0, -7.1, 0.98, 0.98, 0.07, true);
    for (let j = 0; j < 6; j++)
      box(g, dark, s * 1.85, 0.28, 3 - j, 0.19, 0.48, 0.64);
  }
  return g;
}
// Group repeated static geometry by mesh and shader; each sector owns its buffers.
function batch(g) {
  g.updateWorldMatrix(true, true);
  let inv = g.matrixWorld.clone().invert(),
    b = new Map();
  g.traverse((o) => {
    if (!o.isMesh) return;
    let id = o.geometry.id + ":" + o.material.id;
    if (!b.has(id)) b.set(id, [o, []]);
    b.get(id)[1].push(o.matrixWorld.clone().premultiply(inv));
  });
  g.clear();
  for (let [o, ms] of b.values()) {
    let a = new T.InstancedMesh(o.geometry, o.material, ms.length);
    ms.forEach((m, i) => a.setMatrixAt(i, m));
    g.add(a);
  }
}
function palm(p, x, y, z, h, r, far = false, hue = 0) {
  let g = group(p, x, y, z),
    lean = (r() - 0.5) * h * 0.36;
  beam(g, 0x483c36, [0, -h * 0.13, 0], [lean, h, 0], h * 0.046);
  let c = [
    0x136151, 0x207353, 0x318353, 0x537f39, 0x1f5848, 0x28657a, 0x336165,
    0x3c6c47, 0x7a394d, 0x236864,
  ][hue];
  if (far) {
    ball(g, c, lean, h, 0, h * 0.43, h * 0.23, h * 0.44);
    return;
  }
  for (let j = 0; j < 11; j++) {
    let f = group(g, lean, h, 0);
    f.rotation.y = j * 2.4;
    let l = h * (0.28 + r() * 0.27);
    f.rotation.z = 0.12 + r() * 0.85;
    let tint = j % 3 ? c : 0x69a646;
    obj(f, "leaf", tint, l * 0.38, 0, 0, l * 0.52, l * 0.09, l * 0.21);
    obj(
      f,
      "leaf",
      c,
      l * 0.86,
      -l * 0.22,
      0,
      l * 0.42,
      l * 0.06,
      l * 0.15,
    ).rotation.z = -0.85;
    if (j < 3)
      beam(
        g,
        0x463931,
        [0, h * 0.3, 0],
        [sin(j * 2) * h * 0.15, -0.4, cos(j * 2) * h * 0.15],
        h * 0.038,
      );
  }
  if (h > 16) beam(g, 0x30583b, [lean, h, 0], [lean + 0.3, h * 0.25, 0], 0.08);
}
function bush(g, x, y, z, h, c) {
  for (let i = 0; i < 9; i++) {
    let f = group(g, x, y, z);
    f.rotation.y = i * 2.4;
    let l = h * (0.48 + (i % 4) * 0.2);
    obj(
      f,
      "leaf",
      i % 3 ? c : 0x7eb545,
      l * 0.45,
      l * 0.45,
      0,
      l * 0.73,
      l * 0.1,
      l * 0.182,
    ).rotation.z = 0.3 + (i % 4) * 0.22;
  }
}
const sky = new T.Mesh(
  new T.SphereGeometry(1600, 48, 32),
  new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { top: { value: new T.Color() }, base: { value: new T.Color() } },
    vertexShader:
      "varying float h;void main(){h=position.y/1600.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform vec3 top,base;varying float h;void main(){gl_FragColor=vec4(mix(base,top,smoothstep(-.1,.52,h)),1.);
#include <colorspace_fragment>
}`,
  }),
);
scene.add(sky);
scene.fog = new T.FogExp2(0xffcda2, 0.007);
export function light(top, base, density, power = 1) {
  sky.position.copy(cam.position);
  sky.material.uniforms.top.value.set(top);
  sky.material.uniforms.base.value.set(base);
  scene.fog.color.set(base);
  scene.fog.density = density;
  hemi.intensity = power * 1.85;
  sun.intensity = power * 2.45;
}
const random = rng(751),
  decor = group(title);
for (let i = 0; i < 85; i++) {
  let x = random() * 360 - 180,
    z = -55 - random() * 155,
    h = random() ** 2 * 36 + 11 + abs(x) * 0.15;
  obj(decor, "rock", 0x19505a, x, -30, z, 14 + random() * 24, h, 26);
  for (let j = 0; j < 5; j++)
    palm(decor, x + j * 1.5, -32 + h * 0.73, z, 7 + random() * 9, random, true);
}
for (let i = 0; i < 90; i++)
  palm(
    decor,
    random() * 110 - 55,
    -21,
    -random() * 45 - 9,
    7 + random() * 14,
    random,
    i % 2 === 0,
  );
for (let x of [-11, 13, 17, -16])
  palm(decor, x, -8, -4, 19 + random() * 5, random);
obj(decor, "rock", 0x243d37, 3, -4, 0, 11, 4.45, 6);
for (let i = 0; i < 30; i++) {
  let x = random() * 19 - 8;
  if (abs(x - 4) > 1.2)
    bush(decor, x, -0.3, random() * 3, random() * 2.7 + 0.3, 0x12715a);
}
for (let i = 0; i < 30; i++)
  obj(
    decor,
    "rock",
    0x254c49,
    17 + random() * 17,
    -10,
    -37 + random() * 9,
    7,
    random() * 12,
    8,
  );
let wreck = ship(decor);
wreck.position.set(14, 5.6, -33);
wreck.rotation.set(-0.24, -1.09, 0.57);
wreck.scale.setScalar(1.37);
batch(decor);
export const hero = person(title, 0);
hero.position.set(4, 0.08, 0);
hero.rotation.y = 2.73;
hero.scale.setScalar(1.36);
let planet = obj(title, "round", 0xffdda5, 63, 51, -165, 32, 32, 32, true);
planet.material.fog = false;
let ring = obj(title, "ring", 0xffecd0, 63, 51, -165, 53, 9, 2, true);
ring.rotation.z = 0.31;
ring.material.fog = false;
function dots(parent, n, w, h, c, size) {
  let a = [];
  for (let i = 0; i < n; i++)
    a.push((random() - 0.5) * w, random() * h - h * 0.5, (random() - 0.5) * w);
  let geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(a, 3));
  let d = new T.Points(geo, new T.PointsMaterial({ color: c, size }));
  parent.add(d);
  return d;
}
export const dust = dots(title, 350, 38, 19, 0xffdc79, 0.036),
  stars = dots(space, 5500, 850, 680, 0xffffff, 0.65),
  flight = ship(space),
  orb = obj(space, "round", 0x168f88, 18, -47, -90, 54),
  rain = dots(world, 1800, 40, 25, 0xade3ff, 0.063);
export const dist = (a, b) => hypot(a.x - b.x, a.z - b.z),
  loc = (i, dx = 0, dz = 0) => ({
    x: regions[i][1] + dx,
    z: regions[i][2] + dz,
  });
export function zone(x, z) {
  let best = Infinity,
    k = 0;
  for (let i = 0; i < 10; i++) {
    let d = (x - regions[i][1]) ** 2 + (z - regions[i][2]) ** 2;
    if (d < best) {
      best = d;
      k = i;
    }
  }
  return k;
}
const river = (z) => -1380 + sin((z - 2100) / 235) * 60;
export function height(x, z) {
  let d = hypot(x, z),
    mt = max(0, 1 - hypot(x - 2900, z - 1300) / 1350);
  return (
    2.2 +
    clamp((d - 22) / 65, 0, 1) *
      (4 * sin(x * 0.038) * cos(z * 0.026) +
        8 * sin(z * 0.009) * sin(x * 0.017) +
        2 * sin(z * 0.083 + x * 0.045) +
        mt * (340 + 42 * cos(x * 0.023))) -
    max(0, 1 - abs(x - river(z)) / 60) * 20 -
    max(0, 1 - hypot(x + 3200, z - 400) / 530) * 6
  );
}
export const ground = (x, z) => max(0, height(x, z));
export function place(o, x, z, dy = 0) {
  o.position.set(x, ground(x, z) + dy, z);
  return o;
}
const water = new T.Mesh(
  new T.PlaneGeometry(850, 850),
  new T.MeshStandardMaterial({
    color: 0x168f99,
    transparent: true,
    opacity: 0.75,
    roughness: 0.23,
  }),
);
water.rotation.x = -Math.PI / 2;
world.add(water);
const chunks = new Map(),
  side = 64;
export const items = [];
function sector(X, Z, lod) {
  let g = group(world, X * side, 0, Z * side),
    r = rng(X * 11753 + Z * 73133 + 1533),
    k = zone(X * side + 32, Z * side + 32),
    geo = new T.PlaneGeometry(side, side, 16, 16);
  geo.rotateX(-Math.PI / 2);
  geo.translate(32, 0, 32);
  let v = geo.attributes.position,
    colors = [],
    base = new T.Color(
      [
        0x568443, 0x30643b, 0x316c65, 0x667436, 0x7da455, 0x405569, 0x9cacaf,
        0x6b7544, 0x663e4c, 0x487677,
      ][k],
    );
  for (let i = 0; i < v.count; i++) {
    let y = height(v.getX(i) + X * side, v.getZ(i) + Z * side);
    v.setY(i, y);
    colors.push(
      ...base
        .clone()
        .multiplyScalar(0.76 + r() * 0.46)
        .toArray(),
    );
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  let land = new T.Mesh(geo, terrainMat),
    flora = group(g);
  g.resources = [];
  for (let j = 0; j < 80; j++) {
    let x = r() * 64,
      z = r() * 64,
      wx = x + 64 * X,
      wz = z + 64 * Z,
      y = height(wx, wz),
      d = hypot(wx, wz),
      s = r();
    if (
      y < 0 ||
      d < 22 ||
      (k === 5 && abs(wx - 1100) < 9 && wz < 3360 && wz > 3220)
    )
      continue;
    if (j < 21) {
      if (s < 0.24 || k === 6)
        obj(flora, "rock", 0x536361, x, y, z, 2 + s * 4, 1 + s * 5, 2);
      else
        palm(
          flora,
          x,
          y,
          z,
          5 + s * (k === 1 ? 33 : 17),
          rng(j * 31 + X + Z),
          lod > 0,
          k,
        );
    } else if (!lod && j < 49)
      bush(
        flora,
        x,
        y - 0.15,
        z,
        0.32 + s * 1.28,
        k === 8 ? 0xac3851 : 0x33934e,
      );
    if (!lod && j >= 63) {
      for (let u = 0; u < 5; u++) {
        let h = 0.25 + (u % 3) * 0.1;
        obj(
          flora,
          "pole",
          0xffebba,
          x + u * 0.29,
          y + h * 0.5,
          z + sin(u),
          0.055,
          h,
          0.055,
        );
        ball(
          flora,
          k === 2 ? 0x77ffef : 0xf3793c,
          x + u * 0.29,
          y + h,
          z + sin(u),
          0.19,
          0.125,
          0.19,
          true,
        );
      }
    }
    if (j >= 49 && j < 63 && !lod) {
      let type = ["Holz", "Frucht", "Metall", "Kristall", "Wasser"][j % 5],
        id = `${X}:${Z}:${j}`,
        o = resource(g, type, x, y, z);
      let entry = { id, x: wx, z: wz, type, o };
      items.push(entry);
      g.resources.push(entry);
    }
  }
  batch(flora);
  g.add(land);
  g.land = land;
  g.lod = lod;
  return g;
}
const terrainMat = new T.MeshStandardMaterial({
  vertexColors: true,
  flatShading: true,
});
export function resource(p, t, x, y, z) {
  let i = ["Holz", "Frucht", "Metall", "Kristall", "Wasser"].indexOf(t),
    o = group(p, x, y, z);
  obj(
    o,
    ["pole", "ball", "box", "leaf", "pole"][i],
    [0x995832, 0xff5727, 0xb3ced8, 0x66faff, 0x318df6][i],
    0,
    0.4,
    0,
    0.34,
    i === 0 ? 1.9 : i === 3 ? 0.88 : 0.55,
    0.34,
    i === 3,
  ).rotation.z = i === 0 ? 1.43 : 0.09;
  ball(o, 0xffed93, 0, 1.43, 0, 0.067, 0.067, 0.067, true);
  return o;
}
export function stream(x, z, t, used) {
  water.position.set(x, 0.06 * sin(t * 2), z);
  let X = floor(x / 64),
    Z = floor(z / 64),
    needed = [];
  for (let i = -3; i <= 3; i++)
    for (let j = -3; j <= 3; j++) {
      let key = `${X + i}/${Z + j}`,
        lod = +(max(abs(i), abs(j)) > 1);
      needed.push([key, X + i, Z + j, lod, i * i + j * j]);
    }
  for (let [id, g] of chunks)
    if (!needed.some((n) => n[0] === id && n[3] === g.lod)) {
      world.remove(g);
      g.land.geometry.dispose();
      g.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
      });
      for (let a of g.resources) items.splice(items.indexOf(a), 1);
      chunks.delete(id);
    }
  for (let [id, a, b, l] of needed.sort((a, b) => a[4] - b[4]))
    if (!chunks.has(id)) {
      chunks.set(id, sector(a, b, l));
      break;
    }
  for (let a of items) a.o.visible = !used[a.id];
}
export const camp = group(world, 0, 2.2, 0),
  fire = group(camp);
let hull = ship(camp);
hull.position.set(7, 1.4, -17);
hull.rotation.set(0.25, -1.1, 0.5);
const border = group(camp),
  garden = rng(124);
for (let i = 0; i < 200; i++) {
  let r = 5 + garden() * 17,
    a = garden() * 6.28,
    x = r * sin(a),
    z = r * cos(a);
  if (i < 24)
    palm(border, (x / r) * 22, 0, (z / r) * 22, 8 + garden() * 11, garden);
  if (i < 82)
    bush(border, x, -0.08, z, r * (0.015 + garden() * 0.052), 0x347a39);
  for (let j = 0; j < 8; j++)
    obj(
      border,
      "leaf",
      j % 2 ? 0x759637 : 0x498143,
      x + garden(),
      0.11,
      z + garden(),
      0.047,
      0.11 + garden() * 0.25,
      0.047,
    ).rotation.z = garden() - 0.5;
  if (i % 6 === 0) ball(border, 0x586355, x, 0, z, 0.4, 0.2, 0.35);
}
for (let j = 0; j < 15; j++)
  box(
    border,
    j % 3 ? 0x424954 : 0xe46e39,
    4 + garden() * 11,
    0.22,
    -8 - garden() * 10,
    0.8,
    0.29,
    1.8,
  ).rotation.set(garden(), garden() * 5, 0.3);
batch(border);
const wind = { value: 0 };
for (let m of mats.values())
  if (
    [0x347a39, 0x33934e, 0x69a646, 0x759637, 0x498143, 0x7eb545].includes(
      m.color.getHex(),
    )
  ) {
    m.onBeforeCompile = (shader) => {
      shader.uniforms.wind = wind;
      shader.vertexShader =
        "uniform float wind;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
    #ifdef USE_INSTANCING
    transformed.z+=0.14*(position.x+1.)*sin(wind+instanceMatrix[3].x*.3+instanceMatrix[3].z*.2);
    #endif`,
        );
    };
  }
export function breeze(time) {
  wind.value = time * 2;
}
for (let i = 0; i < 9; i++) {
  let x = sin(i * 2.4 + 0.25) * 10,
    z = cos(i * 2.4 + 0.25) * 9;
  box(camp, 0x75573d, x, 0.5, z, 1.2, 1, 1.2);
  box(camp, 0xf1a643, x, 0.64, z, 1.23, 0.11, 1.23);
  ball(camp, 0x42454b, sin(i * 0.7), 0.15, cos(i * 0.7), 0.38, 0.28, 0.41);
}
obj(fire, "cone", 0xff6c16, 0, 0.76, 0, 0.67, 1.6, 0.67, true);
obj(fire, "cone", 0xffde74, 0.25, 0.5, 0.18, 0.47, 1.12, 0.44, true);
let glow = new T.PointLight(0xff8532, 22, 12);
glow.position.y = 1.5;
fire.add(glow);
for (let i = 0; i < 25; i++) {
  let x = sin(i * 2.4) * (12 + (i % 5)),
    z = cos(i * 2.4) * (12 + (i % 5)),
    type = ["Holz", "Metall", "Frucht", "Wasser", "Kristall"][i % 5];
  items.push({ id: "c" + i, x, z, type, o: resource(camp, type, x, 0, z) });
}
export function hut(x, z, i) {
  let g = place(group(world), x, z);
  if (i === 14) {
    box(g, 0x404b51, 0, 0.12, 0, 9, 0.15, 38);
    for (let j = -8; j < 9; j++) box(g, 0xffdf85, 0, 0.22, j * 2, 0.2, 0.03, 1);
    return g;
  }
  for (let s of [-1, 1]) {
    for (let d of [-1, 1])
      box(g, 0x835331, s * 2, 1.6, d * 1.7, 0.22, 3.2, 0.22);
    box(
      g,
      i % 2 ? 0x23837c : 0xd97531,
      s * 1.2,
      3.45,
      0,
      2.8,
      0.23,
      4.6,
    ).rotation.z = -s * 0.38;
  }
  box(g, 0x614937, 0, 0.18, 0, 4.5, 0.36, 3.8);
  box(g, 0x99ffdf, 0, 2.9, 1.8, 1, 0.1, 0.15, true);
  return g;
}
for (let i = 1; i < 10; i++) {
  let { x, z } = loc(i),
    g = place(group(world), x, z);
  if (i === 5) {
    for (let j = 0; j < 27; j++) {
      let y = ground(x, z - j * 5) - g.position.y;
      for (let s of [-1, 1]) {
        obj(g, "rock", 0x354854, s * 8, y + 2, -j * 5, 4, 7, 5);
        obj(g, "leaf", 0x52efe8, s * 4, y + 1, -j * 5, 1, 2, 1, true);
      }
      box(g, 0x293e4a, 0, y + 7, -j * 5, 17, 2, 6);
    }
    batch(g);
  } else {
    for (let s of [-1, 1]) box(g, 0x36555a, s * 4, 4, 0, 1.7, 10, 2);
    box(g, 0x38464a, 0, 9, 0, 10, 2, 2);
    box(g, 0x62ffde, 0, 9, 1.1, 6, 0.14, 0.14, true);
    if (i === 9) for (let j = 0; j < 5; j++) hut(x + 8, z - 12 * j, j);
  }
}
