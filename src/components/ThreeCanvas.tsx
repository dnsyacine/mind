import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export const ThreeCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // 1. Scene & Camera Setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.z = 250;

    // 2. Renderer Setup
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    // 3. Particles Geometry Creation (Expanded Neural / Mind Grid)
    const particleCount = 300;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const initialPositions: { x: number; y: number; z: number }[] = [];

    const orangeColor = new THREE.Color('#FF6B00');
    const whiteColor = new THREE.Color('#FFFFFF');

    for (let i = 0; i < particleCount; i++) {
      // 30% particles form a dense neural core, 70% form a wide constellation grid across the workspace volume
      const isCore = Math.random() < 0.3;
      let x, y, z;

      if (isCore) {
        // Dense core
        const r = 50 + Math.random() * 40;
        const theta = Math.random() * 2.0 * Math.PI;
        const phi = Math.acos(2.0 * Math.random() - 1.0);
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.sin(phi) * Math.sin(theta);
        z = r * Math.cos(phi);
      } else {
        // Wide constellation grid spreading across workspace
        x = (Math.random() - 0.5) * 550;
        y = (Math.random() - 0.5) * 450;
        z = (Math.random() - 0.5) * 180;
      }

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      initialPositions.push({ x, y, z });

      // Color interpolation: orange and white
      const colorMix = Math.random();
      const mixedColor = new THREE.Color().copy(orangeColor).lerp(whiteColor, colorMix);
      colors[i * 3] = mixedColor.r;
      colors[i * 3 + 1] = mixedColor.g;
      colors[i * 3 + 2] = mixedColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Particle Texture creation (glowing dot)
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const gradient = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
      gradient.addColorStop(0, 'rgba(255,255,255,1)');
      gradient.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 16, 16);
    }
    const texture = new THREE.CanvasTexture(canvas);

    // Particle Material (Optimized for deep contrast and glow)
    const material = new THREE.PointsMaterial({
      size: 5.5,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      map: texture,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particleSystem = new THREE.Points(geometry, material);
    scene.add(particleSystem);

    // 4. Subtle Interconnection Lines (Neural Network representation)
    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0xFF7A00,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
    });
    
    // Generate a pool of lines (Expanded for dense networking)
    const maxConnections = 450;
    const lineGeometry = new THREE.BufferGeometry();
    const linePositions = new Float32Array(maxConnections * 2 * 3);
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lineSegments = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lineSegments);

    // 5. Track Mouse Movement
    const handleMouseMove = (event: MouseEvent) => {
      // Normalize mouse coordinates (-1 to 1)
      mouseRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // 6. Animation Loop
    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsedTime = clock.getElapsedTime();
      const posArr = geometry.attributes.position.array as Float32Array;
      
      // Rotate system gently
      particleSystem.rotation.y = elapsedTime * 0.03;
      particleSystem.rotation.x = elapsedTime * 0.01;

      // Access coordinates of points in world-space or offset based on mouse
      const targetRotationX = mouseRef.current.y * 0.12;
      const targetRotationY = mouseRef.current.x * 0.12;
      
      // Smooth interpolation towards mouse offset
      particleSystem.rotation.x += (targetRotationX - particleSystem.rotation.x) * 0.05;
      particleSystem.rotation.y += (targetRotationY - particleSystem.rotation.y) * 0.05;

      // Add dynamic multi-frequency drifting motion to simulate active particle trails
      for (let i = 0; i < particleCount; i++) {
        const init = initialPositions[i];
        
        // Multi-frequency wave equations for soft, continuous drifting trails
        const driftX = Math.sin(elapsedTime * 0.45 + i * 0.05) * 8;
        const driftY = Math.cos(elapsedTime * 0.4 + i * 0.07) * 8;
        const driftZ = Math.sin(elapsedTime * 0.35 + i * 0.1) * 6;
        
        posArr[i * 3] = init.x + driftX;
        posArr[i * 3 + 1] = init.y + driftY;
        posArr[i * 3 + 2] = init.z + driftZ;
      }
      geometry.attributes.position.needsUpdate = true;

      // Update Lines
      let vertexIdx = 0;
      const linePosArr = lineGeometry.attributes.position.array as Float32Array;

      // Check distances between particles to draw connecting lines
      // We will rotate positions mathematically to match particleSystem rotation
      const matrix = new THREE.Matrix4().makeRotationFromEuler(particleSystem.rotation);
      const transformedPositions: THREE.Vector3[] = [];
      
      for (let i = 0; i < particleCount; i++) {
        const v = new THREE.Vector3(posArr[i * 3], posArr[i * 3 + 1], posArr[i * 3 + 2]);
        v.applyMatrix4(matrix);
        transformedPositions.push(v);
      }

      let lineCount = 0;
      for (let i = 0; i < particleCount && lineCount < maxConnections; i++) {
        const p1 = transformedPositions[i];
        
        for (let j = i + 1; j < particleCount && lineCount < maxConnections; j++) {
          const p2 = transformedPositions[j];
          const dist = p1.distanceTo(p2);
          
          if (dist < 72) { // Connection threshold (Expanded for full constellation)
            linePosArr[vertexIdx++] = p1.x;
            linePosArr[vertexIdx++] = p1.y;
            linePosArr[vertexIdx++] = p1.z;
            
            linePosArr[vertexIdx++] = p2.x;
            linePosArr[vertexIdx++] = p2.y;
            linePosArr[vertexIdx++] = p2.z;
            
            lineCount++;
          }
        }
      }

      // Fill remaining line vertices with 0 to prevent drawing junk
      for (let k = vertexIdx; k < maxConnections * 2 * 3; k++) {
        linePosArr[k] = 0;
      }
      lineGeometry.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    // 7. Handle Resize
    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;

      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    const currentContainer = containerRef.current;

    // Clean up
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      if (currentContainer && renderer.domElement) {
        currentContainer.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      lineGeometry.dispose();
      lineMaterial.dispose();
      texture.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div 
      ref={containerRef} 
      className="absolute inset-0 w-full h-full pointer-events-none opacity-50 z-0 bg-transparent"
    />
  );
};
