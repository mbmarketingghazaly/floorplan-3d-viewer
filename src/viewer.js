import config from "../config.js";
const U = await fetch(config.dataUrl).then((r) => {
  if (!r.ok) throw new Error("unit data not loaded");
  return r.json();
});
import * as r from "three";
import { OrbitControls as we } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment as ve } from "three/addons/environments/RoomEnvironment.js";
var R = config;
var J = new Map(),
  Z = (d, e) => {
    if (!J.has(d)) {
      let s = getComputedStyle(document.documentElement)
        .getPropertyValue(d)
        .trim();
      J.set(d, s || e);
    }
    return J.get(d);
  };
function N(d, e = !0) {
  return !d || !d.length
    ? ""
    : "M" +
        d.map((s) => `${s[0].toFixed(2)} ${s[1].toFixed(2)}`).join("L") +
        (e ? "Z" : "");
}
function ae(d, { labels: e = !1 } = {}) {
  let [s, t] = d.size,
    o = Z("--ink-2", "#6b6b60"),
    n = Z("--olive", "#889549"),
    a = [];
  a.push(`<rect x="0" y="0" width="${s}" height="${t}" fill="#fbfaf5"/>`);
  for (let c of d.footprint || [])
    a.push(`<path d="${N(c.outer)}" fill="#f3f1e8" stroke="none"/>`);
  for (let c of d.rooms || []) {
    let p = R.categories[c.type];
    c.poly &&
      p &&
      a.push(
        `<path d="${N(c.poly)}" fill="${p.color}" fill-opacity="0.16" stroke="none"/>`,
      );
  }
  let i = (c, p, h, l) => {
    for (let m of c || [])
      (m.inner &&
        m.inner.length > 2 &&
        a.push(
          `<path d="${N(m.inner)}" fill="${h}" stroke="none" opacity="${l}"/>`,
        ),
        a.push(
          `<path d="${N(m.outer)}" fill="none" stroke="${o}" stroke-width="${p}" stroke-linejoin="round" opacity="0.95"/>`,
        ));
  };
  if ((i(d.walls, 0.07, "#d9d5c6", 1), i(d.glass, 0.09, n, 1), e))
    for (let c of d.rooms || [])
      c.anchor &&
        a.push(
          `<text x="${c.anchor[0]}" y="${c.anchor[1]}" font-size="0.5" fill="#3a3a32" text-anchor="middle">${c.name}</text>`,
        );
  return `<svg viewBox="0 0 ${s} ${t}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">${a.join("")}</svg>`;
}
function q(d, e = 1024) {
  let [s, t] = d.size,
    o = Math.min(e / s, e / t, 60),
    n = document.createElement("canvas");
  ((n.width = Math.round(s * o)), (n.height = Math.round(t * o)));
  let a = n.getContext("2d");
  ((a.fillStyle = "#fbfaf5"), a.fillRect(0, 0, n.width, n.height));
  let i = n.width / s,
    c = n.height / t,
    p = (l) => {
      (a.beginPath(),
        l.forEach((m, v) =>
          v ? a.lineTo(m[0] * i, m[1] * c) : a.moveTo(m[0] * i, m[1] * c),
        ),
        a.closePath());
    };
  for (let l of d.footprint || [])
    (p(l.outer), (a.fillStyle = "#f1efe4"), a.fill());
  for (let l of d.rooms || []) {
    let m = R.categories[l.type];
    !l.poly ||
      !m ||
      (p(l.poly),
      (a.fillStyle = m.color),
      (a.globalAlpha = 0.18),
      a.fill(),
      (a.globalAlpha = 1));
  }
  a.lineJoin = "round";
  let h = (l, m, v) => {
    for (let w of l || [])
      (w.inner &&
        w.inner.length > 2 &&
        (p(w.inner), (a.fillStyle = "#dedac9"), a.fill()),
        p(w.outer),
        (a.strokeStyle = v),
        (a.lineWidth = Math.max(1, m * o)),
        a.stroke());
  };
  return (
    h(d.walls, 0.07, "#6b6b60"),
    h(d.glass, 0.1, Z("--olive", "#889549")),
    n
  );
}
function re(d) {
  let e = 0,
    s = 0;
  for (let t of d) ((e += t[0]), (s += t[1]));
  return [e / d.length, s / d.length];
}
function ge(d) {
  let e = d.slice().sort((n, a) => n[0] - a[0] || n[1] - a[1]);
  if (e.length < 3) return e;
  let s = (n, a, i) =>
      (a[0] - n[0]) * (i[1] - n[1]) - (a[1] - n[1]) * (i[0] - n[0]),
    t = [];
  for (let n of e) {
    for (; t.length >= 2 && s(t[t.length - 2], t[t.length - 1], n) <= 0;)
      t.pop();
    t.push(n);
  }
  let o = [];
  for (let n = e.length - 1; n >= 0; n--) {
    let a = e[n];
    for (; o.length >= 2 && s(o[o.length - 2], o[o.length - 1], a) <= 0;)
      o.pop();
    o.push(a);
  }
  return (o.pop(), t.pop(), t.concat(o));
}
function K(d) {
  let e = ge(d);
  if (e.length < 3) return null;
  let s = null;
  for (let E = 0; E < e.length; E++) {
    let y = e[E],
      T = e[(E + 1) % e.length],
      g = T[0] - y[0],
      x = T[1] - y[1],
      M = Math.hypot(g, x);
    if (M < 1e-9) continue;
    let L = g / M,
      k = x / M,
      $ = -k,
      P = L,
      _ = 1 / 0,
      I = -1 / 0,
      z = 1 / 0,
      O = -1 / 0;
    for (let V of e) {
      let F = V[0] * L + V[1] * k,
        j = V[0] * $ + V[1] * P;
      (F < _ && (_ = F), F > I && (I = F), j < z && (z = j), j > O && (O = j));
    }
    let ie = (I - _) * (O - z);
    (!s || ie < s.area) &&
      (s = {
        area: ie,
        ux: L,
        uy: k,
        vx: $,
        vy: P,
        minU: _,
        maxU: I,
        minV: z,
        maxV: O,
      });
  }
  let { ux: t, uy: o, vx: n, vy: a, minU: i, maxU: c, minV: p, maxV: h } = s,
    l = (i + c) / 2,
    m = (p + h) / 2,
    v = (E, y) => [E * t + y * n, E * o + y * a],
    w = c - i,
    u = h - p,
    f = [v(i, p), v(c, p), v(c, h), v(i, h)];
  return w >= u
    ? { center: v(l, m), axis: [t, o], len: w, wid: u, corners: f }
    : { center: v(l, m), axis: [n, a], len: u, wid: w, corners: f };
}
var ce = (d) => (d < 0.5 ? 4 * d * d * d : 1 - Math.pow(-2 * d + 2, 3) / 2),
  be = (d) => 1 - Math.pow(1 - d, 3),
  Q = class {
    constructor() {
      this.list = [];
    }
    add(e, s, { ease: t = ce, onDone: o } = {}) {
      let n = {
        t0: performance.now(),
        duration: e,
        onUpdate: s,
        ease: t,
        onDone: o,
        done: !1,
      };
      return (this.list.push(n), n);
    }
    update(e) {
      for (let s of this.list) {
        if (s.done) continue;
        let t = Math.min(1, (e - s.t0) / s.duration);
        (s.onUpdate(s.ease(t)),
          t >= 1 && ((s.done = !0), s.onDone && s.onDone()));
      }
      this.list = this.list.filter((s) => !s.done);
    }
    get busy() {
      return this.list.length > 0;
    }
  };
function le(d, e, s) {
  let t = 1 / 0,
    o = s.length;
  for (let n = 0; n < o; n++) {
    let a = s[n],
      i = s[(n + 1) % o],
      c = i[0] - a[0],
      p = i[1] - a[1],
      h = e[0] * p - e[1] * c;
    if (Math.abs(h) < 1e-9) continue;
    let l = ((a[0] - d[0]) * p - (a[1] - d[1]) * c) / h,
      m = ((a[0] - d[0]) * e[1] - (a[1] - d[1]) * e[0]) / h;
    l > 0.05 && m >= 0 && m <= 1 && l < t && (t = l);
  }
  return t;
}
var Y = class {
  constructor(e, s) {
    ((this.container = e),
      (this.labelLayer = s),
      (this.listeners = {}),
      (this.options = {
        grid: !1,
        scale: !0,
        labels: !0,
        fullWalls: !1,
        autoRotate: !0,
        colorRooms: !1,
      }),
      (this.touring = !1),
      (this._catHL = null),
      (this.mode = "iso"),
      (this.unit = null),
      (this.rooms = []),
      (this.hovered = null),
      (this.selected = null),
      (this.tweens = new Q()),
      (this.labels = []),
      (this._tmpV = new r.Vector3()),
      (this.insetBottom = 92));
    let t = new r.WebGLRenderer({
      antialias: !0,
      alpha: !0,
      powerPreference: "high-performance",
    });
    (t.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)),
      (t.shadowMap.enabled = !0),
      (t.shadowMap.type = r.PCFSoftShadowMap),
      (t.toneMapping = r.ACESFilmicToneMapping),
      (t.toneMappingExposure = 1.05),
      (t.outputColorSpace = r.SRGBColorSpace),
      e.appendChild(t.domElement),
      (this.renderer = t));
    let o = new r.Scene();
    this.scene = o;
    let n = new r.PMREMGenerator(t);
    ((o.environment = n.fromScene(new ve(), 0.04).texture),
      (o.environmentIntensity = 0.55));
    let a = new r.PerspectiveCamera(R.fov, 1, 0.05, 600);
    (a.position.set(18, 16, 18), (this.camera = a));
    let i = new we(a, t.domElement);
    ((i.enableDamping = !0),
      (i.dampingFactor = 0.08),
      (i.maxPolarAngle = Math.PI * 0.49),
      (i.minDistance = 3),
      (i.maxDistance = 90),
      (i.autoRotate = this.options.autoRotate),
      (i.autoRotateSpeed = 0.45),
      (i.screenSpacePanning = !1),
      i.addEventListener("start", () => {
        this._userInteracted();
      }),
      (this.controls = i));
    let c = new r.HemisphereLight(16777215, 13617331, 0.55);
    o.add(c);
    let p = new r.DirectionalLight(16777215, 1.9);
    (p.position.set(-14, 26, 12),
      (p.castShadow = !0),
      p.shadow.mapSize.set(2048, 2048),
      (p.shadow.bias = -4e-4),
      (p.shadow.normalBias = 0.03),
      (p.shadow.radius = 4),
      o.add(p),
      o.add(p.target),
      (this.sun = p));
    let h = new r.DirectionalLight(16774368, 0.35);
    (h.position.set(16, 10, -14), o.add(h));
    let l = new r.Mesh(
      new r.PlaneGeometry(400, 400),
      new r.ShadowMaterial({ opacity: 0.16 }),
    );
    ((l.rotation.x = -Math.PI / 2),
      (l.position.y = -0.32),
      (l.receiveShadow = !0),
      o.add(l),
      (this.stage = new r.Mesh(
        new r.CircleGeometry(1, 96),
        new r.MeshBasicMaterial({
          map: this._stageTexture(),
          transparent: !0,
          depthWrite: !1,
        }),
      )),
      (this.stage.rotation.x = -Math.PI / 2),
      (this.stage.position.y = -0.33),
      o.add(this.stage),
      (this.unitGroup = null),
      (this.raycaster = new r.Raycaster()),
      (this.pointer = new r.Vector2()),
      this._bindPointer(),
      (this.resizeObserver = new ResizeObserver(() => this.resize())),
      this.resizeObserver.observe(e),
      this.resize(),
      (this.clock = new r.Clock()),
      t.setAnimationLoop(() => this._frame()));
  }
  on(e, s) {
    return ((this.listeners[e] = this.listeners[e] || []).push(s), this);
  }
  emit(e, ...s) {
    (this.listeners[e] || []).forEach((t) => t(...s));
  }
  _bindPointer() {
    let e = this.renderer.domElement,
      s = null;
    (e.addEventListener("pointermove", (t) => {
      let o = e.getBoundingClientRect();
      (this.pointer.set(
        ((t.clientX - o.left) / o.width) * 2 - 1,
        -((t.clientY - o.top) / o.height) * 2 + 1,
      ),
        (this._pointerDirty = !0),
        t.pointerType === "touch" && (this._pointerDirty = !1));
    }),
      e.addEventListener("pointerdown", (t) => {
        s = [t.clientX, t.clientY, performance.now()];
      }),
      e.addEventListener("pointerup", (t) => {
        if (!s) return;
        let o = Math.hypot(t.clientX - s[0], t.clientY - s[1]),
          n = performance.now() - s[2];
        if (((s = null), o < 6 && n < 600)) {
          let a = e.getBoundingClientRect();
          this.pointer.set(
            ((t.clientX - a.left) / a.width) * 2 - 1,
            -((t.clientY - a.top) / a.height) * 2 + 1,
          );
          let i = this._pickRoom();
          this.selectRoom(i ? i.userData.room : null, { fromClick: !0 });
        }
      }),
      e.addEventListener("pointerleave", () => {
        this._setHover(null);
      }));
  }
  _userInteracted() {
    (this.touring && this.stopTour(!1),
      this.options.autoRotate &&
        this.controls.autoRotate &&
        ((this.controls.autoRotate = !1),
        clearTimeout(this._idleTimer),
        (this._idleTimer = setTimeout(() => {
          this.options.autoRotate &&
            this.mode === "iso" &&
            (this.controls.autoRotate = !0);
        }, 9e3))));
  }
  resize() {
    let e = this.container.clientWidth || 1,
      s = this.container.clientHeight || 1;
    (this.renderer.setSize(e, s, !1),
      (this.camera.aspect = e / s),
      this.camera.updateProjectionMatrix());
  }
  _stageTexture() {
    let e = document.createElement("canvas");
    e.width = e.height = 512;
    let s = e.getContext("2d"),
      t = s.createRadialGradient(256, 256, 40, 256, 256, 256);
    (t.addColorStop(0, "rgba(255,255,255,0.85)"),
      t.addColorStop(0.55, "rgba(255,255,255,0.45)"),
      t.addColorStop(1, "rgba(255,255,255,0)"),
      (s.fillStyle = t),
      s.fillRect(0, 0, 512, 512));
    let o = new r.CanvasTexture(e);
    return ((o.colorSpace = r.SRGBColorSpace), o);
  }
  _shape(e, s, t) {
    let o = (a) => new r.Vector2(a[0] - s / 2, -(a[1] - t / 2)),
      n = new r.Shape(e.outer.map(o));
    for (let a of e.holes || []) n.holes.push(new r.Path(a.map(o)));
    return n;
  }
  _extrude(
    e,
    s,
    t,
    o,
    n,
    { y: a = 0, castShadow: i = !0, receiveShadow: c = !0 } = {},
  ) {
    let p = e.map((m) => this._shape(m, s, t));
    if (!p.length) return null;
    let h = new r.ExtrudeGeometry(p, {
      depth: o,
      bevelEnabled: !1,
      curveSegments: 4,
    });
    (h.rotateX(-Math.PI / 2), h.translate(0, a, 0), h.computeVertexNormals());
    let l = new r.Mesh(h, n);
    return ((l.castShadow = i), (l.receiveShadow = c), l);
  }
  async loadUnit(e) {
    (this.stopTour(!1),
      (this.unit = e),
      this.selectRoom(null),
      this._setHover(null),
      this._clearLabels(),
      this.unitGroup &&
        (this.scene.remove(this.unitGroup),
        this._dispose(this.unitGroup),
        (this.unitGroup = null)));
    let [s, t] = e.size,
      o = new r.Group(),
      n = R.colors,
      a = new r.MeshStandardMaterial({
        color: n.slab,
        roughness: 0.85,
        metalness: 0,
      }),
      i = this._extrude(e.footprint, s, t, 0.3, a, { y: -0.3 });
    i && o.add(i);
    let c;
    (e.texture
      ? ((c = await new Promise((M, L) =>
          new r.TextureLoader().load(e.texture, M, void 0, L),
        )),
        (c.generateMipmaps = !0),
        (c.minFilter = r.LinearMipmapLinearFilter))
      : (c = new r.CanvasTexture(q(e))),
      (c.colorSpace = r.SRGBColorSpace),
      (c.anisotropy = this.renderer.capabilities.getMaxAnisotropy()));
    let p = new r.MeshStandardMaterial({
        map: c,
        alphaTest: 0.35,
        roughness: 0.95,
        metalness: 0,
      }),
      h = new r.Mesh(new r.PlaneGeometry(s, t), p);
    ((h.rotation.x = -Math.PI / 2),
      (h.position.y = 0.012),
      (h.receiveShadow = !0),
      o.add(h));
    let l = new r.Group(),
      m = [
        new r.MeshStandardMaterial({ color: n.wallTop, roughness: 0.7 }),
        new r.MeshStandardMaterial({ color: n.wall, roughness: 0.6 }),
      ],
      v = this._extrude(e.walls, s, t, R.wallHeight, m);
    if (v) {
      l.add(v);
      let M = new r.LineSegments(
        new r.EdgesGeometry(v.geometry, 30),
        new r.LineBasicMaterial({
          color: 6052432,
          transparent: !0,
          opacity: 0.35,
        }),
      );
      l.add(M);
    }
    if (e.glass && e.glass.length) {
      let M = new r.MeshStandardMaterial({ color: n.wall, roughness: 0.6 }),
        L = this._extrude(e.glass, s, t, 0.9, M);
      L && l.add(L);
      let k = new r.MeshPhysicalMaterial({
          color: n.glass,
          transparent: !0,
          opacity: 0.38,
          roughness: 0.08,
          metalness: 0,
          transmission: 0,
          side: r.DoubleSide,
          depthWrite: !1,
        }),
        $ = this._extrude(e.glass, s, t, R.wallHeight - 0.9 - 0.45, k, {
          y: 0.9,
          castShadow: !1,
        });
      $ && l.add($);
    }
    (o.add(l), (this.wallsGroup = l));
    let w = new r.MeshStandardMaterial({
        color: 16184558,
        roughness: 0.9,
        side: r.DoubleSide,
      }),
      u = this._extrude(e.footprint, s, t, 0.08, w, {
        y: R.wallHeight,
        castShadow: !1,
      });
    (u && ((u.visible = !1), o.add(u)), (this.ceiling = u), (this.rooms = []));
    let f = new r.Group(),
      E = (M, L) => {
        let k = this._shape({ outer: M, holes: [] }, s, t),
          $ = new r.ShapeGeometry(k);
        ($.rotateX(-Math.PI / 2), $.translate(0, 0.03, 0));
        let P = new r.MeshBasicMaterial({
            color: n.highlight,
            transparent: !0,
            opacity: 0,
            depthWrite: !1,
          }),
          _ = new r.Mesh($, P);
        return (
          (_.renderOrder = 1),
          (_.userData.room = L),
          (_.userData.cat = L.extra ? null : R.categories[L.type] || null),
          (L.obb = K(M)),
          (L.center = re(M)),
          f.add(_),
          this.rooms.push(_),
          _
        );
      };
    for (let M of e.rooms) M.poly && E(M.poly, M);
    for (let M of e.extra || [])
      M.poly &&
        E(M.poly, {
          ...M,
          name:
            M.type === "balcony"
              ? "بلكونة / تراس"
              : M.type === "void"
                ? "منور"
                : "منطقة توزيع",
          extra: !0,
        });
    o.add(f);
    let y = Math.ceil(Math.max(s, t)) + 6,
      T = new r.GridHelper(y, y, 8951113, 12173216);
    ((T.position.y = 0.02),
      (T.material.transparent = !0),
      (T.material.opacity = 0.35),
      (T.material.depthWrite = !1),
      (T.visible = this.options.grid),
      o.add(T),
      (this.grid = T),
      (this.scaleGroup = this._buildScaleRefs(e, s, t)),
      (this.scaleGroup.visible = this.options.scale),
      o.add(this.scaleGroup),
      (this.dimGroup = new r.Group()),
      o.add(this.dimGroup),
      (this.odimGroup = new r.Group()),
      (this.odimGroup.visible = !1),
      o.add(this.odimGroup),
      this.scene.add(o),
      (this.unitGroup = o));
    let g = Math.hypot(s, t);
    this.stage.scale.setScalar(g * 0.95);
    let x = this.sun.shadow.camera;
    ((x.left = -g),
      (x.right = g),
      (x.top = g),
      (x.bottom = -g),
      (x.near = 1),
      (x.far = 120),
      x.updateProjectionMatrix(),
      this._makeLabels(e),
      this._makeOverallDims(e),
      this._applyRoomStyles(),
      this.setMode("iso", { animate: !0, intro: !0 }),
      this.emit("unit", e));
  }
  _buildScaleRefs(e, s, t) {
    let o = new r.Group(),
      n = new r.MeshStandardMaterial({ color: R.colors.olive, roughness: 0.6 }),
      a = new r.Group(),
      i = new r.Mesh(new r.CylinderGeometry(0.13, 0.11, 0.8, 12), n);
    i.position.y = 0.4;
    let c = new r.Mesh(new r.CapsuleGeometry(0.19, 0.55, 4, 12), n);
    c.position.y = 1.1;
    let p = new r.Mesh(new r.SphereGeometry(0.12, 16, 12), n);
    ((p.position.y = 1.63),
      a.add(i, c, p),
      a.traverse((y) => {
        y.isMesh && (y.castShadow = !0);
      }));
    let h, l;
    if (e.entrance) ((h = e.entrance[0] - s / 2), (l = e.entrance[1] - t / 2));
    else {
      let y = e.rooms.find((T) => T.type === "reception" && T.anchor);
      ((h = (y ? y.anchor[0] : s / 2) - s / 2),
        (l = (y ? y.anchor[1] : t / 2) - t / 2));
    }
    (a.position.set(h, 0, l),
      (a.userData.label = {
        text: "شخص ١٫٧٥ م",
        y: 1.95,
      }),
      o.add(a));
    let m = new r.Group(),
      v = new r.MeshStandardMaterial({
        color: 12106946,
        roughness: 0.4,
        metalness: 0.3,
      }),
      w = new r.Mesh(new r.BoxGeometry(4.5, 0.62, 1.8), v);
    w.position.y = 0.55;
    let u = new r.Mesh(new r.BoxGeometry(2.3, 0.6, 1.6), v);
    (u.position.set(-0.2, 1.15, 0), m.add(w, u));
    let f = new r.CylinderGeometry(0.33, 0.33, 0.22, 16);
    f.rotateX(Math.PI / 2);
    let E = new r.MeshStandardMaterial({ color: 2829099, roughness: 0.9 });
    for (let [y, T] of [
      [-1.5, 0.9],
      [1.5, 0.9],
      [-1.5, -0.9],
      [1.5, -0.9],
    ]) {
      let g = new r.Mesh(f, E);
      (g.position.set(y, 0.33, T), m.add(g));
    }
    return (
      m.traverse((y) => {
        y.isMesh && (y.castShadow = !0);
      }),
      m.position.set(-s / 2 + 2.6, -0.3, -t / 2 - 2.3),
      (m.rotation.y = 0),
      (m.userData.label = {
        text: "سيارة ٤٫٥ م",
        y: 1.9,
      }),
      o.add(m),
      o
    );
  }
  _dispose(e) {
    e.traverse((s) => {
      (s.geometry && s.geometry.dispose(),
        s.material &&
          (Array.isArray(s.material) ? s.material : [s.material]).forEach(
            (o) => {
              (o.map && o.map.dispose(), o.dispose());
            },
          ));
    });
  }
  _clearLabels() {
    (this.labels.forEach((e) => e.el.remove()), (this.labels = []));
  }
  _makeLabels(e) {
    let [s, t] = e.size;
    for (let o of e.rooms) {
      if (!o.anchor) continue;
      let n = document.createElement("div");
      ((n.className = "lbl room-lbl"),
        (n.innerHTML = `<b>${o.name}</b><span><bdi dir="ltr">${
          o.dims
            ? o.dims
                .split("x")
                .map((a) => Number(a).toFixed(2))
                .join(" × ")
            : `${o.w.toFixed(2)} × ${o.l.toFixed(2)}`
        }</bdi> م</span>`),
        this.labelLayer.appendChild(n),
        this.labels.push({
          el: n,
          pos: new r.Vector3(o.anchor[0] - s / 2, 0.15, o.anchor[1] - t / 2),
          room: o,
          kind: "room",
        }));
    }
    this.scaleGroup.children.forEach((o) => {
      let n = document.createElement("div");
      ((n.className = "lbl ref-lbl"),
        (n.textContent = o.userData.label.text),
        this.labelLayer.appendChild(n),
        this.labels.push({
          el: n,
          pos: new r.Vector3(
            o.position.x,
            o.position.y + o.userData.label.y,
            o.position.z,
          ),
          kind: "ref",
        }));
    });
  }
  _updateLabels() {
    let e = this.container.clientWidth,
      s = this.container.clientHeight,
      t = this.camera.position.distanceTo(this.controls.target),
      o = (i) =>
        i.kind !== "room"
          ? -100
          : i.room === this.selected
            ? -20
            : i.room === this.hovered
              ? -10
              : -(i.room ? i.room.w * i.room.l : 0),
      n = [...this.labels].sort((i, c) => o(i) - o(c)),
      a = [];
    for (let i of n) {
      let c;
      if (this.mode === "walk") c = !1;
      else if (i.kind === "odim") c = this.mode === "top";
      else if (i.kind === "ref") c = this.options.scale;
      else {
        let [m, v] = this.unit ? this.unit.size : [10, 10],
          w = Math.max(45, this._fitDistance(m, v) * 1.4);
        c =
          (this.options.labels && this.mode !== "walk" && t < w) ||
          i.room === this.selected ||
          i.room === this.hovered;
      }
      if (!c) {
        i.el.style.display = "none";
        continue;
      }
      let p = this._tmpV.copy(i.pos).project(this.camera);
      if (p.z > 1 || p.z < -1) {
        i.el.style.display = "none";
        continue;
      }
      let h = ((p.x + 1) / 2) * e,
        l = ((1 - p.y) / 2) * s;
      if (((i.el.style.display = ""), i.kind === "room" || i.kind === "ref")) {
        i.lw == null &&
          ((i.lw = i.el.offsetWidth || 90), (i.lh = i.el.offsetHeight || 34));
        let m = { x0: h - i.lw / 2, x1: h + i.lw / 2, y0: l - i.lh, y1: l };
        if (
          i.kind === "room" &&
          i.room !== this.selected &&
          i.room !== this.hovered &&
          a.some(
            (w) => m.x0 < w.x1 && m.x1 > w.x0 && m.y0 < w.y1 && m.y1 > w.y0,
          )
        ) {
          i.el.style.display = "none";
          continue;
        }
        a.push(m);
      }
      ((i.el.style.transform = `translate(-50%,-100%) translate(${h}px, ${l}px)`),
        i.el.classList.toggle("active", i.room && i.room === this.selected));
    }
  }
  _pickRoom() {
    if (!this.rooms.length) return null;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    let e = this.raycaster.intersectObjects(this.rooms, !1);
    return e.length ? e[0].object : null;
  }
  _setHover(e) {
    e !== this.hovered &&
      ((this.hovered = e),
      this._applyRoomStyles(),
      (this.renderer.domElement.style.cursor = e ? "pointer" : ""),
      this.emit("hover", e));
  }
  selectRoom(e, { fromClick: s = !1 } = {}) {
    (e && e.extra && (e = null),
      (this.selected = e),
      this._applyRoomStyles(),
      this._drawDimensions(e),
      this.emit("select", e, { fromClick: s }));
  }
  _applyRoomStyles() {
    let e = R.colors,
      s = this.options.colorRooms && this.mode !== "walk";
    for (let t of this.rooms) {
      let o = t.userData.room,
        n = t.userData.cat,
        a = 0,
        i = e.highlight;
      (this._catHL
        ? n && n.key === this._catHL && ((a = 0.5), (i = n.color))
        : o === this.selected
          ? ((a = s && n ? 0.68 : 0.34), (i = s && n ? n.color : e.highlight))
          : o === this.hovered
            ? ((a = s && n ? 0.52 : 0.2), (i = s && n ? n.color : e.highlight))
            : s && n && ((a = 0.38), (i = n.color)),
        (t.material.opacity = a),
        t.material.color.set(i));
    }
  }
  highlightCategory(e) {
    ((this._catHL = e || null), this._applyRoomStyles());
  }
  _makeOverallDims(e) {
    let s = this.odimGroup;
    if (!s) return;
    let [t, o] = e.size,
      n = [];
    for (let u of e.footprint || []) for (let f of u.outer) n.push(f);
    if (n.length < 3) return;
    let a = K(n),
      i = [a.axis[0], a.axis[1]],
      c = [-a.axis[1], a.axis[0]],
      p = a.center,
      h = 0.3,
      l = new r.LineBasicMaterial({ color: 4147746 }),
      m = (u, f = 0.06) => new r.Vector3(u[0] - t / 2, f, u[1] - o / 2),
      v = (u) =>
        new r.Line(new r.BufferGeometry().setFromPoints(u.map((f) => m(f))), l),
      w = [
        {
          dir: i,
          half: a.len / 2,
          normal: c,
          normHalf: a.wid / 2,
          text: a.len,
        },
        {
          dir: c,
          half: a.wid / 2,
          normal: i,
          normHalf: a.len / 2,
          text: a.wid,
        },
      ];
    for (let u of w) {
      let f = [0.9, 0.45, 0, -0.45, -0.9, 1.35, -1.35],
        E = this._topCamera(),
        y = null;
      for (let k of [1, -1]) {
        let $ = [u.normal[0] * k, u.normal[1] * k];
        for (let P of f) {
          let _ = [
              p[0] + $[0] * (u.normHalf + P),
              p[1] + $[1] * (u.normHalf + P),
            ],
            I = [_[0] - u.dir[0] * u.half, _[1] - u.dir[1] * u.half],
            z = [_[0] + u.dir[0] * u.half, _[1] + u.dir[1] * u.half],
            O = [_[0] + $[0] * 0.45, _[1] + $[1] * 0.45];
          if (this._inView(I, E) && this._inView(z, E) && this._inView(O, E)) {
            y = { n: $, a: I, b: z, lp: O };
            break;
          }
        }
        if (y) break;
      }
      if (!y) {
        let k =
            u.normal[0] + u.normal[1] >= 0
              ? u.normal
              : [-u.normal[0], -u.normal[1]],
          $ = [
            p[0] + k[0] * (u.normHalf + 0.45),
            p[1] + k[1] * (u.normHalf + 0.45),
          ];
        y = {
          n: k,
          a: [$[0] - u.dir[0] * u.half, $[1] - u.dir[1] * u.half],
          b: [$[0] + u.dir[0] * u.half, $[1] + u.dir[1] * u.half],
          lp: [$[0] + k[0] * 0.45, $[1] + k[1] * 0.45],
        };
      }
      let { n: T, a: g, b: x, lp: M } = y;
      s.add(v([g, x]));
      for (let k of [g, x])
        s.add(
          v([
            [k[0] - T[0] * h, k[1] - T[1] * h],
            [k[0] + T[0] * h, k[1] + T[1] * h],
          ]),
        );
      let L = document.createElement("div");
      ((L.className = "lbl dim-lbl odim"),
        (L.textContent = `≈ ${u.text.toFixed(1)} م`),
        (L.title =
          "بُعد تقريبي مستنتج من رسم المخطط — ليس من الكتالوج"),
        this.labelLayer.appendChild(L),
        this.labels.push({ el: L, pos: m(M, 0.1), kind: "odim" }));
    }
    this.overall = { w: a.len, h: a.wid };
  }
  _topPose() {
    let [e, s] = this.unit.size,
      t = Math.max(1, this.container.clientHeight),
      o = Math.min(this.insetBottom || 0, t * 0.3),
      n = Math.max(120, t - o) / t,
      a = Math.tan(r.MathUtils.degToRad(this.camera.fov) / 2),
      i =
        (Math.max(s / 2 / a, e / 2 / (a * Math.max(0.5, this.camera.aspect))) *
          1.12) /
          n +
        2,
      c = ((o / 2) * (2 * i * a)) / t,
      p = r.MathUtils.degToRad(0.6);
    return {
      cam: new r.Vector3(0, Math.cos(p) * i, Math.sin(p) * i),
      target: new r.Vector3(0, 0, -c),
    };
  }
  _topCamera() {
    let { cam: e, target: s } = this._topPose(),
      t = this.camera.clone();
    return (
      t.position.copy(e),
      t.up.set(0, 1, 0),
      t.lookAt(s),
      t.updateProjectionMatrix(),
      t.updateMatrixWorld(!0),
      t
    );
  }
  _inView(e, s = this.camera) {
    let [t, o] = this.unit.size,
      n = new r.Vector3(e[0] - t / 2, 0.06, e[1] - o / 2).project(s);
    return n.z > -1 && n.z < 1 && Math.abs(n.x) < 0.9 && Math.abs(n.y) < 0.9;
  }
  startTour() {
    if (!this.unit) return;
    this.stopTour(!1);
    let e = this.unit.rooms.filter((o) => o.poly && o.anchor);
    if (!e.length) return;
    ((this.touring = !0),
      (this.controls.autoRotate = !1),
      this.emit("tour", !0));
    let s = 0,
      t = () => {
        if (this.touring) {
          if (s >= e.length) {
            this.stopTour(!0);
            return;
          }
          (this.mode === "walk" && this.setMode("iso", { animate: !1 }),
            this.focusRoom(e[s++]),
            (this._tourTimer = setTimeout(t, R.tourStep)));
        }
      };
    t();
  }
  stopTour(e = !0) {
    let s = this.touring;
    ((this.touring = !1),
      clearTimeout(this._tourTimer),
      s &&
        (e
          ? (this.selectRoom(null), this.setMode("iso"))
          : (this.controls.autoRotate =
              this.options.autoRotate && this.mode === "iso"),
        this.emit("tour", !1)));
  }
  get walkRooms() {
    return this.unit ? this.unit.rooms.filter((e) => e.poly && e.anchor) : [];
  }
  walkStep(e) {
    let s = this.walkRooms;
    if (!s.length) return;
    let t = s.indexOf(this.selected);
    ((t = t < 0 ? 0 : (t + e + s.length) % s.length),
      this.setMode("walk", { room: s[t] }));
  }
  getPose() {
    if (!this.unit) return null;
    let [e, s] = this.unit.size,
      t = this.camera.position,
      o = this.camera.getWorldDirection(this._tmpV);
    return {
      x: t.x + e / 2,
      y: t.z + s / 2,
      heading: Math.atan2(o.z, o.x),
      W: e,
      H: s,
    };
  }
  _drawDimensions(e) {
    let s = this.dimGroup;
    if (!s) return;
    for (; s.children.length;) {
      let f = s.children.pop();
      f.geometry && f.geometry.dispose();
    }
    if (
      ((this.labels = this.labels.filter((f) =>
        f.kind === "dim" ? (f.el.remove(), !1) : !0,
      )),
      !e || !e.obb)
    )
      return;
    let [t, o] = this.unit.size,
      n = e.obb,
      a = [n.axis[0], n.axis[1]],
      i = [-n.axis[1], n.axis[0]],
      c = n.center,
      p = 0.35,
      h = new r.LineBasicMaterial({ color: 4147746 }),
      l = (f, E = 0.06) => new r.Vector3(f[0] - t / 2, E, f[1] - o / 2),
      m = (f) =>
        new r.Line(new r.BufferGeometry().setFromPoints(f.map((E) => l(E))), h),
      v = Math.max(e.w, e.l),
      w = Math.min(e.w, e.l),
      u = [
        { dir: a, half: n.len / 2, normal: i, normHalf: n.wid / 2, text: v },
        { dir: i, half: n.wid / 2, normal: a, normHalf: n.len / 2, text: w },
      ];
    for (let f of u) {
      let E = [
          c[0] + f.normal[0] * (f.normHalf + p),
          c[1] + f.normal[1] * (f.normHalf + p),
        ],
        y = [E[0] - f.dir[0] * f.half, E[1] - f.dir[1] * f.half],
        T = [E[0] + f.dir[0] * f.half, E[1] + f.dir[1] * f.half];
      s.add(m([y, T]));
      let g = 0.18;
      for (let M of [y, T])
        s.add(
          m([
            [M[0] - f.normal[0] * g, M[1] - f.normal[1] * g],
            [M[0] + f.normal[0] * g, M[1] + f.normal[1] * g],
          ]),
        );
      let x = document.createElement("div");
      ((x.className = "lbl dim-lbl"),
        (x.textContent = `${f.text.toFixed(2)} م`),
        this.labelLayer.appendChild(x),
        this.labels.push({
          el: x,
          pos: l([E[0] + f.normal[0] * 0.25, E[1] + f.normal[1] * 0.25], 0.1),
          kind: "dim",
          room: e,
        }));
    }
  }
  setOption(e, s) {
    ((this.options[e] = s),
      e === "grid" && this.grid && (this.grid.visible = s),
      e === "scale" &&
        this.scaleGroup &&
        (this.scaleGroup.visible = s && this.mode !== "walk"),
      e === "autoRotate" &&
        (this.controls.autoRotate = s && this.mode === "iso"),
      e === "fullWalls" && this._tweenWalls(this._targetWallScale()),
      e === "colorRooms" && this._applyRoomStyles());
  }
  _targetWallScale() {
    return this.mode === "walk" || this.options.fullWalls
      ? 1
      : R.cutawayHeight / R.wallHeight;
  }
  _tweenFov(e, s = 900) {
    let t = this.camera,
      o = t.fov;
    if (s <= 0 || Math.abs(o - e) < 0.1) {
      ((t.fov = e), t.updateProjectionMatrix());
      return;
    }
    this.tweens.add(s, (n) => {
      ((t.fov = o + (e - o) * n), t.updateProjectionMatrix());
    });
  }
  _tweenWalls(e, s = 700) {
    if (!this.wallsGroup) return;
    let t = this.wallsGroup.scale.y;
    this.tweens.add(s, (o) => {
      this.wallsGroup.scale.y = t + (e - t) * o;
    });
  }
  _fitDistance(e, s) {
    let t = Math.hypot(e, s) / 2,
      o = r.MathUtils.degToRad(this.camera.fov) / 2,
      n = Math.max(0.4, this.camera.aspect),
      a = Math.atan(Math.tan(o) * n);
    return t / Math.sin(Math.min(o, a));
  }
  setMode(e, { room: s = null, animate: t = !0, intro: o = !1 } = {}) {
    if (!this.unit) return;
    let [n, a] = this.unit.size,
      i = this.mode;
    this.mode = e;
    let c = new r.Vector3(0, 0, 0),
      p,
      h;
    if (e === "top") {
      let m = this._topPose();
      ((p = m.cam), (h = m.target));
    } else if (e === "walk") {
      let m =
          s ||
          this.selected ||
          this.unit.rooms.find((T) => T.type === "reception" && T.anchor) ||
          this.unit.rooms.find((T) => T.anchor),
        v = m && m.anchor ? m.anchor : [n / 2, a / 2],
        w =
          m && m.obb
            ? [m.obb.axis[0], m.obb.axis[1]]
            : [n / 2 - v[0], a / 2 - v[1]],
        u = Math.hypot(w[0], w[1]);
      (u < 1e-6 && ((w = [1, 0]), (u = 1)), (w = [w[0] / u, w[1] / u]));
      let f = v.slice();
      if (m && m.poly) {
        let T = le(v, w, m.poly),
          g = le(v, [-w[0], -w[1]], m.poly);
        g > T && (w = [-w[0], -w[1]]);
        let x = Math.min(T, g),
          M = Math.max(0, x - 0.8);
        f = [v[0] - w[0] * M, v[1] - w[1] * M];
      }
      let E = new r.Vector3(f[0] - n / 2, 1.6, f[1] - a / 2),
        y = new r.Vector3(w[0], 0, w[1]);
      ((p = E),
        (h = E.clone().add(y.multiplyScalar(1)).setY(1.45)),
        m && this.selectRoom(m));
    } else {
      let m = r.MathUtils.clamp(
          0.8 + (1 - this.camera.aspect) * 0.45,
          0.8,
          1.02,
        ),
        v = this._fitDistance(n, a) * m,
        w = r.MathUtils.degToRad(-32),
        u = r.MathUtils.degToRad(52);
      ((p = new r.Vector3(
        Math.sin(u) * Math.sin(w) * v,
        Math.cos(u) * v,
        Math.sin(u) * Math.cos(w) * v,
      )),
        (h = c.clone()));
    }
    let l = this.controls;
    (e === "walk"
      ? ((l.minDistance = 0.3),
        (l.maxDistance = 2.5),
        (l.enablePan = !1),
        (l.autoRotate = !1),
        (l.maxPolarAngle = Math.PI * 0.9),
        (l.minPolarAngle = Math.PI * 0.1),
        this.ceiling && (this.ceiling.visible = !0),
        this.scaleGroup && (this.scaleGroup.visible = !1),
        this.renderer.domElement.classList.add("walk"))
      : ((l.minDistance = 3),
        (l.maxDistance = 90),
        (l.enablePan = !0),
        (l.maxPolarAngle = Math.PI * 0.49),
        (l.minPolarAngle = 0),
        (l.autoRotate = this.options.autoRotate && e !== "top"),
        this.ceiling && (this.ceiling.visible = !1),
        this.scaleGroup && (this.scaleGroup.visible = this.options.scale),
        this.renderer.domElement.classList.remove("walk"),
        i === "walk" && this.selectRoom(null)),
      this.odimGroup && (this.odimGroup.visible = e === "top"),
      this._applyRoomStyles(),
      this._tweenWalls(this._targetWallScale(), o ? 1400 : 700),
      this._tweenFov(e === "walk" ? R.walkFov : R.fov, t ? 900 : 0),
      o && this.wallsGroup && (this.wallsGroup.scale.y = 0.001),
      this._flyTo(p, h, t ? (o ? 1500 : 950) : 0, o),
      this.emit("mode", e));
  }
  _flyTo(e, s, t, o = !1) {
    let n = this.camera,
      a = this.controls,
      i = n.position.clone(),
      c = a.target.clone();
    if ((o && i.set(e.x * 0.2, e.length() * 1.6, e.z * 0.2 + 0.001), t <= 0)) {
      (n.position.copy(e), a.target.copy(s), a.update());
      return;
    }
    ((a.enabled = !1),
      this.tweens.add(
        t,
        (p) => {
          (n.position.lerpVectors(i, e, p), a.target.lerpVectors(c, s, p));
        },
        {
          ease: o ? be : ce,
          onDone: () => {
            ((a.enabled = !0), a.update());
          },
        },
      ));
  }
  focusRoom(e, { walk: s = !1 } = {}) {
    if (!e) return;
    if (s) {
      this.setMode("walk", { room: e });
      return;
    }
    if (
      (this.mode === "walk" && this.setMode("iso", { animate: !1 }),
      this.selectRoom(e),
      !e.anchor)
    )
      return;
    let [t, o] = this.unit.size,
      n = new r.Vector3(e.anchor[0] - t / 2, 0.4, e.anchor[1] - o / 2),
      a = Math.max(e.w, e.l) + 4,
      i = Math.max(
        9,
        (a / Math.sin(r.MathUtils.degToRad(this.camera.fov) / 2)) * 0.75,
      ),
      c = this.camera.position.clone().sub(this.controls.target);
    ((c.y = Math.max(c.y, 1)), c.normalize());
    let p = n.clone().add(c.multiplyScalar(i));
    ((p.y = Math.max(p.y, i * 0.6)), this._flyTo(p, n, 900));
  }
  screenshot(e = "unit.png") {
    this.renderer.render(this.scene, this.camera);
    let s = this.renderer.domElement.toDataURL("image/png"),
      t = document.createElement("a");
    ((t.href = s), (t.download = e), t.click());
  }
  _frame() {
    let e = performance.now();
    if (
      (this.tweens.update(e),
      this.controls.update(),
      this.studio?.update(),
      this._pointerDirty && !this.tweens.busy)
    ) {
      this._pointerDirty = !1;
      let s = this._pickRoom();
      this._setHover(s ? s.userData.room : null);
    }
    (this.renderer.render(this.scene, this.camera),
      this._updateLabels(),
      this.mode === "walk" && this.emit("frame"));
  }
};
var b = (d, e = document) => e.querySelector(d),
  G = (d, e = document) => [...e.querySelectorAll(d)],
  C = (d, e, s) => {
    let t = document.createElement(d);
    return (e && (t.className = e), s != null && (t.innerHTML = s), t);
  },
  H = (d, e = 0) =>
    Number(d).toLocaleString("en-US", {
      maximumFractionDigits: e,
      minimumFractionDigits: 0,
    }),
  W = (d) => `${H(d, 1)} م²`,
  B = (d) =>
    `<bdi dir="ltr">${
      d.dims
        ? d.dims
            .split("x")
            .map((e) => Number(e).toFixed(2))
            .join(" × ")
        : `${d.w.toFixed(2)} × ${d.l.toFixed(2)}`
    }</bdi>`,
  Ee = (d) => !d.dims || d.dims.split("x").length === 2,
  D = (d) => (Ee(d) ? `≈ ${W(d.w * d.l)}` : "—"),
  A = {
    A: "المبنى الأول",
    B: "المبنى الثاني",
    C: "المبنى الثالث",
    D: "المبنى الرابع",
    E: "المبنى الخامس",
  },
  he = {
    بلازا:
      "إطلالة على قلب الحركة والحياة داخل المشروع",
    جاردن:
      "مساحات خضراء مفتوحة ومشهد أكثر هدوءًا",
    طريق: "إطلالة مرتبطة بالمشهد الخارجي والطريق",
    عمومي:
      "واجهة مفتوحة على الشارع الرئيسي",
    جانبي:
      "هدوء وخصوصية على الشارع الجانبي",
  },
  de = R.categories,
  S = {
    bed: '<svg viewBox="0 0 24 24"><path d="M3 7v11M21 18v-6a3 3 0 0 0-3-3H9v6M3 12h18M3 15h18" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="6.5" cy="9.5" r="1.8" fill="currentColor"/></svg>',
    bath: '<svg viewBox="0 0 24 24"><path d="M4 12h16v2a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-2zM6 12V6a2 2 0 0 1 4 0" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
    view: '<svg viewBox="0 0 24 24"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z" stroke="currentColor" stroke-width="1.8" fill="none"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>',
    wa: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.6 1.1 2.8c.1.2 1.9 2.9 4.6 4 1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.6-.3z"/></svg>',
    phone:
      '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .6 3.6 1 1 0 0 1-.25 1z"/></svg>',
    walk: '<svg viewBox="0 0 24 24"><circle cx="13" cy="4" r="2" fill="currentColor"/><path d="M10 22l2-7 3 3v4M8 13l2.5-4.5 2.5-1 3.5 3-1 1-2.5-2M7 22l3-7" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    share:
      '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="2.5" stroke="currentColor" stroke-width="1.8" fill="none"/><circle cx="6" cy="12" r="2.5" stroke="currentColor" stroke-width="1.8" fill="none"/><circle cx="18" cy="19" r="2.5" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M8.2 10.8l7.6-4.6M8.2 13.2l7.6 4.6" stroke="currentColor" stroke-width="1.8"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
    stop: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>',
    grid: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="14" y="3" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="3" y="14" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="14" y="14" width="7" height="7" rx="1.5" fill="currentColor"/></svg>',
    check:
      '<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
function ee(d) {
  let e = d.rooms,
    s = (a) => e.filter((i) => i.type === a),
    t = {},
    o = 0;
  for (let a of e) {
    let i = de[a.type];
    if (!i) continue;
    let c = a.w * a.l;
    (((t[i.key] = t[i.key] || { ...i, a: 0 }).a += c), (o += c));
  }
  let n = [...s("master"), ...s("bedroom")];
  return {
    rec: s("reception")[0],
    living: s("living")[0],
    master: s("master")[0],
    kitchen: s("kitchen")[0],
    dressing: s("dressing"),
    beds: n,
    baths: s("bath"),
    bigBed: n.slice().sort((a, i) => i.w * i.l - a.w * a.l)[0],
    masterBath: e.find(
      (a) =>
        a.name === "حمام ماستر",
    ),
    sums: t,
    total: o,
    order: R.categoryOrder.filter((a) => t[a]),
    nonRect: e
      .filter((a) => a.dims && a.dims.split("x").length !== 2)
      .map((a) => a.name),
  };
}
var te = (d, e = 12) =>
    `<div class="bar" style="height:${e}px">${d.order.map((s) => `<span style="flex:${d.sums[s].a};background:${d.sums[s].color}" title="${d.sums[s].label} ${W(d.sums[s].a)}"></span>`).join("")}</div>`,
  X = class {
    constructor(e, s) {
      ((this.units = e),
        (this.viewer = s),
        (this.byCode = Object.fromEntries(e.map((t) => [t.code, t]))),
        (this.current = null),
        (this.building = "A"),
        (this.filters = { beds: 0, view: "" }),
        (this.compare = new Set()),
        (this.ov = { building: "", beds: 0, view: "", sort: "code" }),
        (this.header = b("#buildings")),
        (this.chips = b("#units")),
        (this.panel = b("#panel")),
        (this.toast = b("#toast")),
        (this.hoverCard = b("#hover-card")),
        this._buildHeader(),
        this._bindToolbar(),
        this._bindViewer(),
        this._bindSheet(),
        this._bindOverview(),
        this._bindMinimap(),
        window.addEventListener("hashchange", () => this._fromHash()));
    }
    _buildHeader() {
      this.header.innerHTML = "";
      for (let e of ["A", "B", "C", "D", "E"]) {
        let s = this.units.filter((o) => o.building === e).length,
          t = C(
            "button",
            "tab",
            `<span class="tab-code">${e}</span><span class="tab-name">${A[e]}</span><span class="tab-n">${H(s)} نماذج</span>`,
          );
        ((t.dataset.b = e),
          (t.title = A[e]),
          t.addEventListener("click", () => this.setBuilding(e, !0)),
          this.header.appendChild(t));
      }
      (b("#f-beds").addEventListener("change", (e) => {
        ((this.filters.beds = +e.target.value), this._renderChips());
      }),
        b("#f-view").addEventListener("change", (e) => {
          ((this.filters.view = e.target.value), this._renderChips());
        }),
        b("#btn-all").addEventListener("click", () => this.openOverview()),
        this.setBuilding(this.building));
    }
    setBuilding(e, s = !1) {
      if (
        ((this.building = e),
        [...this.header.children].forEach((t) =>
          t.classList.toggle("active", t.dataset.b === e),
        ),
        this._renderChips(),
        s)
      ) {
        let t =
          this._filtered().find((o) => o.building === e) ||
          this.units.find((o) => o.building === e);
        t && this.select(t.code);
      }
    }
    _filtered() {
      return this.units.filter(
        (e) =>
          (!this.filters.beds || e.bedrooms === this.filters.beds) &&
          (!this.filters.view || e.view.includes(this.filters.view)),
      );
    }
    _renderChips() {
      this.chips.innerHTML = "";
      let e = this._filtered().filter((s) => s.building === this.building);
      e.length ||
        this.chips.appendChild(
          C(
            "div",
            "empty",
            "لا توجد وحدات بهذه المواصفات في هذا المبنى — جرّب مبنى آخر أو غيّر الفلتر",
          ),
        );
      for (let s of e) {
        let t = C(
          "button",
          "chip",
          `<b>${s.code}</b><span>${H(s.area)} م²</span><small>${s.view}</small>`,
        );
        ((t.dataset.code = s.code),
          t.classList.toggle(
            "active",
            this.current && this.current.code === s.code,
          ),
          t.addEventListener("click", () => this.select(s.code)),
          this.chips.appendChild(t));
      }
    }
    async select(e, { pushHash: s = !0 } = {}) {
      let t = this.byCode[e];
      if (!t || (this.current && this.current.code === e)) return;
      ((this.current = t),
        t.building !== this.building && this.setBuilding(t.building),
        [...this.chips.children].forEach((n) =>
          n.classList.toggle("active", n.dataset.code === e),
        ));
      let o = this.chips.querySelector(".chip.active");
      (o &&
        o.scrollIntoView({
          inline: "center",
          block: "nearest",
          behavior: "smooth",
        }),
        s && history.replaceState(null, "", `#${e}`),
        (document.title = `${t.code} · ${H(t.area)} م² · ${R.projectName}`),
        document.body.classList.add("loading"),
        this._renderPanel(t),
        (this.panel.scrollTop = 0));
      try {
        await this.viewer.loadUnit(t);
      } catch (n) {
        (window.dispatchEvent(new Event("lotus:unit-error")),
          this.showToast(
            "تعذّر تحميل المخطط",
          ));
      }
      (document.body.classList.remove("loading"),
        this._syncModeButtons("iso"),
        this._setSheet(!1));
    }
    step(e) {
      let s = this.units,
        t = s.findIndex((o) => o === this.current);
      this.select(s[(t + e + s.length) % s.length].code);
    }
    _fromHash() {
      let e = (location.hash || "").replace("#", "").toUpperCase();
      return (
        this.byCode[e] && this.select(e, { pushHash: !1 }),
        !!this.byCode[e]
      );
    }
    start() {
      return this.select(
        this.byCode[(location.hash || "").replace("#", "").toUpperCase()]
          ?.code || "A1",
        { pushHash: !1 },
      );
    }
    _renderPanel(e) {
      let s = this.panel;
      s.innerHTML = "";
      let t = ee(e),
        o = e.rooms,
        n = C("div", "u-head");
      ((n.innerHTML = `
      <button class="nav prev" title="الوحدة السابقة (→)">${S.prev}</button>
      <div class="u-title">
        <div class="u-code">${e.code}</div>
        <div class="u-sub">${A[e.building]} · ${R.projectName}</div>
      </div>
      <div class="u-area"><b>${H(e.area)}</b><span>م²</span></div>
      <button class="nav next" title="الوحدة التالية (←)">${S.next}</button>`),
        n.querySelector(".prev").addEventListener("click", () => this.step(-1)),
        n.querySelector(".next").addEventListener("click", () => this.step(1)),
        s.appendChild(n));
      let a = C("div", "pills");
      ((a.innerHTML = `
      <span class="pill">${S.bed}<b>${H(t.beds.length)}</b> غرف نوم</span>
      <span class="pill">${S.bath}<b>${H(t.baths.length)}</b> ${t.baths.length === 1 ? "حمام" : "حمامات"}</span>
      <span class="pill view">${S.view} إطلالة ${e.view}</span>`),
        s.appendChild(a));
      let i = [];
      if (t.rec) {
        let g = t.rec.w * t.rec.l,
          x =
            g >= 30
              ? "ريسبشن واسع جدًا — مثالي للعزومات والتجمعات"
              : g >= 22
                ? "ريسبشن مريح بمساحة مدروسة"
                : "ريسبشن عملي يستغل كل متر";
        i.push(
          `<b>ريسبشن ${B(t.rec)} م</b> — ${x}`,
        );
      }
      let c = `<b>${H(t.beds.length)} غرف نوم</b>`;
      (t.master
        ? (c += ` منها ماستر (${B(t.master)} م)${t.masterBath ? " بحمام خاص" : ""}${t.dressing.length ? " ودريسنج" : ""}`)
        : t.bigBed &&
          (c += ` — أكبرها ${B(t.bigBed)} م`),
        i.push(c),
        t.living &&
          i.push(
            `<b>غرفة معيشة منفصلة</b> ${B(t.living)} م — خصوصية أكثر للعائلة`,
          ),
        t.kitchen &&
          i.push(`<b>مطبخ</b> ${B(t.kitchen)} م`));
      let p = Object.keys(he).find((g) => e.view.includes(g));
      i.push(
        `<b>إطلالة ${e.view}</b>${p ? " — " + he[p] : ""}`,
      );
      let h = C(
        "section",
        "card why",
        `<h3>ليه الوحدة دي؟</h3><ul>${i.map((g) => `<li>${g}</li>`).join("")}</ul>`,
      );
      s.appendChild(h);
      let l = C("section", "card rooms");
      ((l.innerHTML = `<div class="card-head"><h3>الغرف والمقاسات <small>اضغط على أي غرفة لتظهر في النموذج</small></h3>
      <button class="mini-btn" id="btn-tour-panel" title="عرض تلقائي يمر على كل الغرف">${S.play} عرض تلقائي</button></div>`),
        l
          .querySelector("#btn-tour-panel")
          .addEventListener("click", () => this.toggleTour()));
      let m = C("div", "room-list");
      for (let g of o) {
        let x = C("button", "room-row");
        ((x.innerHTML = `<span class="rr-dot" style="background:${de[g.type].color}"></span>
        <span class="rr-name">${g.name}</span>
        <span class="rr-dims">${B(g)}</span>
        <span class="rr-area" title="≈ طول × عرض حسب الكتالوج">${D(g)}</span>
        ${g.poly ? `<span class="rr-walk" title="جولة داخل الغرفة">${S.walk}</span>` : '<span class="rr-walk none" title="المقاس حسب الكتالوج — الغرفة غير محددة على المخطط تلقائيًا"></span>'}`),
          x.addEventListener("click", (M) => {
            if (
              (this.viewer.stopTour(!1),
              M.target.closest(".rr-walk:not(.none)"))
            ) {
              (this.viewer.focusRoom(g, { walk: !0 }), this._setSheet(!1));
              return;
            }
            (this.viewer.focusRoom(g), this._setSheet(!1));
          }),
          x.addEventListener("mouseenter", () => this.viewer._setHover(g)),
          x.addEventListener("mouseleave", () => this.viewer._setHover(null)),
          (x.dataset.name = g.name),
          g.poly || x.classList.add("nopoly"),
          m.appendChild(x));
      }
      (l.appendChild(m),
        l.appendChild(
          C(
            "p",
            "note tiny",
            "الأبعاد (طول × عرض بالمتر) منقولة حرفيًا من كتالوج المشروع · المساحة بالمتر المربع تقريبية = حاصل ضرب البعدين · لو التسميات متزاحمة على الشاشة بيظهر منها الأكبر — اضغط على أي غرفة لإظهار اسمها ومقاسها",
          ),
        ),
        s.appendChild(l));
      let v = C("section", "card dist");
      ((v.innerHTML = `<div class="card-head"><h3>توزيع المساحات <small>تقديري ≈ مجموع (طول × عرض) للغرف كما وردت في الكتالوج (≈ ${W(t.total)})${t.nonRect.length ? ` · ${t.nonRect.join("، ")} مكتوبة بثلاثة أبعاد فتُحسب بالبعدين الأولين` : ""}</small></h3>
        <label class="switch" title="تلوين الغرف في النموذج حسب النوع"><input type="checkbox" id="sw-color" ${this.viewer.options.colorRooms ? "checked" : ""}><i></i><span>على النموذج</span></label></div>
      ${te(t, 14)}
      <div class="legend">${t.order.map((g) => `<button class="lg" data-cat="${g}"><i style="background:${t.sums[g].color}"></i>${t.sums[g].label} <b>${W(t.sums[g].a)}</b> <em>${Math.round((t.sums[g].a / t.total) * 100)}٪</em></button>`).join("")}</div>`),
        v
          .querySelector("#sw-color")
          .addEventListener("change", (g) =>
            this._setOption("colorRooms", g.target.checked),
          ));
      for (let g of G(".lg", v))
        (g.addEventListener("mouseenter", () =>
          this.viewer.highlightCategory(g.dataset.cat),
        ),
          g.addEventListener("mouseleave", () =>
            this.viewer.highlightCategory(null),
          ),
          g.addEventListener("click", () => {
            (this._setOption("colorRooms", !0),
              this.viewer.highlightCategory(null),
              this._setSheet(!1));
          }));
      s.appendChild(v);
      let w = this.units
          .filter(
            (g) =>
              g.code !== e.code &&
              g.bedrooms === e.bedrooms &&
              Math.abs(g.area - e.area) <= 25,
          )
          .sort((g, x) => Math.abs(g.area - e.area) - Math.abs(x.area - e.area))
          .slice(0, 4),
        u = C("section", "card similar");
      ((u.innerHTML = `<div class="card-head"><h3>وحدات مشابهة قد تعجبك</h3><button class="mini-btn" id="btn-all-2">${S.grid} كل الوحدات</button></div>`),
        u
          .querySelector("#btn-all-2")
          .addEventListener("click", () => this.openOverview()));
      let f = C("div", "sim-wrap");
      for (let g of w) {
        let x = C(
          "button",
          "chip small",
          `<b>${g.code}</b><span>${H(g.area)} م²</span><small>${g.view}</small>`,
        );
        (x.addEventListener("click", () => this.select(g.code)),
          f.appendChild(x));
      }
      (w.length ||
        f.appendChild(
          C(
            "div",
            "empty",
            "لا توجد وحدات مماثلة في نفس الفئة — شوف كل الوحدات",
          ),
        ),
        u.appendChild(f),
        s.appendChild(u));
      let E = C("section", "cta"),
        y = `https://wa.me/${R.phone}?text=${encodeURIComponent(R.whatsappText(e))}`,
        T = `https://wa.me/${R.phone}?text=${encodeURIComponent(R.whatsappPriceText(e))}`;
      ((E.innerHTML = `
      <a class="btn primary" href="${y}" target="_blank" rel="noopener">${S.wa} احجز معاينة · واتساب</a>
      <div class="cta-row">
        <a class="btn ghost" href="tel:+${R.phone}">${S.phone} ${R.phoneDisplay}</a>
        <button class="btn ghost" id="btn-share" title="نسخ رابط الوحدة">${S.share} مشاركة</button>
      </div>
      <a class="price-link" href="${T}" target="_blank" rel="noopener">اسأل عن السعر وأنظمة السداد ←</a>
      <p class="note">المقاسات حسب كتالوج المشروع · النموذج ثلاثي الأبعاد للتوضيح وليس بديلًا عن الرسومات الهندسية</p>`),
        E.querySelector("#btn-share").addEventListener("click", () =>
          this.share(e),
        ),
        s.appendChild(E),
        (b("#sheet-summary").innerHTML =
          `<b>${e.code}</b> · ${H(e.area)} م² · ${H(t.beds.length)} غرف · إطلالة ${e.view}`));
    }
    highlightRow(e) {
      G(".room-row", this.panel).forEach((s) =>
        s.classList.toggle("active", !!e && s.dataset.name === e.name),
      );
    }
    async share(e) {
      let s = `${location.origin}${location.pathname}#${e.code}`,
        t = `وحدة ${e.code} – ${H(e.area)} م² – إطلالة ${e.view} | ${R.projectName}`;
      try {
        if (navigator.share) {
          await navigator.share({ title: t, text: t, url: s });
          return;
        }
        (await navigator.clipboard.writeText(s),
          this.showToast(
            "تم نسخ رابط الوحدة ✓",
          ));
      } catch (o) {
        o && o.name !== "AbortError" && this.showToast(s);
      }
    }
    _setOption(e, s) {
      (this.viewer.setOption(e, s),
        G(`[data-opt="${e}"]`).forEach((o) => o.classList.toggle("on", s)));
      let t = b("#sw-color");
      e === "colorRooms" && t && (t.checked = s);
    }
    _bindToolbar() {
      let e = this.viewer;
      (G(".modes [data-mode]").forEach((s) =>
        s.addEventListener("click", () => {
          let t = s.dataset.mode;
          (e.stopTour(!1),
            t === "walk" &&
              !e.selected &&
              this.showToast(
                "بدأنا من الريسبشن — استخدم أسهم \xABالغرفة التالية» للتنقل بين الغرف",
              ),
            e.setMode(t, { room: e.selected }),
            this._syncModeButtons(t));
        }),
      ),
        G("[data-opt]").forEach((s) => {
          let t = s.dataset.opt;
          (s.classList.toggle("on", !!e.options[t]),
            s.addEventListener("click", () =>
              this._setOption(t, !e.options[t]),
            ));
        }),
        b("#btn-tour").addEventListener("click", () => this.toggleTour()),
        b("#btn-shot").addEventListener("click", () => {
          (e.screenshot(
            `unit-${this.current ? this.current.code : "unit"}.png`,
          ),
            this.showToast(
              "تم حفظ الصورة",
            ));
        }),
        b("#btn-full").addEventListener("click", () => {
          document.fullscreenElement
            ? document.exitFullscreen()
            : document.documentElement.requestFullscreen &&
              document.documentElement.requestFullscreen();
        }),
        b("#btn-help").addEventListener("click", () =>
          b("#help").classList.toggle("open"),
        ),
        b("#help").addEventListener("click", (s) => {
          (s.target.id === "help" || s.target.closest(".close")) &&
            b("#help").classList.remove("open");
        }),
        b("#wb-prev").addEventListener("click", () => e.walkStep(-1)),
        b("#wb-next").addEventListener("click", () => e.walkStep(1)),
        b("#wb-exit").addEventListener("click", () => {
          e.setMode("iso");
        }),
        document.addEventListener("keydown", (s) => {
          if (s.target.matches("input,select,textarea")) return;
          if (s.key === "Escape") {
            if (b("#overview").classList.contains("open")) {
              this.closeOverview();
              return;
            }
            if (b("#compare").classList.contains("open")) {
              b("#compare").classList.remove("open");
              return;
            }
            (e.stopTour(!1),
              e.selectRoom(null),
              e.mode === "walk" && e.setMode("iso"));
          }
          let t = G(".overlay.open").length > 0;
          ((s.key === "ArrowLeft" || s.key === "ArrowRight") &&
            !t &&
            (e.mode === "walk"
              ? e.walkStep(s.key === "ArrowLeft" ? 1 : -1)
              : this.step(s.key === "ArrowLeft" ? 1 : -1)),
            s.key === " " &&
              !t &&
              !s.target.closest("button,a") &&
              (s.preventDefault(), this.toggleTour()));
        }));
    }
    _syncModeButtons(e) {
      G(".modes [data-mode]").forEach((s) =>
        s.classList.toggle("on", s.dataset.mode === e),
      );
    }
    toggleTour() {
      let e = this.viewer;
      e.touring ? e.stopTour(!0) : (this._setSheet(!1), e.startTour());
    }
    _bindViewer() {
      let e = this.viewer;
      e.on("select", (t, { fromClick: o }) => {
        this.highlightRow(t);
        let n = b("#room-card");
        if (!t) {
          n.classList.remove("open");
          return;
        }
        n.innerHTML = `<div class="rc-name">${t.name}</div>
        <div class="rc-dims">${B(t)} م <b>${D(t)}</b></div>
        <div class="rc-actions"><button class="btn small" data-walk>${S.walk} جولة داخل الغرفة</button><button class="btn small ghost" data-close>إغلاق</button></div>`;
        let a = n.querySelector("[data-walk]");
        if (
          (t.poly
            ? a.addEventListener("click", () => {
                (e.stopTour(!1), e.focusRoom(t, { walk: !0 }));
              })
            : a.remove(),
          n.querySelector("[data-close]").addEventListener("click", () => {
            (e.stopTour(!1), e.selectRoom(null));
          }),
          n.classList.add("open"),
          o && window.innerWidth > 900)
        ) {
          let i = this.panel.querySelector(`.room-row[data-name="${t.name}"]`);
          i && i.scrollIntoView({ block: "nearest", behavior: "smooth" });
        }
        this._updateWalkBar();
      });
      let s = e.renderer.domElement;
      (s.addEventListener("pointerenter", () => {
        this._overCanvas = !0;
      }),
        s.addEventListener("pointerleave", () => {
          ((this._overCanvas = !1), this.hoverCard.classList.remove("open"));
        }),
        s.addEventListener("pointermove", (t) => {
          let o = this.hoverCard;
          ((o.style.left = `${t.clientX}px`), (o.style.top = `${t.clientY}px`));
        }),
        e.on("hover", (t) => {
          let o = this.hoverCard;
          if (
            (this.highlightRow(e.selected || t),
            !t || t === e.selected || !this._overCanvas || e.mode === "walk")
          ) {
            o.classList.remove("open");
            return;
          }
          ((o.innerHTML = t.extra
            ? `<b>${t.name}</b>`
            : `<b>${t.name}</b><span>${B(t)} م · ${D(t)}</span>`),
            o.classList.add("open"));
        }),
        e.on("mode", (t) => {
          ((document.body.dataset.mode = t),
            this._syncModeButtons(t),
            this._updateWalkBar(),
            t === "walk" && this._setSheet(!1));
        }),
        e.on("tour", (t) => {
          (document.body.classList.toggle("touring", t),
            G("#btn-tour, #btn-tour-panel").forEach((o) => {
              (o.classList.toggle("on", t),
                (o.innerHTML = t
                  ? `${S.stop} إيقاف`
                  : `${S.play} عرض تلقائي`));
            }));
        }),
        e.on("frame", () => this._drawMinimap()));
    }
    _updateWalkBar() {
      let e = this.viewer,
        s = b("#walkbar");
      if (e.mode !== "walk") {
        s.classList.remove("open");
        return;
      }
      let t = e.selected;
      ((b("#wb-room").innerHTML = t
        ? `<b>${t.name}</b><span>${B(t)} م · ${D(t)}</span>`
        : "<b>جولة داخلية</b>"),
        s.classList.add("open"));
    }
    _bindMinimap() {
      ((this.mm = b("#minimap")),
        (this.mmCanvas = b("canvas", this.mm)),
        (this.mmImg = null),
        this.viewer.on("unit", (e) => {
          if (e.texture) {
            let s = new Image();
            ((s.src = e.texture),
              (s.onload = () => {
                this.mmImg = s;
              }));
          } else this.mmImg = q(e, 420);
          this.mmUnit = e;
        }));
    }
    _drawMinimap() {
      let e = this.viewer,
        s = e.getPose();
      if (!s || !this.mmImg || !this.mmUnit) return;
      let t = this.mmCanvas,
        o = 150,
        n = Math.min(o / s.W, o / s.H),
        a = Math.round(s.W * n),
        i = Math.round(s.H * n);
      (t.width !== a || t.height !== i) && ((t.width = a), (t.height = i));
      let c = t.getContext("2d");
      (c.clearRect(0, 0, a, i),
        (c.fillStyle = "#fff"),
        c.fillRect(0, 0, a, i),
        c.drawImage(this.mmImg, 0, 0, a, i));
      let p = e.selected;
      p &&
        p.poly &&
        (c.beginPath(),
        p.poly.forEach(([f, E], y) =>
          y ? c.lineTo(f * n, E * n) : c.moveTo(f * n, E * n),
        ),
        c.closePath(),
        (c.fillStyle = "rgba(136,149,73,.35)"),
        c.fill());
      let h = s.x * n,
        l = s.y * n,
        m = s.heading,
        v = Math.PI / 3,
        w = 22,
        u = c.createRadialGradient(h, l, 2, h, l, w);
      (u.addColorStop(0, "rgba(136,149,73,.8)"),
        u.addColorStop(1, "rgba(136,149,73,0)"),
        c.beginPath(),
        c.moveTo(h, l),
        c.arc(h, l, w, m - v / 2, m + v / 2),
        c.closePath(),
        (c.fillStyle = u),
        c.fill(),
        c.beginPath(),
        c.arc(h, l, 4, 0, Math.PI * 2),
        (c.fillStyle = "#3f4a22"),
        c.fill(),
        (c.lineWidth = 2),
        (c.strokeStyle = "#fff"),
        c.stroke());
    }
    _bindOverview() {
      let e = b("#overview");
      (e.addEventListener("click", (t) => {
        (t.target === e || t.target.closest(".close")) && this.closeOverview();
      }),
        b("#ov-sort").addEventListener("change", (t) => {
          ((this.ov.sort = t.target.value), this._renderOverview());
        }),
        G("#ov-filters [data-f]").forEach((t) =>
          t.addEventListener("click", () => {
            let [o, n] = [t.dataset.f, t.dataset.v];
            ((this.ov[o] = o === "beds" ? +n : n),
              G(`#ov-filters [data-f="${o}"]`).forEach((a) =>
                a.classList.toggle("on", a === t),
              ),
              this._renderOverview());
          }),
        ),
        b("#cmp-open").addEventListener("click", () => this.openCompare()),
        b("#cmp-clear").addEventListener("click", () => {
          (this.compare.clear(), this._renderOverview());
        }));
      let s = b("#compare");
      s.addEventListener("click", (t) => {
        (t.target === s || t.target.closest(".close")) &&
          s.classList.remove("open");
      });
    }
    openOverview() {
      (b("#overview").classList.add("open"), this._renderOverview());
    }
    closeOverview() {
      b("#overview").classList.remove("open");
    }
    _renderOverview() {
      let e = b("#ov-grid");
      e.innerHTML = "";
      let s = this.units.filter(
          (o) =>
            (!this.ov.building || o.building === this.ov.building) &&
            (!this.ov.beds || o.bedrooms === this.ov.beds) &&
            (!this.ov.view || o.view.includes(this.ov.view)),
        ),
        t = {
          code: (o, n) => o.code.localeCompare(n.code),
          areaAsc: (o, n) => o.area - n.area,
          areaDesc: (o, n) => n.area - o.area,
        };
      ((s = s.slice().sort(t[this.ov.sort] || t.code)),
        (b("#ov-count").textContent =
          `${H(s.length)} وحدة`));
      for (let o of s) {
        let n = ee(o),
          a = C(
            "article",
            "ucard" +
              (this.current && this.current.code === o.code ? " current" : "") +
              (this.compare.has(o.code) ? " cmp" : ""),
          );
        ((a.innerHTML = `
        <div class="thumb">${o.texture ? `<img src="${o.texture}" alt="مخطط ${o.code}" loading="lazy">` : ae(o)}</div>
        <div class="uc-body">
          <div class="uc-top"><b class="uc-code">${o.code}</b><span class="uc-area">${H(o.area)} م²</span></div>
          <div class="uc-meta">${S.bed} ${H(n.beds.length)} · ${S.bath} ${H(n.baths.length)} · ${S.view} ${o.view}</div>
          <div class="uc-sub">${A[o.building]}${n.rec ? ` · ريسبشن ${B(n.rec)}` : ""}</div>
          ${te(n, 6)}
        </div>
        <label class="cmp-check" title="أضف للمقارنة"><input type="checkbox" ${this.compare.has(o.code) ? "checked" : ""}><i>${S.check}</i><span>قارن</span></label>`),
          a.addEventListener("click", (i) => {
            i.target.closest(".cmp-check") ||
              (this.select(o.code), this.closeOverview());
          }),
          a.querySelector("input").addEventListener("change", (i) => {
            if (i.target.checked) {
              if (this.compare.size >= 3) {
                ((i.target.checked = !1),
                  this.showToast(
                    "المقارنة لحد 3 وحدات في المرة",
                  ));
                return;
              }
              this.compare.add(o.code);
            } else this.compare.delete(o.code);
            (a.classList.toggle("cmp", this.compare.has(o.code)),
              this._updateCompareBar());
          }),
          e.appendChild(a));
      }
      (s.length ||
        e.appendChild(
          C(
            "div",
            "empty big",
            "لا توجد وحدات بهذه المواصفات — غيّر الفلاتر",
          ),
        ),
        this._updateCompareBar());
    }
    _updateCompareBar() {
      let e = b("#cmp-bar"),
        s = this.compare.size;
      (e.classList.toggle("open", s > 0),
        (b("#cmp-list").innerHTML = [...this.compare]
          .map(
            (t) =>
              `<span class="chip small"><b>${t}</b><span>${H(this.byCode[t].area)} م²</span></span>`,
          )
          .join("")),
        (b("#cmp-open").disabled = s < 2),
        (b("#cmp-open").textContent =
          s < 2
            ? "اختر وحدة تانية للمقارنة"
            : `قارن ${H(s)} وحدات`));
    }
    openCompare() {
      let e = [...this.compare];
      if (e.length < 2) return;
      let s = e.map((h) => this.byCode[h]),
        t = s.map(ee),
        o = (h) =>
          s.map((l, m) => `<td>${h(l, t[m]) ?? "—"}</td>`).join(""),
        n = (h) => (h ? `${B(h)}<small>${D(h)}</small>` : "—"),
        a = (h) => {
          let l = Math.max(...h.map((m) => m ?? -1 / 0));
          return h.map((m) =>
            m === l && h.filter((v) => v === l).length < h.length
              ? ' class="best"'
              : "",
          );
        },
        i = (h, l, m) => {
          let v = s.map((u, f) => l(u, t[f])),
            w = m ? a(m.map((u, f) => u(s[f], t[f]))) : v.map(() => "");
          return `<tr><th>${h}</th>${v.map((u, f) => `<td${w[f]}>${u ?? "—"}</td>`).join("")}</tr>`;
        },
        c = (h) => (h ? h.w * h.l : null),
        p = `
      <table class="cmp-table">
        <thead><tr><th></th>${s.map((h) => `<th><b>${h.code}</b><span>${A[h.building]}</span><button class="btn small" data-open="${h.code}">افتح الوحدة</button></th>`).join("")}</tr></thead>
        <tbody>
          ${i(
            "المساحة",
            (h) => `<b>${H(h.area)} م²</b>`,
            s.map(() => (h) => h.area),
          )}
          ${i("الإطلالة", (h) => h.view)}
          ${i(
            "غرف النوم",
            (h, l) => H(l.beds.length),
            s.map(() => (h, l) => l.beds.length),
          )}
          ${i(
            "الحمامات",
            (h, l) => H(l.baths.length),
            s.map(() => (h, l) => l.baths.length),
          )}
          ${i(
            "ريسبشن",
            (h, l) => n(l.rec),
            s.map(() => (h, l) => c(l.rec)),
          )}
          ${i(
            "غرفة معيشة",
            (h, l) => n(l.living),
            s.map(() => (h, l) => c(l.living)),
          )}
          ${i(
            "غرفة ماستر",
            (h, l) => n(l.master),
            s.map(() => (h, l) => c(l.master)),
          )}
          ${i(
            "أكبر غرفة نوم",
            (h, l) => n(l.bigBed),
            s.map(() => (h, l) => c(l.bigBed)),
          )}
          ${i(
            "مطبخ",
            (h, l) => n(l.kitchen),
            s.map(() => (h, l) => c(l.kitchen)),
          )}
          ${i("دريسنج", (h, l) => (l.dressing.length ? l.dressing.map(n).join("<br>") : "—"))}
          ${i("حمام ماستر", (h, l) => (l.masterBath ? "✓" : "—"))}
          ${i(
            "≈ مجموع مساحات الغرف (طول×عرض)",
            (h, l) => `≈ ${W(l.total)}`,
            s.map(() => (h, l) => l.total),
          )}
          ${i("توزيع المساحات", (h, l) => te(l, 10) + `<div class="legend tiny">${l.order.map((m) => `<span><i style="background:${l.sums[m].color}"></i>${Math.round((l.sums[m].a / l.total) * 100)}٪</span>`).join("")}</div>`)}
        </tbody>
      </table>
      <p class="note">الأفضل في كل صف مظلل باللون الأخضر · الأبعاد حرفيًا من كتالوج المشروع والمساحات بالمتر المربع تقريبية (طول × عرض)</p>`;
      ((b("#cmp-body").innerHTML = p),
        G("[data-open]", b("#cmp-body")).forEach((h) =>
          h.addEventListener("click", () => {
            (this.select(h.dataset.open),
              b("#compare").classList.remove("open"),
              this.closeOverview());
          }),
        ),
        b("#compare").classList.add("open"));
    }
    _bindSheet() {}
    _setSheet(e) {
      (document.body.classList.toggle("sheet-open", e),
        setTimeout(() => this.viewer.resize(), 350));
    }
    showToast(e, s = 3200) {
      let t = this.toast;
      ((t.textContent = e),
        t.classList.add("show"),
        clearTimeout(this._toastT),
        (this._toastT = setTimeout(() => t.classList.remove("show"), s)));
    }
  };
var pe = document.getElementById("stage"),
  ye = document.getElementById("labels"),
  se;
try {
  se = new Y(pe, ye);
} catch (d) {
  throw (
    console.error(d),
    pe.insertAdjacentHTML(
      "beforeend",
      '<div class="nogl"><b>المتصفح لا يدعم WebGL</b><p>جرّب فتح الصفحة من Chrome أو Edge أو Safari حديث، أو فعّل تسريع الرسوميات في إعدادات المتصفح.</p></div>',
    ),
    d
  );
}
var oe = new X(U, se);
window.lotus = { viewer: se, ui: oe, UNITS: U };
await oe.start();
let hintSeen = false;
try {
  hintSeen = localStorage.getItem("lotus-hint");
} catch {}
hintSeen ||
  setTimeout(() => {
    (oe.showToast(
      "اسحب للتدوير · اضغط على أي غرفة لمعرفة مقاسها · أو جرّب \xABعرض تلقائي» ▶",
      5500,
    ),
      (() => {
        try {
          localStorage.setItem("lotus-hint", "1");
        } catch {}
      })());
  }, 1800);
