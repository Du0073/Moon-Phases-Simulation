
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, Stars, OrbitControls, useTexture, Line, Trail, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { 
  EARTH_RADIUS, 
  MOON_RADIUS, 
  MOON_DISTANCE, 
  EARTH_AXIAL_TILT, 
  MOON_ORBITAL_INCLINATION, 
  BASE_ORBIT_SPEED, 
  EARTH_ROTATION_SPEED,
  TEXTURES
} from '../constants';

interface Simulation3DProps {
  isPaused: boolean;
  speedMultiplier: number;
  onPhaseUpdate: (illumination: number, isWaxing: boolean) => void;
}

const Simulation3D: React.FC<Simulation3DProps> = ({ isPaused, speedMultiplier, onPhaseUpdate }) => {
  const earthRef = useRef<THREE.Mesh>(null!);
  const cloudsRef = useRef<THREE.Mesh>(null!);
  const moonPivotRef = useRef<THREE.Group>(null!);
  const moonRef = useRef<THREE.Mesh>(null!);
  const sunLightRef = useRef<THREE.DirectionalLight>(null!);

  const [earthMap, earthSpecular, earthClouds, moonMap] = useTexture([
    TEXTURES.EARTH,
    TEXTURES.EARTH_SPECULAR,
    TEXTURES.EARTH_CLOUDS,
    TEXTURES.MOON
  ]);

  const orbitPoints = useMemo(() => {
    const points = [];
    for (let i = 0; i <= 64; i++) {
      const angle = (i / 64) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(angle) * MOON_DISTANCE, 0, Math.sin(angle) * MOON_DISTANCE));
    }
    return points;
  }, []);

  const sunPosition = useMemo(() => new THREE.Vector3(150, 0, 100), []);

  useFrame((state, delta) => {
    if (isPaused) return;

    const frameSpeed = delta * speedMultiplier;

    // Earth Rotation
    earthRef.current.rotation.y += EARTH_ROTATION_SPEED * frameSpeed;
    cloudsRef.current.rotation.y += EARTH_ROTATION_SPEED * 1.1 * frameSpeed;

    // Moon Orbit
    moonPivotRef.current.rotation.y += BASE_ORBIT_SPEED * frameSpeed;
    
    // Moon is tidally locked (roughly)
    moonRef.current.rotation.y = moonPivotRef.current.rotation.y;

    // Calculate phase data for UI
    const moonWorldPos = new THREE.Vector3();
    moonRef.current.getWorldPosition(moonWorldPos);
    
    const moonDir = moonWorldPos.clone().normalize();
    const sunDir = sunPosition.clone().normalize();
    
    const elongation = moonDir.angleTo(sunDir);
    const illumination = (1 - Math.cos(elongation)) / 2;
    
    const crossY = new THREE.Vector3().crossVectors(sunDir, moonDir).y;
    const isWaxing = crossY < 0;

    onPhaseUpdate(illumination, isWaxing);
  });

  return (
    <>
      <color attach="background" args={['#000005']} />
      
      {/* Lights */}
      <ambientLight intensity={0.1} />
      <directionalLight 
        ref={sunLightRef}
        position={sunPosition} 
        intensity={2.5} 
        castShadow 
        shadow-mapSize={[2048, 2048]}
      />
      <pointLight position={sunPosition} intensity={2} color="#fff6e0" />

      {/* Earth System */}
      <group rotation={[0, 0, EARTH_AXIAL_TILT]}>
        <Sphere ref={earthRef} args={[EARTH_RADIUS, 64, 64]} receiveShadow castShadow>
          <meshPhongMaterial 
            map={earthMap} 
            specularMap={earthSpecular} 
            shininess={10} 
          />
        </Sphere>
        <Sphere ref={cloudsRef} args={[EARTH_RADIUS + 0.1, 64, 64]} transparent opacity={0.4}>
          <meshStandardMaterial map={earthClouds} transparent depthWrite={false} />
        </Sphere>
        
        {/* Rotation Axis Line */}
        <Line 
          points={[[0, -EARTH_RADIUS * 1.5, 0], [0, EARTH_RADIUS * 1.5, 0]]} 
          color="red" 
          lineWidth={1} 
          transparent 
          opacity={0.3} 
        />
      </group>

      {/* Moon System */}
      <group rotation={[0, 0, MOON_ORBITAL_INCLINATION]}>
        {/* Orbital Path */}
        <Line points={orbitPoints} color="#ffff00" lineWidth={0.5} transparent opacity={0.2} />
        
        <group ref={moonPivotRef}>
          <Trail width={2} length={10} color="#666" attenuation={(t) => t}>
            <Sphere ref={moonRef} position={[MOON_DISTANCE, 0, 0]} args={[MOON_RADIUS, 32, 32]} castShadow receiveShadow>
              <meshStandardMaterial map={moonMap} roughness={1} />
            </Sphere>
          </Trail>
        </group>
      </group>

      {/* Sun Representation */}
      <Sphere position={sunPosition.clone().multiplyScalar(1.1)} args={[5, 16, 16]}>
        <meshBasicMaterial color="#ffffaa" />
      </Sphere>

      {/* Scenery */}
      <Stars radius={300} depth={60} count={20000} factor={7} saturation={0} fade speed={1} />
      <gridHelper args={[200, 20, 0x222222, 0x111111]} position={[0, -20, 0]} />

      <OrbitControls 
        enablePan={false} 
        minDistance={20} 
        maxDistance={200} 
        makeDefault 
      />
    </>
  );
};

export default Simulation3D;
