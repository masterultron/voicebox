import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { AudioLines, Calendar, Camera, MapPin, Sparkles } from 'lucide-react';

export default function VoiceboxStage3D({
  step,
  businessName,
  energy = 0,
  learned = false,
  locationsCount = 2,
  stylesCount = 3,
  postsCount = 12,
}) {
  const mountRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const propsRef = useRef({ step, energy, learned });
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    propsRef.current = { step, energy, learned };
  }, [step, energy, learned]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglOk(false);
      return;
    }

    const width = container.clientWidth || 900;
    const height = container.clientHeight || 280;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 7.6);

    // Warm studio 3-point lighting
    const ambient = new THREE.AmbientLight(0xfff4e6, 0.95);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffb07c, 2.4);
    keyLight.position.set(5, 6, 6);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xd9622b, 4.5, 18);
    rimLight.position.set(-4.5, 2.5, 3);
    scene.add(rimLight);

    const sageFill = new THREE.PointLight(0x8fa87d, 3.2, 16);
    sageFill.position.set(4.5, -2.5, 3);
    scene.add(sageFill);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Centerpiece 3D Brand Brain Crystal Core
    const coreGeo = new THREE.IcosahedronGeometry(1.12, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0xd9622b,
      roughness: 0.22,
      metalness: 0.32,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      emissive: 0x5c1f09,
      emissiveIntensity: 0.55,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rootGroup.add(coreMesh);

    // Outer glass geodesic wireframe shell
    const wireGeo = new THREE.IcosahedronGeometry(1.42, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xfceddf,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    rootGroup.add(wireMesh);

    // 2. Three tilted orbital rings (Brand Brain · Voice & Visuals · Monthly Calendar)
    const rings = [];
    const ringSpecs = [
      { radius: 2.05, tube: 0.028, color: 0xfceddf, rx: 1.15, ry: 0.35, speed: 0.32 },
      { radius: 2.45, tube: 0.022, color: 0xd9622b, rx: -0.75, ry: 0.8, speed: -0.24 },
      { radius: 2.88, tube: 0.018, color: 0x8ea37e, rx: 0.45, ry: -0.95, speed: 0.18 },
    ];

    ringSpecs.forEach((spec) => {
      const geo = new THREE.TorusGeometry(spec.radius, spec.tube, 18, 96);
      const mat = new THREE.MeshStandardMaterial({
        color: spec.color,
        roughness: 0.25,
        metalness: 0.72,
        emissive: spec.color,
        emissiveIntensity: 0.18,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.set(spec.rx, spec.ry, 0);
      mesh.userData = { speed: spec.speed };
      rootGroup.add(mesh);
      rings.push(mesh);
    });

    // 3. Sculpted 3D Voicebox Soundwave Pillars flanking the core
    const bars = [];
    const barPositions = [-3.6, -3.15, -2.7, 2.7, 3.15, 3.6];
    const barColors = [0xd9622b, 0xfceddf, 0x8ea37e, 0x8ea37e, 0xfceddf, 0xd9622b];
    barPositions.forEach((xPos, idx) => {
      const geo = new THREE.CapsuleGeometry(0.14, 0.9, 8, 16);
      const mat = new THREE.MeshPhysicalMaterial({
        color: barColors[idx],
        roughness: 0.2,
        metalness: 0.25,
        clearcoat: 0.9,
        emissive: barColors[idx],
        emissiveIntensity: 0.18,
      });
      const bar = new THREE.Mesh(geo, mat);
      bar.position.set(xPos, 0, (idx % 2 === 0 ? -0.35 : 0.35));
      bar.userData = { phase: idx * 0.95 };
      rootGroup.add(bar);
      bars.push(bar);
    });

    // 4. Floating Golden Studio Dust Particles (180 motes in 3D space)
    const particleCount = 180;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 7;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xf6d8bc,
      size: 0.055,
      transparent: true,
      opacity: 0.72,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Resize observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 900;
      const h = container.clientHeight || 280;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const { energy: curEnergy, step: curStep, learned: curLearned } = propsRef.current;

      // Energy controls live animation tempo
      const tempo = curEnergy === 0 ? 1.45 : curEnergy === 1 ? 1.0 : 0.62;

      // Smooth pointer parallax
      pointerRef.current.x += (pointerRef.current.tx - pointerRef.current.x) * 0.06;
      pointerRef.current.y += (pointerRef.current.ty - pointerRef.current.y) * 0.06;

      rootGroup.rotation.y = pointerRef.current.x * 0.55 + t * 0.14 * tempo;
      rootGroup.rotation.x = pointerRef.current.y * 0.35 + Math.sin(t * 0.6) * 0.08;

      // Core breathing & step color shift
      const pulse = 1 + Math.sin(t * 2.2 * tempo) * (curLearned ? 0.075 : 0.04);
      coreMesh.scale.setScalar(pulse);
      coreMesh.rotation.x = t * 0.35 * tempo;
      coreMesh.rotation.z = t * 0.22 * tempo;

      wireMesh.rotation.y = -t * 0.28 * tempo;
      wireMesh.scale.setScalar(1 + Math.cos(t * 1.6 * tempo) * 0.04);

      // Tint rim light gently based on active step
      rimLight.color.setHex(curStep === 3 ? 0x748367 : 0xd9622b);

      // Rings orbit
      rings.forEach((r) => {
        r.rotation.z += 0.006 * r.userData.speed * tempo * 3;
      });

      // Voicewave pillars dance
      bars.forEach((bar) => {
        const wave = 0.68 + Math.abs(Math.sin(t * 2.6 * tempo + bar.userData.phase)) * 0.85;
        bar.scale.y = wave;
        bar.position.y = Math.sin(t * 1.5 * tempo + bar.userData.phase) * 0.18;
      });

      // Particles drift
      particles.rotation.y = t * 0.035;
      particles.rotation.x = pointerRef.current.y * 0.12;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      pGeo.dispose();
      pMat.dispose();
    };
  }, []);

  function handlePointerMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerRef.current.tx = nx;
    pointerRef.current.ty = ny;
  }

  function handlePointerLeave() {
    pointerRef.current.tx = 0;
    pointerRef.current.ty = 0;
  }

  const energyName = ['Playful pulse', 'Balanced rhythm', 'Calm cadence'][energy] || 'Playful pulse';

  return (
    <section
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="Live 3D Brand Brain"
      className="relative mb-9 overflow-hidden rounded-[28px] border border-[#3a2f29] bg-[#1a1512] text-white shadow-[0_24px_60px_-20px_rgba(31,26,23,0.45)]"
    >
      {/* Ambient volumetric warm studio glows */}
      <div
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full opacity-45 blur-3xl"
        style={{ background: 'radial-gradient(circle, #d9622b 0%, transparent 70%)' }}
      />
      <div
        className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full opacity-35 blur-3xl"
        style={{ background: 'radial-gradient(circle, #748367 0%, transparent 70%)' }}
      />

      {/* WebGL 3D Canvas */}
      <div className="relative h-[240px] w-full sm:h-[265px]">
        {webglOk ? (
          <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-white/60">
            Interactive 3D Brand Brain active
          </div>
        )}

        {/* Top floating HUD bar */}
        <div className="pointer-events-none absolute inset-x-5 top-4 flex flex-wrap items-center justify-between gap-2 sm:inset-x-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3.5 py-1.5 text-xs font-medium text-[#fceddf] backdrop-blur-md">
            <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
            <span>LIVE 3D BRAND BRAIN</span>
            <span className="text-white/40">·</span>
            <span className="text-white/80">{businessName || 'Ready to learn your SME'}</span>
          </div>

          <div className="hidden items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3.5 py-1.5 text-xs text-white/80 backdrop-blur-md sm:inline-flex">
            <AudioLines size={13} className="text-accent" />
            <span>{energyName}</span>
            <span className="text-white/40">·</span>
            <span className="text-white/60">Move cursor to orbit</span>
          </div>
        </div>

        {/* Bottom floating 3D telemetry chips */}
        <div className="pointer-events-none absolute inset-x-5 bottom-4 flex flex-wrap items-center justify-between gap-2 sm:inset-x-7">
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
              <Sparkles size={13} className="text-[#f7a278]" />
              {learned ? 'Brand Brain active' : 'Step 1 · Teach business'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-md">
              <MapPin size={13} className="text-[#b8d4a3]" />
              {locationsCount} {locationsCount === 1 ? 'location' : 'locations'}
            </span>
            <span className="hidden items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-md sm:inline-flex">
              <Camera size={13} className="text-[#f7a278]" />
              {stylesCount} picture styles
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-xl border border-accent/40 bg-accent/25 px-3.5 py-1.5 text-xs font-semibold text-[#fceddf] backdrop-blur-md">
            <Calendar size={13} />
            {postsCount} monthly posts queued
          </span>
        </div>
      </div>
    </section>
  );
}
