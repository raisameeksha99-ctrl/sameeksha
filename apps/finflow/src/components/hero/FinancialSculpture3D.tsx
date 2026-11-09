import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { ArrowUpRight, TrendingUp } from 'lucide-react';
import { AnimatedCounter } from '../ui/AnimatedCounter';
import { Card3DTilt } from '../ui/Card3DTilt';

export const FinancialSculpture3D: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const mousePos = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Scene & Camera
    const scene = new THREE.Scene();
    const width = container.clientWidth || 600;
    const height = container.clientHeight || 550;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 1000);
    camera.position.set(0, 0, 8.5);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    container.appendChild(renderer.domElement);

    // Root Group for Mouse Parallax
    const masterGroup = new THREE.Group();
    scene.add(masterGroup);

    // 1. Primary Abstract Financial Sculpture (Refined Charcoal with Subtle Metallic Sheen)
    const primaryGeo = new THREE.TorusKnotGeometry(1.65, 0.38, 160, 32, 2, 3);
    const primaryMat = new THREE.MeshStandardMaterial({
      color: 0x222a25,
      metalness: 0.85,
      roughness: 0.25,
    });
    const primaryMesh = new THREE.Mesh(primaryGeo, primaryMat);
    masterGroup.add(primaryMesh);

    // 2. Intertwined Glowing Acid-Lime Cash Flow Ribbon
    const ribbonGeo = new THREE.TorusKnotGeometry(1.68, 0.07, 120, 24, 3, 4);
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: 0xA1E705,
      emissive: 0x82C703,
      emissiveIntensity: 0.65,
      metalness: 0.5,
      roughness: 0.2,
    });
    const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
    masterGroup.add(ribbonMesh);

    // 3. Floating 3D Geometric Coins with Rupee Texture
    const createRupeeTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#1B201E';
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
    const coinGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.1, 32);
    const coinEdgeMat = new THREE.MeshStandardMaterial({
      color: 0x333D37,
      metalness: 0.8,
      roughness: 0.3,
    });
    const coinFaceMat = new THREE.MeshStandardMaterial({
      map: rupeeTexture,
      metalness: 0.65,
      roughness: 0.2,
      emissive: 0x223505,
      emissiveIntensity: 0.35,
    });

    const rupeeCoins: THREE.Mesh[] = [];
    const coinPositions = [
      { x: -2.8, y: 1.8, z: 1.2, rot: [0.3, 0.4, 0.2] },
      { x: 2.9, y: -1.6, z: 0.8, rot: [-0.4, -0.6, 0.5] },
    ];

    coinPositions.forEach((pos) => {
      const coin = new THREE.Mesh(coinGeo, [coinEdgeMat, coinFaceMat, coinFaceMat]);
      coin.position.set(pos.x, pos.y, pos.z);
      coin.rotation.set(pos.rot[0], pos.rot[1], pos.rot[2]);
      masterGroup.add(coin);
      rupeeCoins.push(coin);
    });

    // 4. Subtle Floating Crystals
    const crystalGeo = new THREE.IcosahedronGeometry(0.35, 0);
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0x2E3832,
      metalness: 0.7,
      roughness: 0.2,
      wireframe: true,
    });

    const crystals: THREE.Mesh[] = [];
    [{ x: -2.3, y: -2.1, z: 1.5 }, { x: 3.1, y: 0.8, z: 1.8 }].forEach((coord) => {
      const mesh = new THREE.Mesh(crystalGeo, crystalMat);
      mesh.position.set(coord.x, coord.y, coord.z);
      masterGroup.add(mesh);
      crystals.push(mesh);
    });

    // 5. Orbiting Soft Particle Stream
    const particleCount = 280;
    const particlePositions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 4;
      const radius = 2.4 + Math.sin(i * 0.1) * 0.6;
      particlePositions[i * 3] = Math.cos(angle) * radius + (Math.random() - 0.5) * 0.4;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 2.6;
      particlePositions[i * 3 + 2] = Math.sin(angle) * radius + (Math.random() - 0.5) * 0.4;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    const particleMat = new THREE.PointsMaterial({
      color: 0xA1E705,
      size: 0.035,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
    });

    const particleSystem = new THREE.Points(particleGeo, particleMat);
    masterGroup.add(particleSystem);

    // 6. Balanced Lighting (Softer, less harsh contrast)
    const ambientLight = new THREE.AmbientLight(0x28332c, 3.2);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 2.5);
    dirLight1.position.set(6, 8, 7);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x425246, 1.8);
    dirLight2.position.set(-6, -4, -5);
    scene.add(dirLight2);

    const limePointLight = new THREE.PointLight(0xA1E705, 3.5, 15);
    limePointLight.position.set(0, 0, 3.5);
    scene.add(limePointLight);

    // Mouse Movement Listener for Parallax
    const handlePointerMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      mousePos.current.targetX = x * 0.5;
      mousePos.current.targetY = y * 0.5;
    };

    window.addEventListener('pointermove', handlePointerMove);

    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animationFrameId: number;
    const startPerf = performance.now();

    const animate = () => {
      const elapsedTime = (performance.now() - startPerf) * 0.001;

      mousePos.current.x = THREE.MathUtils.lerp(mousePos.current.x, mousePos.current.targetX, 0.05);
      mousePos.current.y = THREE.MathUtils.lerp(mousePos.current.y, mousePos.current.targetY, 0.05);

      primaryMesh.rotation.x = elapsedTime * 0.16;
      primaryMesh.rotation.y = elapsedTime * 0.25;

      ribbonMesh.rotation.x = -elapsedTime * 0.2;
      ribbonMesh.rotation.y = elapsedTime * 0.3;
      ribbonMesh.rotation.z = Math.sin(elapsedTime * 0.5) * 0.2;

      rupeeCoins.forEach((coin, idx) => {
        coin.rotation.y += 0.012 * (idx % 2 === 0 ? 1 : -1);
        coin.rotation.x = Math.sin(elapsedTime * 1.2 + idx) * 0.25;
        coin.position.y += Math.sin(elapsedTime * 1.5 + idx * 2) * 0.0015;
      });

      crystals.forEach((c, idx) => {
        c.rotation.x += 0.01;
        c.rotation.y += 0.012;
        c.position.y += Math.cos(elapsedTime * 1.3 + idx) * 0.002;
      });

      particleSystem.rotation.y = elapsedTime * 0.07;

      masterGroup.rotation.y = mousePos.current.x * 0.4;
      masterGroup.rotation.x = -mousePos.current.y * 0.4;

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();
    setIsLoaded(true);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) {
              obj.material.forEach((mat) => {
                mat.map?.dispose();
                mat.dispose();
              });
            } else {
              obj.material.map?.dispose();
              obj.material.dispose();
            }
          }
        }
      });
      rupeeTexture.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-[520px] sm:h-[600px] lg:h-[660px] flex items-center justify-center select-none overflow-visible">
      {/* Three.js Canvas */}
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing z-0"
      />

      {/* Softer Ambient Glow Halo */}
      <div className="absolute w-[360px] h-[360px] md:w-[460px] md:h-[460px] rounded-full bg-[#A1E705]/8 blur-[100px] pointer-events-none -z-10 animate-pulse-subtle" />

      {/* 1. Main Cash Balance Panel (₹18,45,600) — High Clarity, Low Cognitive Clutter */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={isLoaded ? { opacity: 1, y: 0, scale: 1 } : {}}
        transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] as const }}
        className="absolute top-8 left-2 sm:left-4 md:-left-2 lg:left-0 z-20"
      >
        <Card3DTilt maxTilt={8} scale={1.02}>
          <div className="glass-panel p-5 rounded-2xl w-[260px] sm:w-[280px] shadow-[0_15px_35px_rgba(0,0,0,0.35)] border border-[#2A322E] hover:border-[#A1E705]/50 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono text-[#9EA79F] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#A1E705]" />
                Available Balance
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#222826] text-[#A1E705] border border-[#A1E705]/20 font-semibold">
                +14.8%
              </span>
            </div>

            <div className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F6F8F5] my-1 flex items-baseline gap-1">
              <span className="text-[#A1E705] font-display">₹</span>
              <AnimatedCounter to={1845600} duration={1800} className="font-display font-bold tracking-tight" />
            </div>

            <p className="text-xs text-[#9EA79F] mb-3">
              Axis & HDFC Business Sync
            </p>

            {/* Clean Sparkline */}
            <div className="pt-2 border-t border-[#2A322E]/80 flex items-center justify-between">
              <span className="text-xs text-[#A1E705] font-mono flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" /> Healthy Runway
              </span>
              <svg className="w-24 h-6 overflow-visible" viewBox="0 0 100 25">
                <defs>
                  <linearGradient id="heroSparklineGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#A1E705" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#A1E705" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,20 Q15,18 25,12 T50,15 T75,8 T100,2 L100,25 L0,25 Z"
                  fill="url(#heroSparklineGrad)"
                />
                <path
                  d="M0,20 Q15,18 25,12 T50,15 T75,8 T100,2"
                  fill="none"
                  stroke="#A1E705"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </Card3DTilt>
      </motion.div>

      {/* 2. Single Clean Incoming Payment Toast */}
      <motion.div
        initial={{ opacity: 0, x: 30, scale: 0.96 }}
        animate={isLoaded ? { opacity: 1, x: 0, scale: 1 } : {}}
        transition={{ duration: 0.7, delay: 0.55, ease: [0.16, 1, 0.3, 1] as const }}
        className="absolute bottom-10 right-2 sm:right-6 md:right-0 lg:right-4 z-20"
      >
        <Card3DTilt maxTilt={8} scale={1.02}>
          <div className="glass-panel p-4 rounded-xl max-w-[240px] sm:max-w-[260px] border border-[#A1E705]/40 shadow-[0_12px_30px_rgba(0,0,0,0.3)]">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#A1E705]/15 border border-[#A1E705]/30 flex items-center justify-center shrink-0 text-[#A1E705]">
                <ArrowUpRight className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-[#A1E705] uppercase tracking-wider block">
                  Payment Cleared
                </span>
                <span className="text-sm font-semibold text-[#F6F8F5] block font-mono">
                  +₹84,200.00
                </span>
              </div>
            </div>
            <p className="text-[11px] text-[#9EA79F] mt-2 pt-2 border-t border-[#2A322E]/80">
              Tata Digital • Auto-reconciled
            </p>
          </div>
        </Card3DTilt>
      </motion.div>
    </div>
  );
};
