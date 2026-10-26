# Three.js Performance & Best Practices Reference

## 1. InstancedMesh vs Many Meshes

When rendering more than 50 repeated items (particles, stars, floating debris, grid tiles), **never** create 50 separate `THREE.Mesh` instances. Use `THREE.InstancedMesh`.

```javascript
import * as THREE from 'three';

const count = 1000;
const geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
const material = new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.3 });
const instancedMesh = new THREE.InstancedMesh(geometry, material, count);

const dummy = new THREE.Object3D();
for (let i = 0; i < count; i++) {
  dummy.position.set(
    (Math.random() - 0.5) * 50,
    (Math.random() - 0.5) * 50,
    (Math.random() - 0.5) * 50
  );
  dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
  dummy.scale.setScalar(Math.random() * 0.8 + 0.2);
  dummy.updateMatrix();
  instancedMesh.setMatrixAt(i, dummy.matrix);
}
instancedMesh.instanceMatrix.needsUpdate = true;
scene.add(instancedMesh);
```

---

## 2. Smooth Lerp Animation Pattern

To create buttery-smooth mouse tracking without jitter, use linear interpolation (`THREE.MathUtils.lerp`) in the render loop rather than directly updating coordinates in event handlers.

```javascript
let mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

window.addEventListener('pointermove', (e) => {
  mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
});

function tick() {
  // Smoothly damp towards target (0.05 is smoothing factor)
  mouse.x = THREE.MathUtils.lerp(mouse.x, mouse.targetX, 0.05);
  mouse.y = THREE.MathUtils.lerp(mouse.y, mouse.targetY, 0.05);

  camera.position.x = mouse.x * 2;
  camera.position.y = mouse.y * 1.5;
  camera.lookAt(0, 0, 0);

  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
```

---

## 3. Shader Material Uniform Updates

When using GLSL `ShaderMaterial`, pass time elapsed using `THREE.Clock` and update only uniform values:

```javascript
const clock = new THREE.Clock();

function tick() {
  const elapsedTime = clock.getElapsedTime();
  customMaterial.uniforms.uTime.value = elapsedTime;
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
```

---

## 4. Mobile & Low-Power Optimizations

1. **Pause on Tab Inactive**:
   ```javascript
   let isPaused = false;
   document.addEventListener('visibilitychange', () => {
     isPaused = document.hidden;
     if (!isPaused) {
       clock.start();
       tick();
     }
   });
   ```
2. **IntersectionObserver for Offscreen Canvases**:
   Stop rendering when the 3D canvas is scrolled out of the viewport.
3. **Power Preference**:
   Set `powerPreference: 'high-performance'` in the renderer options if high frame rate is critical, or `'default'` to respect laptop battery modes.
