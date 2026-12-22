import { useEffect, useRef } from "react";

const LIGHT = {
  wire: 0x2563eb, wireOp: 0.13,
  fill: 0x3b82f6, fillOp: 0.035,
  innerOp: 0.11,
  farOp: 0.08,
  cageOp: 0.06,
  ringOp: 0.1,
  coreOp: 0.05,
  point: 0x2563eb, pointOp: 0.32,
};
const DARK = {
  wire: 0xaab8cc, wireOp: 0.16,
  fill: 0x3b82f6, fillOp: 0.03,
  innerOp: 0.13,
  farOp: 0.09,
  cageOp: 0.06,
  ringOp: 0.11,
  coreOp: 0.07,
  point: 0xaab8cc, pointOp: 0.34,
};

function makeDotTexture(THREE) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,.75)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function init(THREE, gsap, canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
  camera.position.set(0, 0, 12);

  const rig = new THREE.Group();
  scene.add(rig);

  const main = new THREE.Group();
  const icoGeo = new THREE.IcosahedronGeometry(3, 1);
  const fillMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const wireMat = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
  main.add(new THREE.Mesh(icoGeo, fillMat));
  main.add(new THREE.LineSegments(new THREE.EdgesGeometry(icoGeo), wireMat));

  const innerGeo = new THREE.OctahedronGeometry(1.35, 0);
  const innerMat = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
  const inner = new THREE.LineSegments(new THREE.EdgesGeometry(innerGeo), innerMat);
  main.add(inner);

  const coreGeo = new THREE.SphereGeometry(0.85, 24, 18);
  const coreMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false });
  const core = new THREE.Mesh(coreGeo, coreMat);
  main.add(core);

  const ringGeo = new THREE.TorusGeometry(4.05, 0.013, 6, 140);
  const ringGeo2 = new THREE.TorusGeometry(3.65, 0.009, 6, 140);
  const ringMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false });
  const ring1 = new THREE.Mesh(ringGeo, ringMat);
  ring1.rotation.set(Math.PI / 2.55, 0.35, 0);
  const ring2 = new THREE.Mesh(ringGeo2, ringMat);
  ring2.rotation.set(-Math.PI / 3.1, 0.2, 0.7);
  main.add(ring1, ring2);

  const cageGeo = new THREE.IcosahedronGeometry(4.9, 1);
  const cageMat = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
  const cage = new THREE.LineSegments(new THREE.EdgesGeometry(cageGeo), cageMat);
  main.add(cage);

  main.position.set(4.9, 1.5, -1.2);
  rig.add(main);

  const farGeo = new THREE.DodecahedronGeometry(2.2, 0);
  const farMat = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
  const far = new THREE.LineSegments(new THREE.EdgesGeometry(farGeo), farMat);
  far.position.set(-5.4, -2.6, -4.5);
  rig.add(far);

  let dotTex;
  let pGeo;
  let pMat;
  let points;
  const buildPoints = (width) => {
    const count = width < 720 ? 100 : 240;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 26;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 2] = -10 + Math.random() * 12;
    }
    pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    pMat = new THREE.PointsMaterial({
      size: 0.13, map: dotTex, transparent: true, depthWrite: false, sizeAttenuation: true,
    });
    points = new THREE.Points(pGeo, pMat);
    scene.add(points);
  };
  dotTex = makeDotTexture(THREE);

  let width = window.innerWidth;
  let height = window.innerHeight;

  const applyTheme = () => {
    const light = (document.documentElement.dataset.theme || "light") === "light";
    const p = light ? LIGHT : DARK;
    wireMat.color.setHex(p.wire);
    wireMat.opacity = p.wireOp;
    fillMat.color.setHex(p.fill);
    fillMat.opacity = p.fillOp;
    innerMat.color.setHex(p.wire);
    innerMat.opacity = p.innerOp;
    farMat.color.setHex(p.wire);
    farMat.opacity = p.farOp;
    cageMat.color.setHex(p.wire);
    cageMat.opacity = p.cageOp;
    ringMat.color.setHex(p.wire);
    ringMat.opacity = p.ringOp;
    coreMat.color.setHex(p.wire);
    coreMat.opacity = p.coreOp;
    if (pMat) {
      pMat.color.setHex(p.point);
      pMat.opacity = p.pointOp;
    }
  };

  const layout = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const narrow = width < 900;
    main.position.set(narrow ? 3.1 : 4.9, narrow ? 2.3 : 1.5, narrow ? -2.4 : -1.2);
    main.scale.setScalar(narrow ? 0.78 : 1);
    far.position.set(narrow ? -2.6 : -5.4, narrow ? -3.2 : -2.6, -4.5);
    far.visible = width >= 720;
  };

  buildPoints(width);
  layout();
  applyTheme();

  const themeObs = new MutationObserver(applyTheme);
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  const camX = gsap.quickTo(camera.position, "x", { duration: 1.1, ease: "power3.out" });
  const camY = gsap.quickTo(camera.position, "y", { duration: 1.1, ease: "power3.out" });
  const rigY = gsap.quickTo(rig.rotation, "y", { duration: 1.2, ease: "power3.out" });
  const rigX = gsap.quickTo(rig.rotation, "x", { duration: 1.2, ease: "power3.out" });

  const onPointer = (e) => {
    const nx = (e.clientX / Math.max(width, 1)) * 2 - 1;
    const ny = (e.clientY / Math.max(height, 1)) * 2 - 1;
    camX(nx * 0.55);
    camY(-ny * 0.35);
    rigY(nx * 0.1);
    rigX(ny * 0.06);
  };
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("resize", layout);

  let running = true;
  let scrollDamp = 0;
  let last = performance.now();
  const tick = (time) => {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    main.rotation.y += dt * 0.14;
    main.rotation.x += dt * 0.045;
    inner.rotation.y -= dt * 0.3;
    inner.rotation.x += dt * 0.12;
    cage.rotation.y -= dt * 0.06;
    cage.rotation.z += dt * 0.02;
    ring1.rotation.z += dt * 0.16;
    ring2.rotation.z -= dt * 0.11;
    core.scale.setScalar(1 + Math.sin(time * 1.3) * 0.07);
    far.rotation.y -= dt * 0.08;
    far.rotation.x += dt * 0.03;
    if (points) points.rotation.y += dt * 0.012;

    const target = Math.min(window.scrollY || 0, 1800) * 0.0009;
    scrollDamp += (target - scrollDamp) * Math.min(1, dt * 4);
    rig.position.y = scrollDamp;

    renderer.render(scene, camera);
  };
  gsap.ticker.add(tick);

  const onVis = () => {
    if (document.hidden && running) {
      gsap.ticker.remove(tick);
      running = false;
    } else if (!document.hidden && !running) {
      last = performance.now();
      gsap.ticker.add(tick);
      running = true;
    }
  };
  document.addEventListener("visibilitychange", onVis);

  return () => {
    themeObs.disconnect();
    document.removeEventListener("visibilitychange", onVis);
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("resize", layout);
    gsap.ticker.remove(tick);
    const seenGeo = new Set();
    const seenMat = new Set();
    scene.traverse((o) => {
      if (o.geometry && !seenGeo.has(o.geometry)) {
        seenGeo.add(o.geometry);
        o.geometry.dispose();
      }
      if (o.material) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => {
          if (m && !seenMat.has(m)) {
            seenMat.add(m);
            m.dispose();
          }
        });
      }
    });
    if (dotTex) dotTex.dispose();
    renderer.dispose();
  };
}

export default function Scene3D() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let cleanup = () => {};
    Promise.all([import("three"), import("../lib/motion.js")])
      .then(([THREE, motion]) => {
        if (disposed) return;
        try {
          cleanup = init(THREE, motion.gsap, canvas);
        } catch {
          cleanup = () => {};
        }
      })
      .catch(() => {});

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <canvas ref={ref} className="scene3d" aria-hidden="true" />;
}
