import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export const HeroThreeBackground: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 18, 42);
    camera.rotation.x = -0.38;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // Root Group for Mouse Parallax
    const masterGroup = new THREE.Group();
    scene.add(masterGroup);

    // 2. Interactive 3D Particle Wave (from threejs-animations boilerplate)
    const cols = 56;
    const rows = 44;
    const count = cols * rows;
    const positions = new Float32Array(count * 3);
    const originalY = new Float32Array(count);

    let pIndex = 0;
    const spacingX = 1.9;
    const spacingZ = 1.7;
    const startX = -(cols * spacingX) / 2;
    const startZ = -(rows * spacingZ) / 2;

    for (let ix = 0; ix < cols; ix++) {
      for (let iz = 0; iz < rows; iz++) {
        const x = startX + ix * spacingX;
        const z = startZ + iz * spacingZ;
        const y = Math.sin(ix * 0.2) * 2 + Math.cos(iz * 0.25) * 1.5;

        positions[pIndex] = x;
        positions[pIndex + 1] = y;
        positions[pIndex + 2] = z;

        originalY[pIndex / 3] = y;
        pIndex += 3;
      }
    }

    const waveGeometry = new THREE.BufferGeometry();
    waveGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Custom circular particle texture for high-definition glow
    const createParticleTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, 'rgba(182, 248, 11, 1)');
        grad.addColorStop(0.3, 'rgba(161, 231, 5, 0.7)');
        grad.addColorStop(0.7, 'rgba(101, 123, 56, 0.2)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
      }
      return new THREE.CanvasTexture(canvas);
    };

    const particleTexture = createParticleTexture();

    const waveMaterial = new THREE.PointsMaterial({
      color: 0xA1E705,
      map: particleTexture,
      size: 0.95,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particleWave = new THREE.Points(waveGeometry, waveMaterial);
    particleWave.position.y = -6;
    masterGroup.add(particleWave);

    // 3. Floating 3D Geometric Coins with Rupee Glyph
    const createRupeeTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#141A15';
        ctx.fillRect(0, 0, 256, 256);
        ctx.strokeStyle = '#A1E705';
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(128, 128, 114, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#A1E705';
        ctx.font = 'bold 130px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('₹', 128, 134);
      }
      return new THREE.CanvasTexture(canvas);
    };

    const rupeeTexture = createRupeeTexture();
    const coinGeo = new THREE.CylinderGeometry(1.8, 1.8, 0.25, 32);
    const coinEdgeMat = new THREE.MeshStandardMaterial({
      color: 0x2A362D,
      metalness: 0.85,
      roughness: 0.2,
    });
    const coinFaceMat = new THREE.MeshStandardMaterial({
      map: rupeeTexture,
      metalness: 0.7,
      roughness: 0.2,
      emissive: 0x223505,
      emissiveIntensity: 0.45,
    });

    const floatingCoins: THREE.Mesh[] = [];
    const coinData = [
      { x: -28, y: 12, z: 8, rx: 0.4, ry: 0.6 },
      { x: 30, y: 10, z: 4, rx: -0.3, ry: -0.5 },
      { x: -24, y: -4, z: 18, rx: 0.5, ry: 0.3 },
      { x: 26, y: -6, z: 16, rx: -0.4, ry: 0.7 },
    ];

    coinData.forEach((pos) => {
      const coin = new THREE.Mesh(coinGeo, [coinEdgeMat, coinFaceMat, coinFaceMat]);
      coin.position.set(pos.x, pos.y, pos.z);
      coin.rotation.set(pos.rx, pos.ry, 0);
      masterGroup.add(coin);
      floatingCoins.push(coin);
    });

    // 4. Subtle Floating Crystals (Icosahedrons)
    const crystalGeo = new THREE.IcosahedronGeometry(1.2, 0);
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xA1E705,
      metalness: 0.8,
      roughness: 0.2,
      wireframe: true,
      transparent: true,
      opacity: 0.7,
    });

    const floatingCrystals: THREE.Mesh[] = [];
    const crystalPositions = [
      { x: -32, y: 4, z: 12 },
      { x: 34, y: 2, z: 10 },
      { x: 18, y: 18, z: -4 },
      { x: -16, y: 16, z: -6 },
    ];

    crystalPositions.forEach((pos) => {
      const crystal = new THREE.Mesh(crystalGeo, crystalMat);
      crystal.position.set(pos.x, pos.y, pos.z);
      masterGroup.add(crystal);
      floatingCrystals.push(crystal);
    });

    // 5. Lighting
    const ambientLight = new THREE.AmbientLight(0x28332c, 2.8);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 2.5);
    dirLight.position.set(20, 30, 25);
    scene.add(dirLight);

    const limePoint = new THREE.PointLight(0xA1E705, 4, 60);
    limePoint.position.set(0, 10, 20);
    scene.add(limePoint);

    // 6. Smooth Mouse Parallax tracking (from threejs-animations best practices)
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      mouse.targetX = x;
      mouse.targetY = y;
    };

    window.addEventListener('pointermove', handlePointerMove);

    // 7. Responsive Resizing
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    window.addEventListener('resize', handleResize);

    // 8. Animation Loop
    let animId: number;
    let step = 0;
    const startPerf = performance.now();

    const tick = () => {
      const elapsed = (performance.now() - startPerf) * 0.001;
      step += 0.035;

      // Smooth mouse lerp damping
      mouse.x = THREE.MathUtils.lerp(mouse.x, mouse.targetX, 0.05);
      mouse.y = THREE.MathUtils.lerp(mouse.y, mouse.targetY, 0.05);

      // Undulate Particle Wave positions
      const posAttr = waveGeometry.attributes.position;
      let idx = 0;
      for (let ix = 0; ix < cols; ix++) {
        for (let iz = 0; iz < rows; iz++) {
          const orig = originalY[idx / 3];
          // Interactive ripple influenced by cursor
          const distToMouse = Math.hypot((ix / cols) * 2 - 1 - mouse.x * 0.5, (iz / rows) * 2 - 1 - mouse.y * 0.5);
          const mouseLift = Math.exp(-distToMouse * 3.5) * 3.5;

          posAttr.array[idx + 1] =
            orig +
            Math.sin(ix * 0.28 + step) * 2.2 +
            Math.cos(iz * 0.32 + step) * 1.8 +
            mouseLift;
          idx += 3;
        }
      }
      posAttr.needsUpdate = true;

      // Rotate and float coins
      floatingCoins.forEach((coin, i) => {
        coin.rotation.y += 0.012 * (i % 2 === 0 ? 1 : -1);
        coin.rotation.x = Math.sin(elapsed * 1.2 + i) * 0.3;
        coin.position.y += Math.sin(elapsed * 1.5 + i * 2) * 0.015;
      });

      // Rotate crystals
      floatingCrystals.forEach((c, i) => {
        c.rotation.x += 0.015;
        c.rotation.y += 0.018;
        c.position.y += Math.cos(elapsed * 1.3 + i) * 0.012;
      });

      // Master group subtle parallax tilt
      masterGroup.rotation.y = mouse.x * 0.22;
      masterGroup.rotation.x = -mouse.y * 0.15;
      camera.position.x = mouse.x * 3;
      camera.position.y = 18 + mouse.y * 2;

      renderer.render(scene, camera);
      animId = requestAnimationFrame(tick);
    };

    tick();

    // 9. Cleanup & GPU Deallocation (Crucial from threejs-animations skill)
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);

      waveGeometry.dispose();
      waveMaterial.dispose();
      particleTexture.dispose();
      coinGeo.dispose();
      coinEdgeMat.dispose();
      coinFaceMat.dispose();
      rupeeTexture.dispose();
      crystalGeo.dispose();
      crystalMat.dispose();
      renderer.dispose();

      if (renderer.domElement.parentElement) {
        renderer.domElement.parentElement.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden"
    />
  );
};

