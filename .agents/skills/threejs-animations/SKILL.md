---
name: threejs-animations
description: >-
  Use this skill when developing, optimizing, or reviewing 3D graphics, Three.js scenes,
  WebGL shaders, React Three Fiber (R3F) components, or advanced scroll/mouse-driven animations (GSAP).
---

# Three.js & Advanced Animations Skill

This skill guides the implementation, optimization, and debugging of 3D graphics, interactive canvas scenes, and WebGL animations using Three.js, React Three Fiber, GLSL shaders, and GSAP.

---

## 1. Core Architecture Principles

### A. Lifecycle & Memory Leak Prevention (Crucial)
Three.js objects allocated on the GPU are **not** automatically garbage collected when removed from the DOM. You MUST explicitly dispose of them:
1. **Traverse Scene on Unmount**:
   ```javascript
   scene.traverse((object) => {
     if (object.geometry) object.geometry.dispose();
     if (object.material) {
       if (Array.isArray(object.material)) {
         object.material.forEach((mat) => disposeMaterial(mat));
       } else {
         disposeMaterial(object.material);
       }
     }
   });
   renderer.dispose();
   ```
2. **Dispose Textures**: Always call `material.map?.dispose()`, `material.normalMap?.dispose()`, etc.
3. **Cancel Animation Frame**: Always store `requestAnimationFrame(animate)` ID and call `cancelAnimationFrame(reqId)` on unmount/cleanup.
4. **Remove Event Listeners**: Always clean up `window.onresize`, `pointermove`, and wheel listeners.

### B. Viewport & Responsive Resizing
Never hardcode pixel widths. Always clamp device pixel ratios:
```javascript
const handleResize = () => {
  const width = container.clientWidth;
  const height = container.clientHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
  // Cap at 2 to avoid mobile GPU thermal throttling:
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
};
window.addEventListener('resize', handleResize);
```

### C. Performance Guardrails
- **Limit Draw Calls**: Merge static geometries with `BufferGeometryUtils.mergeGeometries` or use `InstancedMesh` for multiple identical objects (particles, grass, cubes).
- **Pixel Ratio**: Always cap `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))`. A 3x or 4x pixel ratio on high-DPI phones causes heavy stutter.
- **Garbage Collection in Tick**: Never instantiate objects (`new THREE.Vector3()`, `new THREE.Color()`) inside the render loop / `requestAnimationFrame`. Pre-allocate temporary variables outside the loop.
- **Shadows**: Use sparingly. Disable shadow maps unless visually required (`renderer.shadowMap.enabled = false` by default). Prefer baked textures or fake contact shadows.
- **Frustum Culling**: Ensure `mesh.frustumCulled = true` (default) is maintained.

---

## 2. Standard Workflow

When tasked with building or improving a 3D animation:
1. **Determine the Integration Stack**:
   - Vanilla JS / HTML Canvas: Direct Three.js setup.
   - React / Next.js: Evaluate if React Three Fiber (`@react-three/fiber` + `@react-three/drei`) or an encapsulated vanilla canvas `useRef` is better.
2. **Setup Base Scene**: Canvas, WebGLRenderer, PerspectiveCamera, Scene, Ambient/Directional Lights.
3. **Add Interactivity**:
   - Mouse / Pointer Parallax: Normalize coordinates `(x / window.innerWidth) * 2 - 1`.
   - Scroll animations: Hook camera position/rotation to scroll offset using GSAP ScrollTrigger or smooth damping (`THREE.MathUtils.lerp`).
4. **Tune Lighting & Materials**:
   - Use `MeshStandardMaterial` or `MeshPhysicalMaterial` with proper roughness/metalness.
   - For ethereal/glowing looks, consider lightweight custom shaders (`ShaderMaterial`).
5. **Verify Performance & Cleanup**:
   - Verify 60fps on mobile/desktop.
   - Verify unmount/cleanup handles GPU deallocation.

---

## 3. Reference Guides

Consult the detailed references in this skill:
- [Performance & Best Practices Guide](./references/best-practices.md)
- [Boilerplates & Common Visual Effects](./references/boilerplates.md)
