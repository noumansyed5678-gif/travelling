"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/** Small repeatable random generator, so the desert looks the same on every visit. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Layered sandstone bands. */
function sandstone(rand: () => number) {
  const texture = canvasTexture(256, 256, (c) => {
    c.fillStyle = "#c9703f";
    c.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; ) {
      const h = 3 + rand() * 12;
      c.fillStyle = ["#a9532c", "#d98a55", "#8e3f22", "#c4683a"][Math.floor(rand() * 4)];
      c.globalAlpha = 0.25 + rand() * 0.35;
      c.fillRect(0, y, 256, h);
      y += h + rand() * 6;
    }
    c.globalAlpha = 0.18;
    for (let i = 0; i < 1400; i++) {
      c.fillStyle = rand() > 0.5 ? "#5e2614" : "#f0b27c";
      c.fillRect(rand() * 256, rand() * 256, 1 + rand() * 4, 1);
    }
  });
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(0.35, 0.35);
  return texture;
}

/** Elephant Rock: a domed body with a trunk reaching down to form the arch. */
function elephantRock() {
  const s = new THREE.Shape();
  s.moveTo(-1.95, -0.6);
  s.bezierCurveTo(-1.85, 0.1, -2.45, 0.7, -2.3, 1.5); // outer trunk
  s.bezierCurveTo(-2.2, 2.2, -1.75, 2.6, -1.15, 2.6); // forehead
  s.bezierCurveTo(-0.7, 2.6, -0.6, 2.4, -0.2, 2.55); // neck
  s.bezierCurveTo(0.5, 3.0, 1.5, 2.85, 1.95, 2.1); // back
  s.bezierCurveTo(2.35, 1.4, 2.15, 0.5, 2.55, -0.6);
  s.lineTo(-0.35, -0.6);
  s.bezierCurveTo(-0.15, 0.2, -0.45, 0.95, -0.85, 1.15); // arch
  s.bezierCurveTo(-1.4, 1.3, -1.5, 0.5, -1.4, -0.6);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.7,
    curveSegments: 28,
    bevelEnabled: true,
    bevelThickness: 0.5,
    bevelSize: 0.32,
    bevelOffset: -0.32,
    bevelSegments: 8,
  });
  // Weather the edges: ledges that follow the rock layers, plus some lumps.
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const onFace = z > 1.199 || z < -0.499; // moving the flat faces would crease them
    const ledge = Math.sin(y * 9 + Math.sin(x * 2) * 0.8) * 0.035;
    const lump = Math.sin(x * 3.1 + y * 2.3 + z * 2.7) * 0.06;
    p.setXYZ(i, x + (ledge + lump) * Math.sign(x), y + lump * 0.5, onFace ? z : z + ledge + lump);
  }
  g.computeVertexNormals();
  return g;
}

function dunes() {
  const g = new THREE.PlaneGeometry(70, 44, 140, 88);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const swell = Math.sin(x * 0.55 + z * 0.35) * 0.22 + Math.sin(x * 0.23 - z * 0.6) * 0.28;
    const ripple = Math.sin(z * 3.2 + Math.sin(x * 0.7) * 1.6) * 0.025;
    p.setY(i, swell + ripple);
  }
  g.computeVertexNormals();
  return g;
}

export default function DesertScene() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "low-power" });
    } catch {
      return; // No WebGL: the flat drawing underneath stays visible.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    el.appendChild(renderer.domElement);

    const rand = seeded(42);
    const trash: { dispose(): void }[] = [renderer];
    const keep = <T extends { dispose(): void }>(x: T) => {
      trash.push(x);
      return x;
    };

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog("#d98a55", 12, 40);
    scene.background = keep(
      canvasTexture(4, 256, (c) => {
        const sky = c.createLinearGradient(0, 0, 0, 256);
        sky.addColorStop(0, "#0b3a42");
        sky.addColorStop(0.42, "#14535a");
        sky.addColorStop(0.6, "#7d6a55");
        sky.addColorStop(0.72, "#e0935a");
        c.fillStyle = sky;
        c.fillRect(0, 0, 4, 256);
      }),
    );

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);

    // Light: warm low sun from the right, cool sky fill.
    scene.add(new THREE.HemisphereLight("#8fc0c4", "#a9532c", 1.3));
    const sunlight = new THREE.DirectionalLight("#ffc583", 3.4);
    sunlight.position.set(7, 5, 5);
    sunlight.castShadow = true;
    sunlight.shadow.mapSize.set(1024, 1024);
    sunlight.shadow.normalBias = 0.04;
    Object.assign(sunlight.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
    scene.add(sunlight);
    keep(sunlight);

    // Sun and its glow.
    const sunGeo = keep(new THREE.CircleGeometry(1.9, 48));
    const sunMat = keep(new THREE.MeshBasicMaterial({ color: "#f2b45a", fog: false }));
    const sun = new THREE.Mesh(sunGeo, sunMat);
    sun.position.set(4.4, 8.1, -20);
    const glowMat = keep(
      new THREE.SpriteMaterial({
        map: keep(
          canvasTexture(128, 128, (c) => {
            const g = c.createRadialGradient(64, 64, 10, 64, 64, 64);
            g.addColorStop(0, "rgba(242,180,90,.6)");
            g.addColorStop(1, "rgba(242,180,90,0)");
            c.fillStyle = g;
            c.fillRect(0, 0, 128, 128);
          }),
        ),
        depthWrite: false,
        fog: false,
      }),
    );
    const glow = new THREE.Sprite(glowMat);
    glow.scale.setScalar(10);
    glow.position.set(4.4, 8.1, -21);
    scene.add(glow, sun);

    // Stars.
    const starAt = new Float32Array(90 * 3);
    for (let i = 0; i < 90; i++) {
      starAt[i * 3] = (rand() - 0.5) * 40;
      starAt[i * 3 + 1] = 8 + rand() * 14;
      starAt[i * 3 + 2] = -30;
    }
    const starGeo = keep(new THREE.BufferGeometry());
    starGeo.setAttribute("position", new THREE.BufferAttribute(starAt, 3));
    const starMat = keep(
      new THREE.PointsMaterial({ color: "#fbf3e6", size: 1.5, sizeAttenuation: false, transparent: true, fog: false }),
    );
    scene.add(new THREE.Points(starGeo, starMat));

    // Ground, rock and distant cliffs.
    const sandMat = keep(new THREE.MeshStandardMaterial({ color: "#d07c49", roughness: 1 }));
    const ground = new THREE.Mesh(keep(dunes()), sandMat);
    ground.position.z = -10;
    ground.receiveShadow = true;
    scene.add(ground);

    const stone = keep(sandstone(rand));
    const rockMat = keep(
      new THREE.MeshStandardMaterial({ map: stone, bumpMap: stone, bumpScale: 3, roughness: 0.95 }),
    );
    const rock = new THREE.Mesh(keep(elephantRock()), rockMat);
    rock.scale.setScalar(0.72);
    rock.position.set(1.75, 0.1, -0.4);
    rock.rotation.y = -0.18;
    rock.castShadow = rock.receiveShadow = true;
    scene.add(rock);

    const cliffMat = keep(new THREE.MeshStandardMaterial({ color: "#8e3f22", roughness: 1, flatShading: true }));
    for (let i = 0; i < 11; i++) {
      const r = 1.6 + rand() * 1.8;
      const h = 1.6 + rand() * 2.2;
      const geo = keep(new THREE.CylinderGeometry(r * 0.72, r, h, 9, 4));
      const p = geo.attributes.position;
      for (let v = 0; v < p.count; v++) {
        // Same nudge for vertices that share a spot, so no seams open up.
        const n = Math.sin(p.getX(v) * 5.1 + p.getY(v) * 3.7 + p.getZ(v) * 4.3 + i) * 0.16;
        p.setX(v, p.getX(v) * (1 + n));
        p.setZ(v, p.getZ(v) * (1 + n));
      }
      geo.computeVertexNormals();
      const cliff = new THREE.Mesh(geo, cliffMat);
      cliff.position.set(-13 + i * 2.6 + rand(), h / 2 - 0.5, -17 - rand() * 6);
      scene.add(cliff);
    }

    // Gentle camera drift that also follows the pointer.
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const aim = { x: 0, y: 0 };
    const eased = { x: 0, y: 0 };
    const draw = (ms: number) => {
      const t = still.matches ? 0 : ms / 1000;
      eased.x += (aim.x - eased.x) * 0.05;
      eased.y += (aim.y - eased.y) * 0.05;
      camera.position.set(Math.sin(t * 0.22) * 0.7 + eased.x * 0.9, 1.35 - eased.y * 0.25, 11);
      // On wide screens, look further left so the rock sits clear of the title.
      camera.lookAt(camera.aspect > 1.3 ? -1.3 : 0.15, 2.65, 0);
      starMat.opacity = 0.75 + Math.sin(t * 1.4) * 0.2;
      renderer.render(scene, camera);
    };

    const onMove = (e: PointerEvent) => {
      if (still.matches) return;
      const box = el.getBoundingClientRect();
      if (!box.width) return;
      aim.x = THREE.MathUtils.clamp(((e.clientX - box.left) / box.width) * 2 - 1, -1, 1);
      aim.y = THREE.MathUtils.clamp(((e.clientY - box.top) / box.height) * 2 - 1, -1, 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // Only animate while the Home screen is showing.
    let visible = false;
    const sync = () => {
      renderer.setAnimationLoop(visible && !still.matches ? draw : null);
      if (visible) draw(performance.now());
    };
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const sized = new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      draw(performance.now());
      el.classList.add("ready");
    });
    seen.observe(el);
    sized.observe(el);
    still.addEventListener("change", sync);

    return () => {
      renderer.setAnimationLoop(null);
      seen.disconnect();
      sized.disconnect();
      still.removeEventListener("change", sync);
      window.removeEventListener("pointermove", onMove);
      trash.reverse().forEach((x) => x.dispose());
      renderer.domElement.remove();
      el.classList.remove("ready");
    };
  }, []);

  return <div className="scene" ref={host} aria-hidden="true" />;
}
