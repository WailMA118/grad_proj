import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { cn } from '../../utils/cn';

interface Brain3DProps {
  className?: string;
  autoRotate?: boolean;
  showControls?: boolean;
  onLoad?: () => void;
}

// The previous CDN URL (three.js examples/models/gltf/Brain.glb) does not exist (404).
// Put a .glb file in public/models/ and set its path here (e.g. '/models/brain.glb')
// to use a real model; with null the procedural brain below is rendered.
const BRAIN_MODEL_URL: string | null = null;

const fallbackBrainGeometry = () => {
  const group = new THREE.Group();
  
  const createHemisphere = (side: number) => {
    const geometry = new THREE.SphereGeometry(1.2, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2);
    const material = new THREE.MeshPhysicalMaterial({
      color: 0xf5f0e8,
      metalness: 0.05,
      roughness: 0.3,
      clearcoat: 0.3,
      clearcoatRoughness: 0.2,
      side: THREE.DoubleSide,
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.scale.x = 0.95;
    mesh.scale.y = 1.1;
    mesh.scale.z = 1.0;
    mesh.position.x = side * 0.15;
    return mesh;
  };

  const leftHemisphere = createHemisphere(-1);
  const rightHemisphere = createHemisphere(1);
  
  leftHemisphere.rotation.y = Math.PI;
  
  group.add(leftHemisphere);
  group.add(rightHemisphere);

  const cerebellumGeometry = new THREE.SphereGeometry(0.5, 16, 16);
  const cerebellumMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xe8e0d8,
    metalness: 0.05,
    roughness: 0.35,
    clearcoat: 0.2,
    clearcoatRoughness: 0.3,
  });
  const cerebellum = new THREE.Mesh(cerebellumGeometry, cerebellumMaterial);
  cerebellum.scale.set(0.8, 0.6, 0.7);
  cerebellum.position.set(0, -0.9, 1.1);
  cerebellum.rotation.x = -0.3;
  group.add(cerebellum);

  const brainstemGeometry = new THREE.CylinderGeometry(0.25, 0.35, 0.8, 16);
  const brainstemMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xe0d8d0,
    metalness: 0.05,
    roughness: 0.4,
  });
  const brainstem = new THREE.Mesh(brainstemGeometry, brainstemMaterial);
  brainstem.position.set(0, -1.1, 0.4);
  group.add(brainstem);

  const addGyri = (hemisphere: THREE.Mesh, side: number) => {
    const gyriCount = 8;
    for (let i = 0; i < gyriCount; i++) {
      const gyriGeometry = new THREE.TorusGeometry(
        0.85 + Math.random() * 0.15,
        0.03 + Math.random() * 0.02,
        8,
        32,
        Math.PI * 1.5
      );
      const gyriMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xf0ebe0,
        metalness: 0.05,
        roughness: 0.3,
        clearcoat: 0.2,
        clearcoatRoughness: 0.3,
      });
      const gyri = new THREE.Mesh(gyriGeometry, gyriMaterial);
      gyri.position.x = side * (0.15 + Math.random() * 0.05);
      gyri.position.y = -1 + (i / gyriCount) * 2 + Math.random() * 0.1;
      gyri.position.z = -0.5 + Math.random() * 1;
      gyri.rotation.x = Math.random() * 0.3 - 0.15;
      gyri.rotation.z = side * (Math.random() * 0.2 - 0.1);
      hemisphere.add(gyri);
    }
  };

  addGyri(leftHemisphere, -1);
  addGyri(rightHemisphere, 1);

  return group;
};

export function Brain3D({
  className,
  autoRotate = true,
  showControls = false,
  onLoad,
}: Brain3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const brainRef = useRef<THREE.Group | null>(null);
  const animationRef = useRef<number | undefined>(undefined);

  // Must run after mount (useEffect), not during render (useMemo): the container ref is
  // only attached after the first render, so a useMemo here never initialised the scene.
  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 4);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    rendererRef.current = renderer;

    container.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
    mainLight.position.set(3, 5, 4);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 1024;
    mainLight.shadow.mapSize.height = 1024;
    mainLight.shadow.camera.near = 0.5;
    mainLight.shadow.camera.far = 15;
    mainLight.shadow.camera.left = -4;
    mainLight.shadow.camera.right = 4;
    mainLight.shadow.camera.top = 4;
    mainLight.shadow.camera.bottom = -4;
    mainLight.shadow.bias = -0.001;
    scene.add(mainLight);

    const fillLight = new THREE.DirectionalLight(0xfff8f0, 0.5);
    fillLight.position.set(-3, 2, -3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfff0e0, 0.3);
    rimLight.position.set(0, -3, -5);
    scene.add(rimLight);

    const hemisphereLight = new THREE.HemisphereLight(0xffffee, 0x8888aa, 0.4);
    scene.add(hemisphereLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enablePan = false;
    controls.minDistance = 2.5;
    controls.maxDistance = 8;
    controls.minPolarAngle = 0.1;
    controls.maxPolarAngle = Math.PI - 0.1;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 0.3;
    controls.enableZoom = true;
    controls.zoomSpeed = 0.8;
    controls.enableRotate = true;
    controls.rotateSpeed = 0.7;
    if (!showControls) {
      controls.enableRotate = false;
      controls.enableZoom = false;
    }
    controlsRef.current = controls;

    const showProceduralBrain = () => {
      const brain = fallbackBrainGeometry();
      brainRef.current = brain;
      scene.add(brain);
      setLoading(false);
      onLoad?.();
    };

    const loadModel = async () => {
      if (!BRAIN_MODEL_URL) {
        showProceduralBrain();
        return;
      }
      try {
        const loader = new GLTFLoader();
        const gltf = await loader.loadAsync(BRAIN_MODEL_URL);
        const brain = gltf.scene;
        
        brain.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            if (child.material) {
              const materials = Array.isArray(child.material) ? child.material : [child.material];
              materials.forEach(mat => {
                if (mat instanceof THREE.MeshPhysicalMaterial) {
                  mat.metalness = 0.05;
                  mat.roughness = 0.3;
                  mat.clearcoat = 0.3;
                  mat.clearcoatRoughness = 0.2;
                }
              });
            }
          }
        });

        const box = new THREE.Box3().setFromObject(brain);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 2.5 / maxDim;
        brain.scale.setScalar(scale);
        brain.position.sub(center.clone().multiplyScalar(scale));
        
        brainRef.current = brain;
        scene.add(brain);
        
        setLoading(false);
        onLoad?.();
      } catch (err) {
        console.warn('Failed to load GLTF model, using procedural brain', err);
        showProceduralBrain();
      }
    };

    loadModel();

    const animate = () => {
      animationRef.current = requestAnimationFrame(animate);
      
      if (brainRef.current && autoRotate && !showControls) {
        brainRef.current.rotation.y += 0.0015;
      }
      
      controlsRef.current?.update();
      rendererRef.current?.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!containerRef.current || !cameraRef.current || !rendererRef.current) return;
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      cameraRef.current.aspect = width / height;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      controlsRef.current?.dispose();
      rendererRef.current?.dispose();
      sceneRef.current?.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach(m => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      container.removeChild(renderer.domElement);
    };
  }, [autoRotate, showControls, onLoad]);

  return (
    <div
      ref={containerRef}
      className={cn('relative w-full h-full min-h-[400px] bg-surface-50 rounded-2xl overflow-hidden', className)}
      style={{ width: '100%', height: '100%' }}
      role="img"
      aria-label={loading ? 'Loading 3D brain model' : 'Interactive 3D brain visualization. Drag to rotate, scroll to zoom.'}
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-surface-50 z-10">
          <div className="text-center">
            <div className="w-12 h-12 border-3 border-primary-500 border-t-transparent rounded-full animate-spin mb-4 mx-auto" />
            <p className="text-surface-600">Loading brain model...</p>
          </div>
        </div>
      )}
      <div className="absolute bottom-4 left-4 right-4 flex flex-col items-center gap-2 pointer-events-none">
        <p className="text-xs text-surface-500 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full">
          Drag to rotate • Scroll to zoom
        </p>
        {showControls && (
          <p className="text-xs text-surface-400 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full">
            Controls enabled
          </p>
        )}
      </div>
    </div>
  );
}

export function BrainHero({
  className,
  ...props
}: Brain3DProps & { className?: string }) {
  return (
    <div className={cn('relative w-full aspect-[4/3] max-w-xl mx-auto', className)}>
      <Brain3D
        {...props}
        autoRotate={true}
        showControls={false}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-surface-50/50 to-transparent pointer-events-none" />
      <div className="absolute bottom-0 left-0 right-0 p-6 pointer-events-none">
        <div className="max-w-md mx-auto text-center">
          <p className="text-sm text-surface-500">
            Interactive 3D brain model • Drag to explore
          </p>
        </div>
      </div>
    </div>
  );
}