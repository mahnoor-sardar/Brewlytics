import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw } from 'lucide-react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { formatHour, formatPkrCompact } from '../utils/formatters';
import type { HourlySaleItem, LocationItem } from '../types';

interface CoffeeMachine3DProps {
  selectedLocation: LocationItem | null;
  peakHourItem: HourlySaleItem | null;
  totalRecords: number;
  currency: string;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
  onCycleCity: (dir: 1 | -1) => void;
}

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center p-6 text-center text-xs text-[#B9AA96]">
          WebGL context unavailable in this browser session. Please enable hardware acceleration to view the interactive 3D espresso machine.
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Instanced 3D roasted coffee beans packed inside the borosilicate glass hopper
 */
function CoffeeBeansInHopper({
  position,
  radiusBottom,
  radiusTop,
  height,
  count = 175,
}: {
  position: [number, number, number];
  radiusBottom: number;
  radiusTop: number;
  height: number;
  count?: number;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const { matrices, colors } = useMemo(() => {
    const mats: THREE.Matrix4[] = [];
    const cols: THREE.Color[] = [];
    const dummy = new THREE.Object3D();
    const palette = [
      new THREE.Color('#2d1b11'),
      new THREE.Color('#3b2416'),
      new THREE.Color('#4a2d1b'),
      new THREE.Color('#5a3922'),
      new THREE.Color('#25150d'),
      new THREE.Color('#6b462a'),
    ];

    // Deterministic pseudo-random generator for stable bean placement
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      const t = rand();
      const y = (t - 0.5) * height;
      const maxR = THREE.MathUtils.lerp(radiusBottom, radiusTop, t) - 0.045;
      const r = Math.sqrt(rand()) * Math.max(0.02, maxR);
      const angle = rand() * Math.PI * 2;

      dummy.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      const s = 0.85 + rand() * 0.35;
      dummy.scale.set(0.052 * s, 0.036 * s, 0.068 * s);
      dummy.updateMatrix();
      mats.push(dummy.matrix.clone());
      cols.push(palette[Math.floor(rand() * palette.length)]);
    }

    return { matrices: mats, colors: cols };
  }, [count, height, radiusBottom, radiusTop]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < matrices.length; i++) {
      mesh.setMatrixAt(i, matrices[i]);
      mesh.setColorAt(i, colors[i]);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [matrices, colors]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, count]}
      position={position}
      castShadow
      receiveShadow
    >
      <sphereGeometry args={[1, 10, 8]} />
      <meshStandardMaterial roughness={0.48} metalness={0.08} />
    </instancedMesh>
  );
}

/**
 * Animated subtle espresso stream & gentle rising steam wisps
 */
function ExtractionEffects() {
  const streamLeftRef = useRef<THREE.Mesh>(null);
  const streamRightRef = useRef<THREE.Mesh>(null);
  const cremaRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const pulse = 0.92 + Math.sin(t * 7.5) * 0.08;
    if (streamLeftRef.current) {
      streamLeftRef.current.scale.set(pulse, 1, pulse);
    }
    if (streamRightRef.current) {
      streamRightRef.current.scale.set(pulse, 1, pulse);
    }
    if (cremaRef.current) {
      cremaRef.current.position.y = -0.985 + Math.sin(t * 2.2) * 0.004;
    }
  });

  return (
    <group>
      {/* Twin golden-espresso extraction streams from portafilter spouts into cup */}
      <mesh ref={streamLeftRef} position={[-0.08, -0.68, 0.34]}>
        <cylinderGeometry args={[0.011, 0.007, 0.56, 12]} />
        <meshPhysicalMaterial
          color="#6d3a1b"
          emissive="#4a230b"
          emissiveIntensity={0.45}
          roughness={0.12}
          metalness={0.05}
          clearcoat={1}
        />
      </mesh>
      <mesh ref={streamRightRef} position={[0.08, -0.68, 0.34]}>
        <cylinderGeometry args={[0.011, 0.007, 0.56, 12]} />
        <meshPhysicalMaterial
          color="#6d3a1b"
          emissive="#4a230b"
          emissiveIntensity={0.45}
          roughness={0.12}
          metalness={0.05}
          clearcoat={1}
        />
      </mesh>

      {/* Rich espresso liquid inside cup */}
      <mesh position={[0, -1.16, 0.34]}>
        <cylinderGeometry args={[0.255, 0.215, 0.34, 32]} />
        <meshPhysicalMaterial
          color="#1d0d06"
          roughness={0.18}
          metalness={0.05}
          clearcoat={0.8}
        />
      </mesh>

      {/* Golden-hazelnut crema cap */}
      <mesh ref={cremaRef} position={[0, -0.985, 0.34]}>
        <cylinderGeometry args={[0.258, 0.254, 0.04, 32]} />
        <meshStandardMaterial
          color="#b87c44"
          roughness={0.45}
          metalness={0.05}
          emissive="#3b200a"
          emissiveIntensity={0.22}
        />
      </mesh>
    </group>
  );
}

/**
 * Procedural luxury artisan espresso machine built with Three.js geometry and PBR materials.
 * Combines sculptural dark-obsidian + mirror-chrome + brushed-brass espresso architecture
 * inspired by the AURA ROAST hero silhouette with a transparent glass hopper, visible beans,
 * twin-spout portafilter, steam wand, pressure gauge, drip tray, and glass espresso cup.
 */
function ArtisanEspressoMachine() {
  const groupRef = useRef<THREE.Group>(null);

  // Subtle vertical breathing float to keep scene alive without distraction
  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(clock.getElapsedTime() * 0.9) * 0.018;
    }
  });

  // Reusable luxury PBR materials with luminous brushed-gunmetal & warm chrome contrast
  const materials = useMemo(() => {
    return {
      darkSteel: new THREE.MeshStandardMaterial({
        color: '#3f3832',
        metalness: 0.72,
        roughness: 0.26,
      }),
      matteBody: new THREE.MeshStandardMaterial({
        color: '#2d2722',
        metalness: 0.58,
        roughness: 0.36,
      }),
      chrome: new THREE.MeshStandardMaterial({
        color: '#efeae2',
        metalness: 0.94,
        roughness: 0.1,
      }),
      brushedBrass: new THREE.MeshStandardMaterial({
        color: '#d2b074',
        metalness: 0.86,
        roughness: 0.22,
      }),
      warmCopper: new THREE.MeshStandardMaterial({
        color: '#b48258',
        metalness: 0.82,
        roughness: 0.26,
      }),
      walnutWood: new THREE.MeshStandardMaterial({
        color: '#543927',
        metalness: 0.1,
        roughness: 0.55,
      }),
      borosilicateGlass: new THREE.MeshPhysicalMaterial({
        color: '#faf4ea',
        metalness: 0.0,
        roughness: 0.05,
        transmission: 0.86,
        transparent: true,
        opacity: 1,
        ior: 1.48,
        thickness: 0.16,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
      }),
    };
  }, []);

  // Slats for stainless steel drip tray grille
  const traySlats = useMemo(() => [-0.46, -0.34, -0.22, -0.1, 0.02, 0.14, 0.26, 0.38, 0.5], []);

  return (
    <group ref={groupRef} position={[0, -0.28, 0]} scale={0.82}>
      {/* ==================== 1. PEDESTAL BASE & DRIP TRAY ==================== */}
      {/* Sculpted dark walnut oval/circular platform base */}
      <mesh position={[0, -1.58, 0.05]} material={materials.walnutWood} castShadow receiveShadow>
        <cylinderGeometry args={[1.08, 1.15, 0.14, 48]} />
      </mesh>
      {/* Brushed brass base trim ring */}
      <mesh position={[0, -1.5, 0.05]} material={materials.brushedBrass} castShadow>
        <cylinderGeometry args={[1.05, 1.08, 0.035, 48]} />
      </mesh>
      {/* Obsidian steel lower chassis deck */}
      <mesh position={[0, -1.42, 0.06]} material={materials.darkSteel} castShadow receiveShadow>
        <cylinderGeometry args={[0.98, 1.03, 0.14, 48]} />
      </mesh>

      {/* Front Stainless Drip Tray Box */}
      <mesh position={[0, -1.42, 0.42]} material={materials.chrome} castShadow receiveShadow>
        <boxGeometry args={[1.28, 0.13, 0.72]} />
      </mesh>
      {/* Drip Tray Top Matte Dark Interior Basin */}
      <mesh position={[0, -1.352, 0.43]} material={materials.matteBody} receiveShadow>
        <boxGeometry args={[1.18, 0.02, 0.62]} />
      </mesh>
      {/* Brushed Chrome Drip Tray Grate Slats */}
      {traySlats.map((xPos, idx) => (
        <mesh
          key={idx}
          position={[xPos, -1.338, 0.43]}
          material={materials.chrome}
          receiveShadow
        >
          <boxGeometry args={[0.045, 0.015, 0.58]} />
        </mesh>
      ))}
      {/* Front Brass Drip Tray Lip Accent */}
      <mesh position={[0, -1.37, 0.785]} material={materials.brushedBrass}>
        <boxGeometry args={[1.16, 0.028, 0.02]} />
      </mesh>

      {/* ==================== 2. MAIN VERTICAL ESPRESSO BODY ==================== */}
      {/* Rear Boiler Column (Brushed Gunmetal + Brass Rear Accent Panel for 360° visual richness) */}
      <mesh position={[0, -0.35, -0.36]} material={materials.darkSteel} castShadow receiveShadow>
        <boxGeometry args={[1.22, 2.02, 0.88]} />
      </mesh>
      {/* Rear Brushed Brass Nameplate & Vent Louvers so rotating 180° stays detailed */}
      <mesh position={[0, -0.1, -0.81]} material={materials.brushedBrass}>
        <boxGeometry args={[0.76, 0.26, 0.025]} />
      </mesh>
      <mesh position={[0, -0.58, -0.81]} material={materials.chrome}>
        <boxGeometry args={[0.88, 0.04, 0.02]} />
      </mesh>
      <mesh position={[0, -0.72, -0.81]} material={materials.chrome}>
        <boxGeometry args={[0.88, 0.04, 0.02]} />
      </mesh>
      <mesh position={[0, -0.86, -0.81]} material={materials.chrome}>
        <boxGeometry args={[0.88, 0.04, 0.02]} />
      </mesh>
      {/* Sculpted Cylindrical Chrome Boiler Core protruding from back/top */}
      <mesh position={[0, -0.25, -0.38]} material={materials.chrome} castShadow receiveShadow>
        <cylinderGeometry args={[0.56, 0.58, 2.12, 40]} />
      </mesh>
      {/* Upper Dark Obsidian Group Housing Collar (matches AURA ROAST dark band) */}
      <mesh position={[0, 0.52, -0.02]} material={materials.matteBody} castShadow receiveShadow>
        <cylinderGeometry args={[0.66, 0.68, 0.52, 40]} />
      </mesh>
      {/* Warm Brushed Brass Accent Rings framing the upper head */}
      <mesh position={[0, 0.78, -0.02]} material={materials.brushedBrass} castShadow>
        <cylinderGeometry args={[0.675, 0.675, 0.04, 48]} />
      </mesh>
      <mesh position={[0, 0.25, -0.02]} material={materials.brushedBrass} castShadow>
        <cylinderGeometry args={[0.69, 0.69, 0.04, 48]} />
      </mesh>

      {/* Front Polished Chrome Splashback Shield */}
      <mesh position={[0, -0.58, 0.06]} material={materials.chrome} receiveShadow>
        <boxGeometry args={[1.04, 1.5, 0.06]} />
      </mesh>
      {/* Side Chamfered Brass Pillars */}
      <mesh position={[-0.6, -0.45, 0.04]} material={materials.brushedBrass} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 1.84, 20]} />
      </mesh>
      <mesh position={[0.6, -0.45, 0.04]} material={materials.brushedBrass} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 1.84, 20]} />
      </mesh>

      {/* ==================== 3. UPPER CHROME CHIMNEY & GLASS BREW CHAMBER ==================== */}
      {/* Mirror Chrome Vertical Chimney Tower (signature silhouette element) */}
      <mesh position={[0, 1.48, -0.18]} material={materials.chrome} castShadow>
        <cylinderGeometry args={[0.16, 0.18, 1.24, 32]} />
      </mesh>
      {/* Chimney Top Dark Cap & Brass Ring */}
      <mesh position={[0, 2.12, -0.18]} material={materials.matteBody} castShadow>
        <cylinderGeometry args={[0.19, 0.19, 0.08, 32]} />
      </mesh>
      <mesh position={[0, 2.07, -0.18]} material={materials.brushedBrass}>
        <cylinderGeometry args={[0.195, 0.195, 0.025, 32]} />
      </mesh>

      {/* Cup Warmer Rail on Top Deck */}
      <mesh position={[0, 0.94, -0.18]} rotation={[Math.PI / 2, 0, 0]} material={materials.brushedBrass}>
        <torusGeometry args={[0.58, 0.018, 12, 48]} />
      </mesh>

      {/* ==================== 4. TRANSPARENT GLASS COFFEE BEAN HOPPER + VISIBLE BEANS ==================== */}
      <group position={[-0.58, 1.24, 0.16]}>
        {/* Brass Hopper Collar Base */}
        <mesh position={[0, -0.42, 0]} material={materials.brushedBrass} castShadow>
          <cylinderGeometry args={[0.24, 0.19, 0.14, 32]} />
        </mesh>
        {/* Chrome Hopper Gate Valve */}
        <mesh position={[0, -0.46, 0.2]} rotation={[Math.PI / 2, 0, 0]} material={materials.chrome}>
          <cylinderGeometry args={[0.028, 0.028, 0.14, 16]} />
        </mesh>
        {/* Transparent Borosilicate Glass Bean Hopper Funnel */}
        <mesh position={[0, 0.06, 0]} material={materials.borosilicateGlass} castShadow>
          <cylinderGeometry args={[0.37, 0.22, 0.86, 36, 1, true]} />
        </mesh>
        {/* Inner glass bottom cone */}
        <mesh position={[0, -0.35, 0]} material={materials.borosilicateGlass}>
          <cylinderGeometry args={[0.21, 0.12, 0.06, 32]} />
        </mesh>
        {/* Visible 3D Roasted Coffee Beans Inside the Glass Hopper */}
        <CoffeeBeansInHopper
          position={[0, -0.02, 0]}
          radiusBottom={0.21}
          radiusTop={0.33}
          height={0.58}
          count={180}
        />
        {/* Brushed Steel & Walnut Hopper Lid */}
        <mesh position={[0, 0.51, 0]} material={materials.darkSteel} castShadow>
          <cylinderGeometry args={[0.39, 0.38, 0.06, 36]} />
        </mesh>
        <mesh position={[0, 0.56, 0]} material={materials.brushedBrass}>
          <cylinderGeometry args={[0.09, 0.12, 0.06, 24]} />
        </mesh>
      </group>

      {/* ==================== 5. PRESSURE GAUGE & CONTROL DIALS ==================== */}
      {/* Analog Espresso Bar Pressure Gauge on Front Upper Collar */}
      <group position={[0, 0.52, 0.65]}>
        {/* Brass Bezel */}
        <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.brushedBrass} castShadow>
          <cylinderGeometry args={[0.17, 0.18, 0.08, 32]} />
        </mesh>
        {/* Warm Cream Vintage Gauge Face */}
        <mesh position={[0, 0, 0.042]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.145, 0.145, 0.01, 32]} />
          <meshStandardMaterial color="#e8dcc8" roughness={0.55} metalness={0.05} />
        </mesh>
        {/* Gauge Needle (pointing to 9 bar optimal extraction) */}
        <mesh position={[0.03, 0.03, 0.052]} rotation={[0, 0, -0.68]}>
          <boxGeometry args={[0.014, 0.11, 0.008]} />
          <meshStandardMaterial color="#8c2d19" roughness={0.4} />
        </mesh>
        {/* Center brass pin */}
        <mesh position={[0, 0, 0.055]} rotation={[Math.PI / 2, 0, 0]} material={materials.brushedBrass}>
          <cylinderGeometry args={[0.018, 0.018, 0.012, 16]} />
        </mesh>
      </group>

      {/* Left & Right Rotary Extraction Switches */}
      <group position={[-0.36, 0.52, 0.56]} rotation={[0, -0.45, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.chrome}>
          <cylinderGeometry args={[0.065, 0.075, 0.09, 24]} />
        </mesh>
        <mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]} material={materials.walnutWood}>
          <cylinderGeometry args={[0.048, 0.052, 0.04, 24]} />
        </mesh>
      </group>
      <group position={[0.36, 0.52, 0.56]} rotation={[0, 0.45, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.chrome}>
          <cylinderGeometry args={[0.065, 0.075, 0.09, 24]} />
        </mesh>
        <mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]} material={materials.walnutWood}>
          <cylinderGeometry args={[0.048, 0.052, 0.04, 24]} />
        </mesh>
      </group>

      {/* ==================== 6. GROUP HEAD & PORTAFILTER EXTRACTION SECTION ==================== */}
      <group position={[0, -0.05, 0.34]}>
        {/* E61-inspired Chrome Group Head Bell */}
        <mesh position={[0, 0.16, 0]} material={materials.chrome} castShadow>
          <cylinderGeometry args={[0.28, 0.32, 0.32, 36]} />
        </mesh>
        {/* Brass Dispersion Ring */}
        <mesh position={[0, -0.02, 0]} material={materials.brushedBrass}>
          <cylinderGeometry args={[0.31, 0.31, 0.05, 36]} />
        </mesh>
        {/* Portafilter Basket Housing */}
        <mesh position={[0, -0.15, 0]} material={materials.chrome} castShadow>
          <cylinderGeometry args={[0.29, 0.24, 0.22, 36]} />
        </mesh>
        {/* Twin Spout Splitter */}
        <mesh position={[0, -0.29, 0]} material={materials.chrome} castShadow>
          <cylinderGeometry args={[0.065, 0.055, 0.1, 20]} />
        </mesh>
        <mesh position={[-0.075, -0.35, 0]} rotation={[0, 0, 0.35]} material={materials.chrome}>
          <cylinderGeometry args={[0.022, 0.018, 0.11, 14]} />
        </mesh>
        <mesh position={[0.075, -0.35, 0]} rotation={[0, 0, -0.35]} material={materials.chrome}>
          <cylinderGeometry args={[0.022, 0.018, 0.11, 14]} />
        </mesh>

        {/* Portafilter Handle extending forward-left (classic barista angle) */}
        <group position={[0, -0.14, 0]} rotation={[0, -0.32, 0]}>
          {/* Chrome Shank */}
          <mesh position={[0, 0, 0.38]} rotation={[Math.PI / 2, 0, 0]} material={materials.chrome} castShadow>
            <cylinderGeometry args={[0.042, 0.052, 0.26, 20]} />
          </mesh>
          {/* Turned Ergonomic Walnut Handle */}
          <mesh position={[0, 0, 0.72]} rotation={[Math.PI / 2, 0, 0]} material={materials.walnutWood} castShadow>
            <cylinderGeometry args={[0.072, 0.05, 0.46, 24]} />
          </mesh>
          {/* Brushed Brass Endcap */}
          <mesh position={[0, 0, 0.96]} rotation={[Math.PI / 2, 0, 0]} material={materials.brushedBrass}>
            <cylinderGeometry args={[0.062, 0.07, 0.045, 24]} />
          </mesh>
        </group>
      </group>

      {/* ==================== 7. ARTICULATED STEAM WAND ==================== */}
      <group position={[0.48, 0.14, 0.24]}>
        {/* Brass Ball Joint */}
        <mesh material={materials.brushedBrass}>
          <sphereGeometry args={[0.062, 20, 20]} />
        </mesh>
        {/* Upper Wand Tube */}
        <mesh position={[0.14, -0.34, 0.06]} rotation={[0.12, 0, 0.34]} material={materials.chrome} castShadow>
          <cylinderGeometry args={[0.024, 0.024, 0.74, 16]} />
        </mesh>
        {/* Rubber Burn Guard Grip */}
        <mesh position={[0.1, -0.22, 0.04]} rotation={[0.12, 0, 0.34]} material={materials.matteBody}>
          <cylinderGeometry args={[0.036, 0.036, 0.16, 16]} />
        </mesh>
        {/* Brass Steam Nozzle Tip */}
        <mesh position={[0.26, -0.68, 0.1]} rotation={[0.12, 0, 0.34]} material={materials.brushedBrass}>
          <cylinderGeometry args={[0.026, 0.036, 0.08, 16]} />
        </mesh>
      </group>

      {/* ==================== 8. GLASS ESPRESSO CUP ON DRIP TRAY ==================== */}
      <group position={[0, -1.11, 0.34]}>
        {/* Outer Thick Borosilicate Glass Cup */}
        <mesh material={materials.borosilicateGlass} castShadow receiveShadow>
          <cylinderGeometry args={[0.31, 0.24, 0.46, 36, 1, true]} />
        </mesh>
        {/* Thick Glass Base */}
        <mesh position={[0, -0.21, 0]} material={materials.borosilicateGlass}>
          <cylinderGeometry args={[0.245, 0.235, 0.055, 36]} />
        </mesh>
        {/* Subtle Brass Rim Accent on Cup Saucer */}
        <mesh position={[0, -0.232, 0]} material={materials.brushedBrass}>
          <cylinderGeometry args={[0.35, 0.32, 0.018, 36]} />
        </mesh>
        {/* Glass Cup Handle */}
        <mesh position={[0.33, 0.02, 0]} rotation={[0, 0, -Math.PI / 2]} material={materials.borosilicateGlass}>
          <torusGeometry args={[0.12, 0.026, 14, 28, Math.PI]} />
        </mesh>
      </group>

      {/* Active Espresso Extraction Streams & Crema */}
      <ExtractionEffects />
    </group>
  );
}

export const CoffeeMachine3D: React.FC<CoffeeMachine3DProps> = ({
  selectedLocation,
  peakHourItem,
  totalRecords,
  currency,
  autoRotate,
  onToggleAutoRotate,
  onCycleCity,
}) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleResetView = () => {
    controlsRef.current?.reset();
  };

  return (
    <div className="relative flex h-[430px] w-full flex-col justify-between overflow-hidden rounded-2xl xl:h-[465px]">
      {/* Top Centered Status Pill (matching 'Roasting' badge in reference) */}
      <div className="pointer-events-none relative z-20 flex items-center justify-center pt-1">
        <div className="walnut-pill pointer-events-auto flex items-center gap-2.5 rounded-lg px-4 py-1.5 text-xs tracking-wide text-[#F0E6D5]">
          <span className="font-medium text-[#E8DCC8]">
            {totalRecords > 0 ? `${(totalRecords / 1000).toFixed(0)}K Live Orders` : 'Live Extraction'}
          </span>
          <span className="relative flex h-3.5 w-3.5 items-center justify-center">
            <span className="animate-slow-spin h-3.5 w-3.5 rounded-full border border-dashed border-[#C6A46A]/85" />
            <span className="absolute h-1 w-1 rounded-full bg-[#C6A46A]" />
          </span>
        </div>
      </div>

      {/* Actual Interactive Three.js / React Three Fiber 3D Canvas */}
      <div
        className={`absolute inset-0 z-10 ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        onPointerDown={() => setIsDragging(true)}
        onPointerUp={() => setIsDragging(false)}
        onPointerLeave={() => setIsDragging(false)}
      >
        <CanvasErrorBoundary>
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [2.25, 0.9, 5.95], fov: 35 }}
            gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.24 }}
          >
            <Suspense fallback={null}>
              {/* 360° Warm Studio Illumination matching gold & espresso palette */}
              <ambientLight intensity={0.72} color="#f8e8cf" />
              <hemisphereLight args={['#fff0d9', '#382c23', 0.85]} />

              {/* Key Warm Gold Studio Spotlight (Front-Right) */}
              <spotLight
                position={[4.5, 6.2, 5.2]}
                angle={0.46}
                penumbra={0.85}
                intensity={3.6}
                color="#ffe8c7"
                castShadow
                shadow-mapSize-width={1024}
                shadow-mapSize-height={1024}
              />

              {/* Warm Caramel Rim Light (Left-Rear) & Soft Cream Back Fill (Rear-Right) */}
              <directionalLight position={[-4.5, 3.0, -3.5]} intensity={2.2} color="#e6ad72" />
              <directionalLight position={[4.2, 2.4, -4.5]} intensity={1.85} color="#f5e6d0" />

              {/* Front Specular & Hopper Accent Point Lights */}
              <pointLight position={[2.8, 1.2, 3.8]} intensity={1.55} color="#f6ecdd" />
              <pointLight position={[-2.2, 1.4, 2.8]} intensity={1.35} color="#d6b274" />

              {/* Local Procedural 360° Studio Lightformer Environment (No external HDRI fetch needed) */}
              <Environment resolution={256} frames={1}>
                <Lightformer
                  form="rect"
                  intensity={3.0}
                  color="#fff1db"
                  position={[4, 4, 4]}
                  scale={[6, 7, 1]}
                  target={[0, 0, 0]}
                />
                <Lightformer
                  form="rect"
                  intensity={2.4}
                  color="#d4b174"
                  position={[-5, 2.5, 2]}
                  scale={[5, 6, 1]}
                  target={[0, 0, 0]}
                />
                <Lightformer
                  form="rect"
                  intensity={2.2}
                  color="#f0dfca"
                  position={[0, 2, -6]}
                  scale={[8, 6, 1]}
                  target={[0, 0, 0]}
                />
                <Lightformer
                  form="ring"
                  intensity={1.9}
                  color="#f5ebdc"
                  position={[0, 6, 0]}
                  scale={5}
                  target={[0, 0, 0]}
                />
                <Lightformer
                  form="rect"
                  intensity={1.1}
                  color="#b58356"
                  position={[0, -3, 4]}
                  scale={[6, 2.5, 1]}
                  target={[0, 0, 0]}
                />
              </Environment>

              <ArtisanEspressoMachine />

              <ContactShadows
                position={[0, -1.62, 0.05]}
                opacity={0.72}
                scale={5.4}
                blur={2.1}
                far={3.2}
                color="#090706"
              />

              <OrbitControls
                ref={controlsRef}
                makeDefault
                enablePan={false}
                enableZoom
                enableRotate
                enableDamping
                dampingFactor={0.06}
                autoRotate={autoRotate && !isDragging}
                autoRotateSpeed={0.75}
                minDistance={3.8}
                maxDistance={8.6}
                minPolarAngle={Math.PI / 5.2}
                maxPolarAngle={Math.PI / 1.92}
                target={[0, -0.02, 0.04]}
              />
            </Suspense>
          </Canvas>
        </CanvasErrorBoundary>
      </div>

      {/* Right-Middle Floating Callout (positioned clear of the right-edge city switcher) */}
      <div className="pointer-events-none absolute right-10 top-[46%] z-20 hidden sm:block">
        <div className="text-right">
          <p className="text-[11px] font-normal tracking-wide text-[#B9AA96]">Peak sales hour</p>
          <p className="mt-0.5 text-sm font-semibold tracking-tight text-[#F0E6D5]">
            {peakHourItem ? formatHour(peakHourItem.hour) : '—'}
          </p>
        </div>
        <div className="mt-1.5 flex items-center justify-end gap-1.5">
          <div className="h-[1px] w-12 bg-gradient-to-l from-[#C6A46A]/75 to-transparent" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#C6A46A]/90" />
        </div>
      </div>

      {/* Right-Edge Vertical City Switcher Control (matching reference '^ v' pill) */}
      <div className="absolute right-0 top-[34%] z-20 flex flex-col items-center">
        <div className="h-12 w-[1px] bg-gradient-to-b from-transparent to-[#D2B991]/25" />
        <div className="my-1 flex flex-col items-center gap-0.5 rounded-full border border-[#D2B991]/25 bg-[#2A241F]/90 p-1 shadow-lg backdrop-blur-sm">
          <button
            type="button"
            onClick={() => onCycleCity(-1)}
            title="Previous city"
            aria-label="Previous city"
            className="flex h-5 w-5 items-center justify-center rounded-full text-[#B9AA96] transition hover:bg-[#393027] hover:text-[#F0E6D5]"
          >
            <ChevronUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onCycleCity(1)}
            title="Next city"
            aria-label="Next city"
            className="flex h-5 w-5 items-center justify-center rounded-full text-[#B9AA96] transition hover:bg-[#393027] hover:text-[#F0E6D5]"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="h-12 w-[1px] bg-gradient-to-t from-transparent to-[#D2B991]/25" />
      </div>

      {/* Bottom-Left Floating Information Panel (matching 'Roast level' + 'Degree' pill box) */}
      <div className="pointer-events-none relative z-20 flex items-end justify-between px-1 pb-2">
        <div className="space-y-2">
          <div>
            <p className="text-[11px] text-[#B9AA96]">Selected city</p>
            <p className="text-xs font-semibold text-[#F0E6D5]">
              {selectedLocation ? selectedLocation.city : '—'}
            </p>
          </div>
          <div className="inline-block rounded-xl border border-[#D2B991]/25 bg-[#26211D]/85 px-3.5 py-2 backdrop-blur-sm">
            <p className="text-[10px] uppercase tracking-wider text-[#B9AA96]">
              {selectedLocation ? `Share · ${selectedLocation.revenue_percentage.toFixed(1)}%` : 'City revenue'}
            </p>
            <p className="mt-0.5 text-sm font-semibold text-[#F0E6D5]">
              {selectedLocation ? formatPkrCompact(selectedLocation.revenue, currency) : '—'}
            </p>
          </div>
        </div>

        {/* Subtle 3D Interaction Controls (Drag/Zoom hint + Pause/Reset) */}
        <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-[#D2B991]/18 bg-[#1E1A17]/80 px-2.5 py-1 text-[10px] text-[#B9AA96] backdrop-blur-sm">
          <span className="hidden sm:inline">Drag · Scroll</span>
          <button
            type="button"
            onClick={onToggleAutoRotate}
            title={autoRotate ? 'Pause idle rotation' : 'Resume idle rotation'}
            className="rounded-full p-1 text-[#C6A46A] transition hover:bg-[#393027]"
          >
            {autoRotate ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          </button>
          <button
            type="button"
            onClick={handleResetView}
            title="Reset 3D camera"
            className="rounded-full p-1 text-[#B9AA96] transition hover:bg-[#393027] hover:text-[#F0E6D5]"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
