import * as THREE from "three";

const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(110,170,255,.95)");
  g.addColorStop(0.35, "rgba(47,123,255,.28)");
  g.addColorStop(1, "rgba(47,123,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/**
 * Full-page 3D scene. A "strut core" (lattice sphere + gimbal rings + orbiters)
 * that flies across the page as you scroll and tilts toward the mouse.
 */
export function initScene(canvas) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = innerWidth < 768;
  const home = document.body.dataset.scene === "home";

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    canvas.classList.add("no-webgl");
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070b14, 0.028);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
  camera.position.set(0, 0, 13);

  scene.add(new THREE.AmbientLight(0x6a8cff, 0.6));
  const key = new THREE.PointLight(0x4f9bff, 140, 50); key.position.set(5, 4, 7); scene.add(key);
  const rim = new THREE.PointLight(0x9cc0ff, 60, 50); rim.position.set(-7, -3, 4); scene.add(rim);

  const root = new THREE.Group();
  scene.add(root);

  // --- Lattice core -------------------------------------------------
  const icoGeo = new THREE.IcosahedronGeometry(2.1, 1);
  const lattice = new THREE.LineSegments(
    new THREE.EdgesGeometry(icoGeo),
    new THREE.LineBasicMaterial({ color: 0x5aa2ff, transparent: true, opacity: 0.9 })
  );
  root.add(lattice);

  const pos = icoGeo.attributes.position, seen = new Set(), nodes = [];
  for (let i = 0; i < pos.count; i++) {
    const v = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i));
    const k = `${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`;
    if (!seen.has(k)) { seen.add(k); nodes.push(v); }
  }
  const nodeMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 12, 12), new THREE.MeshBasicMaterial({ color: 0xcfe2ff }), nodes.length);
  const m4 = new THREE.Matrix4();
  nodes.forEach((v, i) => { m4.setPosition(v); nodeMesh.setMatrixAt(i, m4); });
  root.add(nodeMesh);

  const innerGeo = new THREE.IcosahedronGeometry(1.35, 0);
  const inner = new THREE.Mesh(innerGeo, new THREE.MeshPhysicalMaterial({
    color: 0x1b4fb8, metalness: 0.6, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.1,
    transparent: true, opacity: 0.8, emissive: 0x0b2a6e, emissiveIntensity: 0.9,
  }));
  inner.add(new THREE.LineSegments(new THREE.EdgesGeometry(innerGeo), new THREE.LineBasicMaterial({ color: 0xa8caff })));
  root.add(inner);

  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.8 }));
  glow.scale.set(11, 11, 1); glow.position.z = -1.2;
  root.add(glow);

  // --- Gimbal rings with orbiters ------------------------------------
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x6aa8ff, transparent: true, opacity: 0.55 });
  const orbiterMat = new THREE.MeshStandardMaterial({ color: 0xdbe8ff, emissive: 0x2f7bff, emissiveIntensity: 1.2, metalness: 0.5, roughness: 0.3 });
  const spinners = [3.0, 3.7, 4.4].map((r, i) => {
    const tilt = new THREE.Group();
    tilt.rotation.set(i * 1.05, i * 0.6, i * 0.2);
    tilt.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 180), ringMat));
    const spin = new THREE.Group();
    const orb = new THREE.Mesh(i === 1 ? new THREE.BoxGeometry(0.22, 0.22, 0.22) : new THREE.OctahedronGeometry(0.17), orbiterMat);
    orb.position.x = r;
    spin.add(orb); tilt.add(spin); root.add(tilt);
    return { spin, speed: (0.35 + i * 0.12) * (i % 2 ? -1 : 1) };
  });

  // --- Shards (instanced) + particles + floor grid ---------------------
  const shardCount = mobile ? 22 : 46;
  const shards = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.11), new THREE.MeshStandardMaterial({ color: 0x9cc0ff, emissive: 0x2f7bff, emissiveIntensity: 0.9, metalness: 0.4, roughness: 0.3 }), shardCount);
  const sd = Array.from({ length: shardCount }, () => ({
    p: new THREE.Vector3((Math.random() - 0.5) * 22, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 10 - 2),
    s: 0.4 + Math.random() * 0.9, ph: Math.random() * 6.28, sp: 0.2 + Math.random() * 0.6,
  }));
  scene.add(shards);
  const dummy = new THREE.Object3D();

  const pc = mobile ? 180 : 420, parr = new Float32Array(pc * 3);
  for (let i = 0; i < pc; i++) { parr[i * 3] = (Math.random() - 0.5) * 30; parr[i * 3 + 1] = (Math.random() - 0.5) * 18; parr[i * 3 + 2] = (Math.random() - 0.5) * 16 - 3; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(parr, 3));
  const points = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0x8fb5ff, size: 0.04, transparent: true, opacity: 0.7 }));
  scene.add(points);

  const grid = new THREE.GridHelper(70, 70, 0x2250c8, 0x13265a);
  grid.position.y = -5.8; grid.material.transparent = true; grid.material.opacity = 0.4;
  scene.add(grid);

  // --- Sizing / pointer ------------------------------------------------
  const resize = () => {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  resize(); addEventListener("resize", resize);

  const ptr = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  addEventListener("pointermove", (e) => { ptr.x = (e.clientX / innerWidth - 0.5) * 2; ptr.y = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });

  const st = { x: 0, y: 0, s: 1 };
  const clock = new THREE.Clock();
  let running = false, raf = 0;

  function frame() {
    const t = clock.getElapsedTime();
    cur.x = lerp(cur.x, ptr.x, 0.05); cur.y = lerp(cur.y, ptr.y, 0.05);

    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const sp = Math.min(1, scrollY / max);
    const phase = home ? Math.min(1, scrollY / (innerHeight * 0.9)) : 1;
    const wide = innerWidth > 900;
    const intro = reduce ? 1 : easeOut(Math.min(1, t / 1.8));

    const tx = wide ? lerp(3.5, 4.8 * Math.sin(sp * Math.PI * 4 + 0.6), phase) : lerp(0, 1.2 * Math.sin(sp * Math.PI * 4), phase);
    const ty = wide ? lerp(0, -0.5, phase) : lerp(-2.3, -1.2, phase);
    const ts = lerp(1, 0.6, phase) * (wide ? 1 : 0.68);
    st.x = lerp(st.x, tx, 0.06); st.y = lerp(st.y, ty, 0.06); st.s = lerp(st.s, ts, 0.06);

    root.position.set(st.x, st.y, 0);
    root.scale.setScalar(st.s * intro);
    root.rotation.y = t * 0.16 + sp * Math.PI * 5 + cur.x * 0.5 + (1 - intro) * 3;
    root.rotation.x = cur.y * 0.22 + Math.sin(sp * 6) * 0.3;
    inner.rotation.y = -t * 0.35; inner.rotation.x = t * 0.2;
    glow.material.opacity = 0.55 + Math.sin(t * 1.4) * 0.15;
    spinners.forEach((s) => { s.spin.rotation.z = t * s.speed; });

    for (let i = 0; i < shardCount; i++) {
      const d = sd[i];
      dummy.position.set(d.p.x, d.p.y + Math.sin(t * d.sp + d.ph) * 0.4, d.p.z);
      dummy.rotation.set(t * d.sp, t * d.sp * 0.7, 0);
      dummy.scale.setScalar(d.s);
      dummy.updateMatrix();
      shards.setMatrixAt(i, dummy.matrix);
    }
    shards.instanceMatrix.needsUpdate = true;
    points.rotation.y = t * 0.012 + sp * 0.6;

    key.position.set(cur.x * 7, 3 - cur.y * 5, 7);
    camera.position.x = cur.x * 0.5; camera.position.y = -cur.y * 0.35;
    camera.lookAt(0, 0, 0);
    canvas.style.opacity = home ? String(1 - 0.58 * phase) : "0.5";

    renderer.render(scene, camera);
    if (running) raf = requestAnimationFrame(frame);
  }

  if (reduce) { frame(); return; }
  const start = () => { if (!running) { running = true; clock.start(); raf = requestAnimationFrame(frame); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  start();
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
}
