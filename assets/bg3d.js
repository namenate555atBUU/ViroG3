// ฉากหลัง 3 มิติ: ไวรัสสีพาสเทลลอยช้า ๆ หลังแผ่นกระจก (Three.js)
// ถ้าเครื่องไม่รองรับ WebGL หรือโหลดไม่สำเร็จ หน้าเว็บยังใช้งานได้ตามปกติด้วยพื้นหลังไล่สี
import * as THREE from './three.module.min.js';

const cv = document.getElementById('bg3d');
const lite = document.documentElement.classList.contains('no3d');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function start() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch (e) { document.documentElement.classList.add('no3d'); return; }
  const small = () => Math.min(innerWidth, innerHeight) < 700;
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  camera.position.set(0, 0, 16);

  // แสงและฉากสะท้อนอย่างง่าย ให้ผิวไวรัสเงานุ่มเหมือนแก้วพลาสติก
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9c8e6, 0.5));
  const key = new THREE.DirectionalLight(0xffffff, 1.35); key.position.set(-5, 8, 9); scene.add(key);
  const rim = new THREE.DirectionalLight(0xaecbff, 0.7); rim.position.set(7, -4, -3); scene.add(rim);
  try {
    const env = new THREE.Scene();
    const dome = new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, vertexColors: true }));
    const pos = dome.geometry.attributes.position, col = [];
    for (let i = 0; i < pos.count; i++) { const t = (pos.getY(i) / 20 + 1) / 2; const c = new THREE.Color(0xdbe6f6).lerp(new THREE.Color(0xffffff), t); col.push(c.r, c.g, c.b); }
    dome.geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); env.add(dome);
    [[-9, 7, 6, 8, 5], [10, 2, -4, 5, 9]].forEach(a => { const m = new THREE.Mesh(new THREE.PlaneGeometry(a[3], a[4]), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })); m.position.set(a[0], a[1], a[2]); m.lookAt(0, 0, 0); env.add(m); });
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, 0.03).texture; pm.dispose();
  } catch (e) { /* ใช้แสงอย่างเดียว */ }

  const UP = new THREE.Vector3(0, 1, 0);
  const tmpQ = new THREE.Quaternion(), tmpM = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1);
  function fib(n) { const a = []; const g = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), t = g * i; a.push(new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r)); } return a; }
  const mat = (c, o) => new THREE.MeshPhysicalMaterial(Object.assign({ color: c, roughness: 0.32, metalness: 0, clearcoat: 0.9, clearcoatRoughness: 0.25, envMapIntensity: 0.5 }, o || {}));
  function spikes(group, dirs, r0, len, rad, knob, m1, m2) {
    const cyl = new THREE.InstancedMesh(new THREE.CylinderGeometry(rad * 0.55, rad, len, 8), m1, dirs.length);
    const kn = knob ? new THREE.InstancedMesh(new THREE.SphereGeometry(knob, 14, 10), m2, dirs.length) : null;
    dirs.forEach((d, i) => {
      tmpQ.setFromUnitVectors(UP, d);
      tmpM.compose(d.clone().multiplyScalar(r0 + len / 2), tmpQ, one); cyl.setMatrixAt(i, tmpM);
      if (kn) { tmpM.compose(d.clone().multiplyScalar(r0 + len), tmpQ, one); kn.setMatrixAt(i, tmpM); }
    });
    group.add(cyl); if (kn) group.add(kn);
  }
  const tint = (hex, k) => new THREE.Color(hex).lerp(new THREE.Color(0xffffff), k);
  const KINDS = {
    corona(c) {
      const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), mat(c)));
      spikes(g, fib(46), 0.92, 0.42, 0.07, 0.13, mat(tint(c, 0.15)), mat(tint(c, 0.32))); return g;
    },
    icosa(c) {
      const g = new THREE.Group(); const geo = new THREE.IcosahedronGeometry(1, 1);
      g.add(new THREE.Mesh(geo, mat(c, { flatShading: true, roughness: 0.4 })));
      const base = new THREE.IcosahedronGeometry(1, 0).attributes.position, seen = [], dirs = [];
      for (let i = 0; i < base.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(base, i).normalize(); if (!seen.some(s => s.distanceTo(v) < 0.01)) { seen.push(v); dirs.push(v); } }
      spikes(g, dirs, 0.95, 0.3, 0.06, 0.16, mat(tint(c, 0.3)), mat(tint(c, 0.5))); return g;
    },
    flu(c) {
      const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(1, 36, 26), mat(c)));
      const d = fib(60); spikes(g, d.filter((_, i) => i % 3 === 0), 0.95, 0.5, 0.06, 0.1, mat(tint(c, 0.3)), mat(tint(c, 0.55)));
      spikes(g, d.filter((_, i) => i % 3 !== 0), 0.95, 0.3, 0.085, 0, mat(tint(c, 0.4)), null); return g;
    },
    phage(c) {
      const g = new THREE.Group(), m = mat(c, { flatShading: true, roughness: 0.4 }), m2 = mat(tint(c, 0.35));
      const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.85, 0), m); head.scale.set(1, 1.3, 1); head.position.y = 1.1; g.add(head);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.18, 12), m2); collar.position.y = 0.02; g.add(collar);
      for (let i = 0; i < 7; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.13, 12), m2); r.position.y = -0.2 - i * 0.17; g.add(r); }
      const bp = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 6), m); bp.position.y = -1.5; g.add(bp);
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 6), m2);
        leg.position.set(Math.cos(a) * 0.62, -2.0, Math.sin(a) * 0.62); leg.rotation.set(Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55); g.add(leg); }
      g.position.y = 0; const wrap = new THREE.Group(); g.position.y = 0.2; wrap.add(g); return wrap;
    }
  };
  const PAL = { teal: 0x2fbfb2, coral: 0xff7459, lav: 0x8f7dff, sky: 0x4a9eff, butter: 0xffb938, mint: 0x4ccf8a, pink: 0xff7fbd };
  // [kind, สี, x (ส่วนของความกว้างจอ), y, z, ขนาด, ลำดับความสำคัญบนจอเล็ก]
  const LAYOUT = [
    ['corona', 'coral', -0.84, 0.80, -1, 1.7, 1], ['phage', 'sky', 0.88, -0.74, 0.5, 1.05, 1], ['icosa', 'lav', 0.58, 0.82, -3, 1.05, 1],
    ['flu', 'teal', -0.70, -0.72, 0.5, 1.25, 1], ['corona', 'butter', 0.02, -0.98, -2, 0.85, 0], ['icosa', 'mint', -0.18, 0.95, -5, 0.8, 0], ['flu', 'pink', 0.98, 0.20, -4, 0.8, 0]
  ];
  const items = [];
  LAYOUT.forEach((L, i) => {
    const obj = KINDS[L[0]](PAL[L[1]]); obj.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    scene.add(obj); items.push({ obj, L, ph: i * 1.7, sp: 0.05 + Math.random() * 0.06, ax: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize() });
  });

  let W = 0, H = 0, mobile = false, px = 0, py = 0, tx = 0, ty = 0, sy = 0;
  function layout() {
    mobile = small();
    W = innerWidth; H = innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.25 : 1.6));
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    const hh = Math.tan(camera.fov * Math.PI / 360) * camera.position.z, hw = hh * camera.aspect;
    items.forEach(it => {
      const L = it.L, on = !mobile || L[6] === 1; it.obj.visible = on;
      it.bx = L[2] * hw * (mobile ? 1.05 : 1); it.by = L[3] * hh; it.bz = L[4]; it.obj.scale.setScalar(L[5] * (mobile ? 0.62 : 1));
    });
    draw(0);
  }
  function draw(t) {
    camera.position.x += (px * 0.7 - camera.position.x) * 0.04; camera.position.y += (-py * 0.5 - sy - camera.position.y) * 0.04;
    camera.lookAt(0, camera.position.y * 0.3, 0);
    items.forEach(it => {
      it.obj.position.set(it.bx + Math.sin(t * 0.18 + it.ph) * 0.35, it.by + Math.cos(t * 0.15 + it.ph) * 0.3, it.bz);
      if (t) it.obj.rotateOnAxis(it.ax, it.sp * 0.016);
    });
    renderer.render(scene, camera);
  }
  addEventListener('pointermove', e => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; }, { passive: true });
  addEventListener('scroll', () => { sy = Math.min(scrollY, 1200) * 0.0012; if (reduce) draw(0); }, { passive: true });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 120); });
  layout();
  cv.classList.add('ready');
  if (reduce) return;
  let last = 0, run = true;
  document.addEventListener('visibilitychange', () => { run = !document.hidden; if (run) requestAnimationFrame(loop); });
  function loop(ms) {
    if (!run) return; requestAnimationFrame(loop);
    const dt = ms - last, gap = mobile ? 33 : 20; if (dt < gap) return; last = ms; draw(ms / 1000);
  }
  requestAnimationFrame(loop);
}
if (cv && !lite) { try { start(); } catch (e) { document.documentElement.classList.add('no3d'); } }
