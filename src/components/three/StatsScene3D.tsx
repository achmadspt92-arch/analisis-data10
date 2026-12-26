import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildHistogramBins } from '../../utils/stats';

interface StatsScene3DProps {
  values: number[];
  domainMin: number;
  domainMax: number;
  binWidth?: number;
  heightClassName?: string;
  autoRotate?: boolean;
  caption?: string;
}

const BAR_COLORS = [
  0x4338ca, // Indigo
  0x1d4ed8, // Biru
  0x0f766e, // Toska
  0xfacc15, // Kuning
  0xea580c, // Oranye
  0x7e22ce, // Ungu
];

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, size, size);

    // Subtle radial sheen
    const grad = ctx.createRadialGradient(size / 2, size / 2, 20, size / 2, size / 2, size / 1.6);
    grad.addColorStop(0, '#1E293B');
    grad.addColorStop(1, '#0F172A');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 2;
    const step = size / 8;
    for (let i = 0; i <= 8; i++) {
      const p = i * step;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createRoundedBarGeometry(w: number, h: number, d: number, r = 0.08): THREE.ExtrudeGeometry {
  const hw = w / 2;
  const hd = d / 2;
  const cr = Math.min(r, hw * 0.4, hd * 0.4);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + cr, -hd);
  shape.lineTo(hw - cr, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + cr);
  shape.lineTo(hw, hd - cr);
  shape.quadraticCurveTo(hw, hd, hw - cr, hd);
  shape.lineTo(-hw + cr, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - cr);
  shape.lineTo(-hw, -hd + cr);
  shape.quadraticCurveTo(-hw, -hd, -hw + cr, -hd);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.08, h),
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  // Rotate so extrusion depth rises along +Y starting flush at y = 0
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function disposeGroup(group: THREE.Group) {
  group.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      if (Array.isArray(child.material)) {
        child.material.forEach((m) => m.dispose());
      } else {
        child.material.dispose();
      }
    }
  });
  group.clear();
}

export function StatsScene3D({
  values,
  domainMin,
  domainMax,
  binWidth = 10,
  heightClassName = 'h-[360px] sm:h-[420px]',
  autoRotate = true,
  caption = 'Geser untuk memutar grafik 3D · Cubit / gulir untuk zoom',
}: StatsScene3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const dataGroupRef = useRef<THREE.Group | null>(null);
  const targetHeightsRef = useRef<{ mesh: THREE.Object3D; targetY: number }[]>([]);
  const requestRenderRef = useRef<(() => void) | null>(null);

  // Initialize Three.js scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 400;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1224);
    scene.fog = new THREE.Fog(0x0b1224, 16, 36);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(7.4, 5.8, 8.8);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Procedural Studio Environment Map
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // Warm/Cool 3-point Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.3);
    keyLight.position.set(7, 12, 8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -8;
      keyLight.shadow.camera.right = 8;
      keyLight.shadow.camera.top = 8;
      keyLight.shadow.camera.bottom = -8;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.1);
    rimLight.position.set(-8, 6, -7);
    scene.add(rimLight);

    // Composite 3D Studio Podium Base
    const stageGroup = new THREE.Group();
    const lowerBaseGeo = new THREE.CylinderGeometry(5.6, 6.0, 0.35, 48);
    const lowerBaseMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.72,
      metalness: 0.15,
    });
    const lowerBase = new THREE.Mesh(lowerBaseGeo, lowerBaseMat);
    lowerBase.position.y = -0.46;
    lowerBase.receiveShadow = true;
    stageGroup.add(lowerBase);

    const trimRingGeo = new THREE.TorusGeometry(5.52, 0.06, 16, 64);
    const trimRingMat = new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      roughness: 0.22,
      metalness: 0.85,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.35,
    });
    const trimRing = new THREE.Mesh(trimRingGeo, trimRingMat);
    trimRing.rotation.x = Math.PI / 2;
    trimRing.position.y = -0.28;
    stageGroup.add(trimRing);

    const gridTex = createGridTexture(renderer.capabilities.getMaxAnisotropy());
    const deckGeo = new THREE.BoxGeometry(8.6, 0.24, 4.6);
    const deckSideMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.45,
      metalness: 0.5,
    });
    const deckTopMat = new THREE.MeshStandardMaterial({
      map: gridTex,
      roughness: 0.55,
      metalness: 0.2,
    });
    const deck = new THREE.Mesh(deckGeo, [
      deckSideMat,
      deckSideMat,
      deckTopMat,
      deckSideMat,
      deckSideMat,
      deckSideMat,
    ]);
    deck.position.y = -0.14;
    deck.receiveShadow = true;
    stageGroup.add(deck);

    // Metallic Axes (X & Y) with cone arrowheads
    const axisMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.25,
      metalness: 0.9,
    });
    const xRod = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 8.2, 16), axisMat);
    xRod.rotation.z = Math.PI / 2;
    xRod.position.set(0, 0.04, 1.9);
    stageGroup.add(xRod);

    const xTip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 16), axisMat);
    xTip.rotation.z = -Math.PI / 2;
    xTip.position.set(4.15, 0.04, 1.9);
    stageGroup.add(xTip);

    const yRod = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 4.5, 16), axisMat);
    yRod.position.set(-4.0, 2.25, -1.75);
    stageGroup.add(yRod);

    const yTip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 16), axisMat);
    yTip.position.set(-4.0, 4.55, -1.75);
    stageGroup.add(yTip);

    // Subtle glowing backdrop plane ring behind bars
    const ringGeo = new THREE.TorusGeometry(6.2, 0.03, 12, 80);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.45,
      roughness: 0.3,
      metalness: 0.8,
    });
    const outerRing = new THREE.Mesh(ringGeo, ringMat);
    outerRing.rotation.x = Math.PI / 2;
    outerRing.position.y = -0.62;
    stageGroup.add(outerRing);

    scene.add(stageGroup);

    // Data group dynamically rebuilt whenever data changes
    const dataGroup = new THREE.Group();
    scene.add(dataGroup);
    dataGroupRef.current = dataGroup;

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.65, 0);
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 6.2;
    controls.maxDistance = 18;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;
    controls.autoRotate = !isSoftwareGl && autoRotate;
    controls.autoRotateSpeed = 0.9;
    controls.update();

    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const clock = new THREE.Clock();

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();

      // Gentle alive bobbing for floating spheres (named with userData.floatIndex)
      dataGroup.children.forEach((child) => {
        if (typeof child.userData.floatBaseY === 'number') {
          child.position.y =
            child.userData.floatBaseY + Math.sin(elapsed * 2.0 + child.userData.floatIndex) * 0.1;
        }
      });

      // Smoothly damp bar scale
      targetHeightsRef.current.forEach((item) => {
        item.mesh.scale.y = THREE.MathUtils.damp(item.mesh.scale.y, item.targetY, 6, delta);
      });

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        // One static clean draw on software GL + on-demand updates only
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const requestRender = () => {
      if (disposed) return;
      if (isSoftwareGl) {
        renderer.render(scene, camera);
        afterDraw(() => {});
      }
    };
    requestRenderRef.current = requestRender;

    controls.addEventListener('change', () => {
      if (isSoftwareGl) {
        renderer.render(scene, camera);
      }
    });

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (isSoftwareGl) renderer.render(scene, camera);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Start render
    if (isSoftwareGl) {
      renderer.render(scene, camera);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      disposeGroup(dataGroup);
      disposeGroup(stageGroup);
      gridTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [autoRotate]);

  // Rebuild 3D bars, floating spheres, and golden trend tube whenever data props change
  useEffect(() => {
    const dataGroup = dataGroupRef.current;
    if (!dataGroup) return;

    disposeGroup(dataGroup);
    targetHeightsRef.current = [];

    const actualMin = values.length > 0 ? Math.min(domainMin, ...values) : domainMin;
    const actualMax = values.length > 0 ? Math.max(domainMax, ...values) : domainMax;
    const bins = buildHistogramBins(values, binWidth, actualMin, actualMax);
    const maxCount = Math.max(1, ...bins.map((b) => b.count));

    const totalWidth = 6.8;
    const slotW = bins.length > 0 ? totalWidth / bins.length : 1;
    const barW = Math.min(0.95, slotW * 0.72);
    const trendPoints: THREE.Vector3[] = [];

    bins.forEach((bin, idx) => {
      const color = BAR_COLORS[idx % BAR_COLORS.length];
      const normH = Math.max(0.18, (bin.count / maxCount) * 3.4);
      const x = -totalWidth / 2 + slotW * (idx + 0.5);

      const barGroup = new THREE.Group();
      barGroup.position.set(x, 0, -0.3);

      // Base metallic collar seated flush on deck
      const collar = new THREE.Mesh(
        new THREE.BoxGeometry(barW + 0.12, 0.08, 1.38),
        new THREE.MeshStandardMaterial({
          color: 0x94a3b8,
          roughness: 0.25,
          metalness: 0.85,
        })
      );
      collar.position.y = 0.04;
      barGroup.add(collar);

      // Beveled main 3D bar column
      const colGeo = createRoundedBarGeometry(barW, normH, 1.24, 0.12);
      const colMat = new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.22,
        metalness: 0.18,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
      });
      const colMesh = new THREE.Mesh(colGeo, colMat);
      colMesh.position.y = 0.06;
      colMesh.castShadow = true;
      colMesh.receiveShadow = true;
      // Animate upward on GPU; stay full height immediately on software GL
      colMesh.scale.y = 1;
      barGroup.add(colMesh);

      // Floating glowing data sphere right above each bar
      const sphereY = normH + 0.75;
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 24, 24),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: color,
          emissiveIntensity: 0.55,
          roughness: 0.15,
          metalness: 0.35,
        })
      );
      sphere.position.set(x, sphereY, 0.95);
      sphere.userData = { floatBaseY: sphereY, floatIndex: idx * 0.7 };
      dataGroup.add(sphere);

      // Vertical connector stem
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, sphereY, 10),
        new THREE.MeshStandardMaterial({
          color: 0x94a3b8,
          roughness: 0.35,
          metalness: 0.6,
          transparent: true,
          opacity: 0.5,
        })
      );
      stem.position.set(x, sphereY / 2, 0.95);
      dataGroup.add(stem);

      trendPoints.push(new THREE.Vector3(x, normH + 0.75, 0.95));
      dataGroup.add(barGroup);
    });

    // Smooth golden 3D trend tube connecting the floating data spheres
    if (trendPoints.length >= 2) {
      const curve = new THREE.CatmullRomCurve3(trendPoints);
      const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.055, 12, false);
      const tubeMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xca8a04,
        emissiveIntensity: 0.5,
        roughness: 0.2,
        metalness: 0.85,
      });
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      dataGroup.add(tube);
    }

    requestRenderRef.current?.();
  }, [values, domainMin, domainMax, binWidth]);

  return (
    <div className="relative rounded-2xl overflow-hidden border-2 border-[#1E3A8A] bg-[#0B1224] card-3d-strong">
      <div ref={mountRef} className={`w-full ${heightClassName} cursor-grab active:cursor-grabbing`} />
      <div className="px-4 py-2.5 bg-[#0F172A] border-t border-slate-800 flex items-center justify-between gap-2 text-xs text-slate-300">
        <span>{caption}</span>
        <span className="font-mono text-yellow-400 font-semibold whitespace-nowrap">
          3D Interaktif
        </span>
      </div>
    </div>
  );
}
