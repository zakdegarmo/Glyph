
/// <reference types="@react-three/fiber" />
import React, { Suspense, useMemo, useEffect, useRef, useState } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, Center, Environment, PointerLockControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { createNoise2D, createNoise3D } from 'simplex-noise';
import { CrosshairIcon, OrbitIcon, ResetCameraIcon, ZoomInIcon, ZoomOutIcon } from './icons';
import type { GeneratedData } from '../types';
import type { GenerationMode } from '../App';

export type CameraMode = 'orbit' | 'fly';

interface GridSettings {
    noiseScale: number;
    noiseInfluence: number;
    seed: number;
}
interface WireframeMeshProps {
  geometry: THREE.BufferGeometry;
  modelRef: React.RefObject<THREE.Group>;
}

const SolidAndWireframeMesh: React.FC<{geometry: THREE.BufferGeometry}> = ({ geometry }) => {
    const wireframeMaterial = useMemo(() => new THREE.MeshStandardMaterial({
        color: '#A0E9FF',
        wireframe: true,
        roughness: 0.5,
        metalness: 0.5,
    }), []);

    const solidMaterial = useMemo(() => new THREE.MeshStandardMaterial({
        color: '#00A9FF',
        roughness: 0.2,
        metalness: 0.8,
        transparent: true,
        opacity: 0.15,
    }), []);

    // Flip geometry for rendering if needed, as it's handled differently here
    const displayGeometry = useMemo(() => {
        const g = geometry.clone();
        g.scale(1, -1, 1);
        g.center();
        g.computeVertexNormals();
        return g;
    }, [geometry])

    return (
        <group>
            <mesh geometry={displayGeometry} material={solidMaterial} />
            <mesh geometry={displayGeometry} material={wireframeMaterial} scale={1.001} />
        </group>
    );
};

const WireframeMesh: React.FC<WireframeMeshProps> = ({ geometry, modelRef }) => {
  if (!geometry) return null;

  return (
    <Center ref={modelRef}>
      <SolidAndWireframeMesh geometry={geometry} />
    </Center>
  );
};

const GenerativeGrid: React.FC<{ geometry: THREE.BufferGeometry; settings: GridSettings; modelRef: React.RefObject<THREE.Group>; }> = ({ geometry, settings, modelRef }) => {
    const { noiseScale, noiseInfluence, seed } = settings;
    
    const instances = useMemo(() => {
        const noise2D = createNoise2D(() => seed);
        const temp: { position: [number, number, number]; rotation: [number, number, number] }[] = [];
        const gridSize = 3; 
        const spacing = 150; 

        for (let x = 0; x < gridSize; x++) {
            for (let y = 0; y < gridSize; y++) {
                const i = x - Math.floor(gridSize / 2);
                const j = y - Math.floor(gridSize / 2);
                
                const noiseVal = noise2D(i * noiseScale, j * noiseScale); // Value from -1 to 1

                const rotationZ = noiseVal * Math.PI * noiseInfluence;
                const positionZ = noiseVal * 50 * noiseInfluence;

                temp.push({
                    position: [i * spacing, j * spacing, positionZ],
                    rotation: [0, 0, rotationZ],
                });
            }
        }
        return temp;
    }, [geometry, noiseScale, noiseInfluence, seed]);

    if (!geometry) return null;

    return (
        <group ref={modelRef}>
            {instances.map((props, i) => (
                <group key={i} position={props.position} rotation={props.rotation}>
                    <SolidAndWireframeMesh geometry={geometry} />
                </group>
            ))}
        </group>
    );
};

const LandscapeScene: React.FC<{ geometries: THREE.BufferGeometry[]; settings: GridSettings; modelRef: React.RefObject<THREE.Group>}> = ({ geometries, settings, modelRef }) => {
    const { noiseScale, noiseInfluence, seed } = settings;

    const instances = useMemo(() => {
        const noise3D = createNoise3D(() => seed);
        return geometries.map((geo, i) => {
            const nScale = noiseScale * 10;
            const nInfluence = noiseInfluence * 200;

            const posX = noise3D(i * nScale, 0, 0) * nInfluence;
            const posY = noise3D(0, i * nScale, 0) * nInfluence;
            const posZ = noise3D(0, 0, i * nScale) * nInfluence / 2;
            
            const rotX = noise3D(i * nScale, 10, 10) * Math.PI * noiseInfluence;
            const rotY = noise3D(10, i * nScale, 10) * Math.PI * noiseInfluence;
            const rotZ = noise3D(10, 10, i * nScale) * Math.PI * noiseInfluence;

            const scaleNoise = (noise3D(i * nScale, 20, 20) + 1) / 2; // 0 to 1
            const scale = 0.5 + scaleNoise * 1.5 * noiseInfluence;


            return {
                position: [posX, posY, posZ] as [number, number, number],
                rotation: [rotX, rotY, rotZ] as [number, number, number],
                scale: [scale, scale, scale] as [number, number, number],
                geometry: geo
            };
        });

    }, [geometries, noiseScale, noiseInfluence, seed]);

    return (
        <group ref={modelRef}>
            {instances.map((props, i) => (
                <group key={i} position={props.position} rotation={props.rotation} scale={props.scale}>
                    <SolidAndWireframeMesh geometry={props.geometry} />
                </group>
            ))}
        </group>
    )

};


function CameraRig() {
  const { camera, scene } = useThree();
  useEffect(() => {
      if (!(camera instanceof THREE.PerspectiveCamera) || scene.children.length < 3) {
        return;
      }

      // Find the group that contains the model(s)
      const modelGroup = scene.children.find(child => child.type === 'Group' && child.children.length > 0);
      if (!modelGroup) return;

      const box = new THREE.Box3().setFromObject(modelGroup);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      const fov = camera.fov * (Math.PI / 180);
      let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));
      cameraZ *= 1.5; // Zoom out a bit
      
      camera.position.z = Math.max(cameraZ, 200); // Ensure camera is not too close
      camera.lookAt(center);
      camera.updateProjectionMatrix();

  }, [camera, scene, scene.children]);

  return null;
}

const CameraControlsUI: React.FC<{ controlsRef: React.RefObject<OrbitControlsImpl> }> = ({ controlsRef }) => {
    const handleZoom = (factor: number) => {
        const controls = controlsRef.current;
        if (!controls) return;
        controls.dollyIn(factor);
        controls.update();
    };

    const handleReset = () => {
        controlsRef.current?.reset();
    };

    return (
        <div className="absolute bottom-4 right-4 z-10 flex flex-col space-y-2">
            <button
                onClick={() => handleZoom(1.2)}
                className="w-10 h-10 bg-bg-light/50 backdrop-blur-sm border border-gray-600/50 rounded-full flex items-center justify-center text-white hover:bg-bg-light/80 transition-colors"
                title="Zoom In (+)"
                aria-label="Zoom In"
            >
                <ZoomInIcon />
            </button>
            <button
                onClick={() => handleZoom(0.8)}
                className="w-10 h-10 bg-bg-light/50 backdrop-blur-sm border border-gray-600/50 rounded-full flex items-center justify-center text-white hover:bg-bg-light/80 transition-colors"
                title="Zoom Out (-)"
                aria-label="Zoom Out"
            >
                <ZoomOutIcon />
            </button>
            <button
                onClick={handleReset}
                className="w-10 h-10 bg-bg-light/50 backdrop-blur-sm border border-gray-600/50 rounded-full flex items-center justify-center text-white hover:bg-bg-light/80 transition-colors"
                title="Reset View (R)"
                aria-label="Reset View"
            >
                <ResetCameraIcon />
            </button>
        </div>
    );
};

const useWASDControls = () => {
  const keys = useRef({ w: false, s: false, a: false, d: false, r: false, f: false, q: false, e: false });

  useEffect(() => {
    const onKey = (e: KeyboardEvent, isDown: boolean) => {
        switch (e.code) {
            case 'KeyW': keys.current.w = isDown; break;
            case 'KeyS': keys.current.s = isDown; break;
            case 'KeyA': keys.current.a = isDown; break;
            case 'KeyD': keys.current.d = isDown; break;
            case 'KeyR': keys.current.r = isDown; break;
            case 'KeyF': keys.current.f = isDown; break;
            case 'KeyQ': keys.current.q = isDown; break;
            case 'KeyE': keys.current.e = isDown; break;
        }
    };
    const onKeyDown = (e: KeyboardEvent) => onKey(e, true);
    const onKeyUp = (e: KeyboardEvent) => onKey(e, false);
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  return keys;
};

const FlyControlsUI = () => (
    <div className="absolute inset-0 bg-bg-dark/70 flex flex-col items-center justify-center text-white pointer-events-none z-20">
        <div className="bg-bg-light p-8 rounded-lg pointer-events-auto text-center shadow-2xl border border-gray-700/50">
            <h3 className="text-xl font-bold mb-2 text-brand-primary">Free Roam Mode</h3>
            <p className="mb-4">Click to control the camera.</p>
            <div className="text-left text-sm space-y-1 text-base-300">
                <p><kbd className="inline-block text-center w-6 mr-2 px-1.5 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded-md">W</kbd> / <kbd className="inline-block text-center w-6 mr-2 px-1.5 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded-md">A</kbd> / <kbd className="inline-block text-center w-6 mr-2 px-1.5 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded-md">S</kbd> / <kbd className="inline-block text-center w-6 mr-2 px-1.5 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded-md">D</kbd> - Move</p>
                <p><kbd className="inline-block text-center w-6 mr-2 px-1.5 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded-md">R</kbd> / <kbd className="inline-block text-center w-6 mr-2 px-1.5 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded-md">F</kbd> - Up / Down</p>
                <p><kbd className="inline-block text-center w-6 mr-2 px-1.5 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded-md">Q</kbd> / <kbd className="inline-block text-center w-6 mr-2 px-1.5 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded-md">E</kbd> - Roll Left / Right</p>
                <p><kbd className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded-md mr-2">Mouse</kbd> - Look</p>
                <p><kbd className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded-md mr-2">Esc</kbd> - Release Cursor</p>
            </div>
        </div>
    </div>
);

const FlyControlsLogic: React.FC<{
  isLocked: boolean;
  onLock: () => void;
  onUnlock: () => void;
}> = ({ isLocked, onLock, onUnlock }) => {
  const keys = useWASDControls();
  const { camera } = useThree();

  const moveSpeed = 50;
  const rollSpeed = Math.PI / 4; 

  useFrame((state, delta) => {
    if (!isLocked) return;

    const { w, s, a, d, r, f, q, e } = keys.current;
    
    const moveDirection = new THREE.Vector3();
    camera.getWorldDirection(moveDirection);

    const rightDirection = new THREE.Vector3().crossVectors(camera.up, moveDirection).normalize();
    
    const forwardVelocity = (Number(w) - Number(s)) * moveSpeed * delta;
    const rightVelocity = (Number(a) - Number(d)) * moveSpeed * delta;
    const upVelocity = (Number(r) - Number(f)) * moveSpeed * delta;
    const rollVelocity = (Number(q) - Number(e)) * rollSpeed * delta;
    
    camera.position.addScaledVector(moveDirection, forwardVelocity);
    camera.position.addScaledVector(rightDirection, rightVelocity);
    camera.position.y += upVelocity;

    if (rollVelocity !== 0) {
      camera.rotateOnAxis(moveDirection, rollVelocity);
    }
  });

  return <PointerLockControls onLock={onLock} onUnlock={onUnlock} />;
};

const CameraModeToggle: React.FC<{
  mode: CameraMode;
  setMode: (mode: CameraMode) => void;
}> = ({ mode, setMode }) => {
    return (
        <div className="absolute top-4 right-4 z-10 flex space-x-1 bg-bg-light/50 backdrop-blur-sm border border-gray-600/50 rounded-full p-1">
            <button
                onClick={() => setMode('orbit')}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${mode === 'orbit' ? 'bg-brand-primary text-bg-dark' : 'text-white hover:bg-bg-light/80'}`}
                title="Orbit Controls"
                aria-label="Orbit Controls"
            >
                <OrbitIcon />
            </button>
            <button
                onClick={() => setMode('fly')}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${mode === 'fly' ? 'bg-brand-primary text-bg-dark' : 'text-white hover:bg-bg-light/80'}`}
                title="Free Roam Controls (WASD)"
                aria-label="Free Roam Controls"
            >
                <CrosshairIcon />
            </button>
        </div>
    );
};

interface Viewer3DProps {
  generatedData: GeneratedData | null;
  modelRef: React.RefObject<THREE.Group>;
  cameraMode: CameraMode;
  setCameraMode: (mode: CameraMode) => void;
  generationMode: GenerationMode;
  gridSettings: GridSettings;
}

export const Viewer3D: React.FC<Viewer3DProps> = ({ generatedData, modelRef, cameraMode, setCameraMode, generationMode, gridSettings }) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const [isFlyControlsLocked, setIsFlyControlsLocked] = useState(false);
  const geometry = generatedData?.geometry;

  useEffect(() => {
    // Reset lock state when not in fly mode to ensure UI shows on next entry
    if (cameraMode !== 'fly') {
        setIsFlyControlsLocked(false);
    }
  }, [cameraMode]);

  useEffect(() => {
    if (cameraMode !== 'orbit') return;

    const handleKeyDown = (event: KeyboardEvent) => {
        if (!controlsRef.current) return;

        switch (event.key) {
            case '+':
            case '=':
            case 'ArrowUp':
                controlsRef.current.dollyIn(1.1);
                break;
            case '-':
            case '_':
            case 'ArrowDown':
                controlsRef.current.dollyOut(1.1);
                break;
            case 'r':
            case 'R':
                controlsRef.current.reset();
                break;
            default:
                return;
        }
        controlsRef.current.update();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
        window.removeEventListener('keydown', handleKeyDown);
    };
  }, [cameraMode]);

  const renderContent = () => {
    if (!geometry) return null;

    if (generationMode === 'landscape' && Array.isArray(geometry)) {
        return <LandscapeScene geometries={geometry} settings={gridSettings} modelRef={modelRef} />;
    }
    
    if (generationMode === 'grid' && geometry instanceof THREE.BufferGeometry) {
        return <GenerativeGrid geometry={geometry} settings={gridSettings} modelRef={modelRef} />;
    }
    
    if (generationMode === 'single' && geometry instanceof THREE.BufferGeometry) {
        return <WireframeMesh geometry={geometry} modelRef={modelRef} />;
    }

    return null;
  };

  return (
    <div className="w-full h-full relative">
        <Canvas camera={{ position: [0, 0, 100], fov: 50 }}>
          <Suspense fallback={null}>
              <Environment preset="city" />
              <ambientLight intensity={0.8} />
              <directionalLight position={[10, 10, 5]} intensity={1.5} />
              
              {renderContent()}
              
              {cameraMode === 'orbit' ? (
                <>
                  <OrbitControls ref={controlsRef} enableZoom={true} enablePan={true} />
                  {geometry && <CameraRig />}
                </>
              ) : (
                <FlyControlsLogic
                    isLocked={isFlyControlsLocked}
                    onLock={() => setIsFlyControlsLocked(true)}
                    onUnlock={() => setIsFlyControlsLocked(false)}
                />
              )}
          </Suspense>
        </Canvas>
        <CameraModeToggle mode={cameraMode} setMode={setCameraMode} />
        {cameraMode === 'orbit' && <CameraControlsUI controlsRef={controlsRef} />}
        {cameraMode === 'fly' && !isFlyControlsLocked && <FlyControlsUI />}
    </div>
  );
};
