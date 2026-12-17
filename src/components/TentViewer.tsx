import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { TENT_MODELS, type TentConfig } from '../types';

interface TentViewerProps {
  config: TentConfig;
}

// draws the canopy color, logo, and custom text onto a canvas texture
function buildCanopyTexture(cfg: TentConfig, onImageLoaded?: () => void): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  if (!ctx) return texture;

  const paint = (logoImg?: HTMLImageElement) => {
    ctx.fillStyle = cfg.canopyColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (logoImg) {
      const maxW = 320;
      const maxH = 220;
      const scale = Math.min(maxW / logoImg.width, maxH / logoImg.height, 1);
      const w = logoImg.width * scale;
      const h = logoImg.height * scale;
      ctx.drawImage(logoImg, (canvas.width - w) / 2, 240, w, h);
    }

    if (cfg.customText.trim()) {
      ctx.fillStyle = cfg.textColor;
      ctx.font = 'bold 64px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cfg.customText.trim(), canvas.width / 2, (cfg.textY / 100) * canvas.height);
    }

    texture.needsUpdate = true;
    onImageLoaded?.();
  };

  if (cfg.logoDataUrl) {
    const img = new Image();
    img.onload = () => {
      paint(img);
    };
    img.src = cfg.logoDataUrl;
    paint();
  } else {
    paint();
  }

  return texture;
}

export function TentViewer({ config }: TentViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modelRef = useRef<THREE.Group | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const configRef = useRef<TentConfig>(config);
  configRef.current = config;

  // set up the 3D scene, camera, lights, and orbit controls once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f4f4f5');
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(6, 4, 8);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xffffff, 1.5));
    const dirLight = new THREE.DirectionalLight(0xffffff, 2);
    dirLight.position.set(5, 10, 7);
    scene.add(dirLight);

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    let frameId: number;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const applyConfigToModel = (model: THREE.Group, cfg: TentConfig) => {
    let canopyTexture: THREE.CanvasTexture | null = null;

    model.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      if (!(mesh.material instanceof THREE.MeshStandardMaterial)) return;

      const mat = mesh.material.clone();
      mesh.material = mat;
      const name = mesh.name.toLowerCase();

      if (name === 'mesh003') {
        if (!canopyTexture) {
          canopyTexture = buildCanopyTexture(cfg, () => {
            if (mat.map) mat.map.needsUpdate = true;
          });
        }
        mat.map = canopyTexture;
        mat.color.set('#ffffff');
        mat.needsUpdate = true;
      } else if (name === 'mesh003_1') {
        mat.map = null;
        mat.color.set(cfg.trimColor);
        mat.needsUpdate = true;
      } else if (name.includes('leg') || name.includes('mechanism')) {
        mat.map = null;
        mat.color.set(cfg.frameColor);
        mat.needsUpdate = true;
      }
    });
  };

  // load the selected tent model, center it, and fit the camera to it
  useEffect(() => {
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!scene || !camera || !controls) return;

    const loader = new GLTFLoader();
    loader.load(
      TENT_MODELS[config.size],
      (gltf) => {
        if (modelRef.current) {
          scene.remove(modelRef.current);
        }

        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        model.position.sub(center);

        const maxDim = Math.max(size.x, size.y, size.z);
        camera.position.set(maxDim * 1.2, maxDim * 0.8, maxDim * 1.5);
        controls.target.set(0, 0, 0);
        controls.update();

        applyConfigToModel(model, configRef.current);
        modelRef.current = model;
        scene.add(model);
      },
      undefined,
      (err) => console.error('Error loading GLB:', err)
    );
  }, [config.size]);

  useEffect(() => {
    if (modelRef.current) {
      applyConfigToModel(modelRef.current, config);
    }
  }, [config]);

  return <div ref={mountRef} style={{ width: '100%', height: '100%' }} />;
}