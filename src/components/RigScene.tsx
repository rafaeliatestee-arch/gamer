import {
  Component,
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import {
  Canvas,
  useFrame,
  useThree,
  type ThreeElements,
} from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  RoundedBox,
} from "@react-three/drei";
import * as THREE from "three";
import RigFallback from "./RigFallback";

export interface RigSceneProps {
  /** 0 is assembled, 1 is the fully exploded product view. */
  progress?: number;
  color?: string;
  interactive?: boolean;
  reducedMotion?: boolean;
  className?: string;
  onReady?: () => void;
}

type Vec3 = [number, number, number];
type PanelProps = Omit<ThreeElements["mesh"], "args" | "ref" | "children"> & {
  size: Vec3;
  tone?: string;
  metalness?: number;
  roughness?: number;
  radius?: number;
};

const METAL = "#24272d";
const SCREW = "#707780";
let webGLSupport: boolean | null = null;
let sceneFailureReported = false;

interface RigInput {
  yaw: number;
  pitch: number;
  pointerId: number | null;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  dragging: boolean;
  touch: boolean;
  invalidate: () => void;
}

function Panel({
  size,
  tone = METAL,
  metalness = 0.82,
  roughness = 0.33,
  radius = 0.025,
  ...props
}: PanelProps) {
  return (
    <RoundedBox
      args={size}
      radius={Math.min(radius, Math.min(...size) / 2.1)}
      smoothness={2}
      {...props}
    >
      <meshStandardMaterial
        color={tone}
        metalness={metalness}
        roughness={roughness}
      />
    </RoundedBox>
  );
}

function Screw({
  position,
  rotation = [0, 0, 0],
}: {
  position: Vec3;
  rotation?: Vec3;
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <cylinderGeometry args={[0.028, 0.028, 0.018, 10]} />
        <meshStandardMaterial color={SCREW} metalness={0.9} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.011, 0]}>
        <boxGeometry args={[0.029, 0.003, 0.005]} />
        <meshBasicMaterial color="#22252b" />
      </mesh>
    </group>
  );
}

function Fan({
  position,
  rotation = [0, 0, 0],
  color,
  motion,
  phase = 0,
}: {
  position: Vec3;
  rotation?: Vec3;
  color: string;
  motion: boolean;
  phase?: number;
}) {
  const rotor = useRef<THREE.Group>(null);
  const blades = useRef<THREE.InstancedMesh>(null);
  const screws = useRef<THREE.InstancedMesh>(null);
  const blade = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0.1, -0.025);
    s.bezierCurveTo(0.21, -0.11, 0.31, -0.13, 0.34, -0.07);
    s.bezierCurveTo(0.37, -0.01, 0.36, 0.065, 0.31, 0.105);
    s.bezierCurveTo(0.24, 0.04, 0.16, 0.04, 0.1, 0.025);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, {
      depth: 0.012,
      bevelEnabled: false,
      curveSegments: 8,
    });
  }, []);

  useEffect(() => () => blade.dispose(), [blade]);
  useLayoutEffect(() => {
    const transform = new THREE.Object3D();
    for (let i = 0; i < 7; i++) {
      transform.rotation.set(0, 0, (i * Math.PI * 2) / 7);
      transform.updateMatrix();
      blades.current?.setMatrixAt(i, transform.matrix);
    }
    if (blades.current) blades.current.instanceMatrix.needsUpdate = true;
    let screwIndex = 0;
    for (const x of [-1, 1])
      for (const y of [-1, 1]) {
        transform.position.set(x * 0.38, y * 0.38, 0.06);
        transform.rotation.set(Math.PI / 2, 0, 0);
        transform.updateMatrix();
        screws.current?.setMatrixAt(screwIndex++, transform.matrix);
      }
    if (screws.current) screws.current.instanceMatrix.needsUpdate = true;
  }, []);
  useFrame((_, dt) => {
    if (motion && rotor.current)
      rotor.current.rotation.z -= Math.min(dt, 0.05) * 1.45;
  });

  return (
    <group position={position} rotation={rotation}>
      <Panel size={[0.91, 0.91, 0.1]} radius={0.07} tone="#14171d" />
      <mesh position={[0, 0, 0.056]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.408, 0.408, 0.025, 48]} />
        <meshStandardMaterial color="#06080c" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0, 0.084]}>
        <torusGeometry args={[0.386, 0.024, 12, 64]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={2.1}
          roughness={0.3}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0, 0.078]}>
        <torusGeometry args={[0.348, 0.006, 8, 64]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.3}
          toneMapped={false}
        />
      </mesh>
      <group ref={rotor} position={[0, 0, 0.075]} rotation={[0, 0, phase]}>
        <instancedMesh ref={blades} args={[blade, undefined, 7]}>
          <meshStandardMaterial
            color="#41444b"
            metalness={0.65}
            roughness={0.35}
          />
        </instancedMesh>
      </group>
      <mesh position={[0, 0, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.106, 0.106, 0.035, 32]} />
        <meshStandardMaterial
          color="#20242b"
          metalness={0.7}
          roughness={0.25}
        />
      </mesh>
      <mesh position={[0, 0, 0.132]}>
        <ringGeometry args={[0.043, 0.048, 32]} />
        <meshBasicMaterial color="#999fa8" />
      </mesh>
      <instancedMesh ref={screws} args={[undefined, undefined, 4]}>
        <cylinderGeometry args={[0.026, 0.026, 0.018, 8]} />
        <meshStandardMaterial color={SCREW} metalness={0.9} roughness={0.32} />
      </instancedMesh>
    </group>
  );
}

function Hose({ points }: { points: Vec3[] }) {
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))),
    [points],
  );
  return (
    <mesh>
      <tubeGeometry args={[curve, 36, 0.055, 10, false]} />
      <meshStandardMaterial color="#14171d" roughness={0.48} metalness={0.3} />
    </mesh>
  );
}

function Motherboard({ color }: { color: string }) {
  return (
    <group position={[-0.83, 0.19, -0.09]}>
      <Panel size={[0.055, 2.44, 1.87]} tone="#121b1d" roughness={0.8} />
      {/* PCB tracery is etched into the board, not a floating decoration. */}
      {Array.from({ length: 10 }, (_, i) => (
        <mesh
          key={i}
          position={[0.034, -0.97 + i * 0.19, -0.16 + (i % 3) * 0.08]}
        >
          <boxGeometry args={[0.003, 0.009, 1.1 - (i % 3) * 0.19]} />
          <meshStandardMaterial
            color="#5a6664"
            roughness={0.6}
            metalness={0.5}
          />
        </mesh>
      ))}
      <Panel
        position={[0.08, 0.57, -0.21]}
        size={[0.12, 0.67, 0.67]}
        tone="#45494e"
        radius={0.03}
      />
      <Panel
        position={[0.16, 0.57, -0.21]}
        size={[0.07, 0.48, 0.48]}
        tone="#181c23"
        radius={0.05}
      />
      <group position={[0.24, 0.57, -0.21]} rotation={[0, Math.PI / 2, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.25, 0.25, 0.15, 48]} />
          <meshStandardMaterial
            color="#161a22"
            metalness={0.8}
            roughness={0.18}
          />
        </mesh>
        <mesh position={[0, 0, 0.081]}>
          <torusGeometry args={[0.219, 0.013, 10, 48]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={2}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0, 0.085]} rotation={[0, 0, -Math.PI / 6]}>
          <planeGeometry args={[0.025, 0.19]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      </group>
      <Panel
        position={[0.12, 0.62, -0.72]}
        size={[0.21, 0.91, 0.25]}
        tone="#2c323b"
      />
      {Array.from({ length: 8 }, (_, i) => (
        <Panel
          key={i}
          position={[0.232, 0.28 + i * 0.09, -0.72]}
          size={[0.022, 0.025, 0.225]}
          tone="#5a616c"
          radius={0.005}
        />
      ))}
      <Panel
        position={[0.1, -0.58, -0.44]}
        size={[0.13, 0.42, 0.55]}
        tone="#272b33"
      />
      <Panel
        position={[0.1, -0.89, 0.2]}
        size={[0.12, 0.13, 0.86]}
        tone="#3f454e"
      />
      {[0.35, 0.57].map((z, i) => (
        <group key={z} position={[0.17, 0.49, z]}>
          <Panel size={[0.2, 1.14, 0.085]} tone="#21262d" radius={0.015} />
          <Panel
            position={[0.025, 0, 0]}
            size={[0.23, 0.72, 0.1]}
            tone={i ? "#303741" : "#282d36"}
            radius={0.012}
          />
          <mesh position={[0.133, 0.03, 0]}>
            <boxGeometry args={[0.018, 1.0, 0.065]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={1.5}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
      {[-0.87, -0.7, -0.53, -0.36, -0.19].map((y) => (
        <mesh
          key={y}
          position={[0.065, y, 0.73]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.044, 0.044, 0.09, 10]} />
          <meshStandardMaterial
            color="#737c84"
            metalness={0.85}
            roughness={0.35}
          />
        </mesh>
      ))}
      {[-1.08, 1.08].flatMap((y) =>
        [-0.8, 0.8].map((z) => (
          <Screw
            key={`${y}${z}`}
            position={[0.042, y, z]}
            rotation={[0, 0, Math.PI / 2]}
          />
        )),
      )}
    </group>
  );
}

function GraphicsCard({ color, motion }: { color: string; motion: boolean }) {
  return (
    <group position={[0.08, -0.46, -0.12]}>
      <Panel size={[1.57, 0.34, 1.62]} tone="#20252c" radius={0.045} />
      <Panel
        position={[0, 0.19, 0]}
        size={[1.57, 0.04, 1.62]}
        tone="#444b55"
        radius={0.02}
      />
      {/* Machined backplate, rear vents, and the bright side rail. */}
      {Array.from({ length: 15 }, (_, i) => (
        <mesh key={i} position={[0.35, 0.216, -0.67 + i * 0.092]}>
          <boxGeometry args={[0.47, 0.008, 0.024]} />
          <meshStandardMaterial color="#13171d" roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0.796, 0.04, 0]}>
        <boxGeometry args={[0.018, 0.026, 1.3]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={2.3}
          toneMapped={false}
        />
      </mesh>
      <Panel
        position={[0.806, -0.075, 0.18]}
        size={[0.019, 0.09, 0.53]}
        tone="#737b87"
        radius={0.008}
      />
      <group
        position={[0.07, -0.195, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={0.68}
      >
        <Fan position={[0, 0.6, 0]} color="#313842" motion={motion} />
        <Fan
          position={[0, -0.6, 0]}
          color="#313842"
          motion={motion}
          phase={0.8}
        />
      </group>
      <Panel
        position={[-0.79, 0.03, -0.1]}
        size={[0.027, 0.42, 1.8]}
        tone="#7a8189"
        radius={0.01}
      />
      <Panel
        position={[0.5, -0.39, 0.62]}
        size={[0.065, 0.4, 0.065]}
        tone="#373c44"
        radius={0.01}
      />
    </group>
  );
}

function Chassis({ color, progress }: { color: string; progress: number }) {
  return (
    <group>
      <Panel position={[0, -1.59, 0]} size={[2.06, 0.13, 2.4]} radius={0.035} />
      <Panel position={[0, 1.65, 0]} size={[2.06, 0.12, 2.4]} radius={0.035} />
      <Panel
        position={[-0.99, 0.04, 0]}
        size={[0.075, 3.12, 2.34]}
        tone="#15191f"
      />
      <Panel
        position={[0, 0.04, -1.15]}
        size={[2.02, 3.1, 0.07]}
        tone="#191d24"
      />
      {[
        [-0.98, -1.16],
        [0.98, -1.16],
        [-0.98, 1.16],
        [0.98, 1.16],
      ].map(([x, z]) => (
        <Panel
          key={`${x}${z}`}
          position={[x, 0.04, z]}
          size={[0.07, 3.13, 0.07]}
          tone="#363b45"
          radius={0.016}
        />
      ))}
      {/* Bottom PSU shroud gives the case its familiar internal architecture. */}
      <Panel
        position={[0, -1.27, -0.04]}
        size={[1.9, 0.52, 2.18]}
        tone="#161b22"
        radius={0.025}
      />
      <mesh position={[0.961, -1.14, 0.2]}>
        <boxGeometry args={[0.009, 0.013, 0.85]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.6}
        />
      </mesh>
      {[-0.77, 0.77].flatMap((x) =>
        [-0.87, 0.87].map((z) => (
          <group key={`${x}${z}`} position={[x, -1.76, z]}>
            <Panel size={[0.26, 0.23, 0.32]} tone="#292e36" radius={0.03} />
            <Panel
              position={[0, -0.115, 0]}
              size={[0.255, 0.025, 0.315]}
              tone="#0a0d12"
              metalness={0}
              roughness={0.9}
              radius={0.01}
            />
          </group>
        )),
      )}
      {Array.from({ length: 13 }, (_, i) => (
        <Panel
          key={i}
          position={[0.07, 1.716, -0.81 + i * 0.13]}
          size={[1.54, 0.008, 0.038]}
          tone="#080c11"
          radius={0.002}
        />
      ))}
      <group position={[0.66, 1.723, 0.91]}>
        <mesh>
          <cylinderGeometry args={[0.065, 0.065, 0.012, 24]} />
          <meshStandardMaterial
            color="#5b626c"
            metalness={0.8}
            roughness={0.25}
          />
        </mesh>
        <mesh position={[0, 0.008, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.043, 0.048, 24]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
        <Panel
          position={[-0.19, 0, 0]}
          size={[0.088, 0.012, 0.035]}
          tone="#05070b"
          radius={0.006}
        />
        <Panel
          position={[-0.33, 0, 0]}
          size={[0.088, 0.012, 0.035]}
          tone="#05070b"
          radius={0.006}
        />
      </group>
      {/* The camera-facing side is a low-opacity, edge-lit glass panel. */}
      <group position={[1.035 + progress * 1.1, 0.03 + progress * 0.12, 0.02]}>
        <mesh>
          <boxGeometry args={[0.018, 3.0, 2.23]} />
          <meshPhysicalMaterial
            color="#aab8c7"
            transparent
            opacity={0.055}
            metalness={0.12}
            roughness={0.1}
            depthWrite={false}
          />
        </mesh>
        <Panel
          position={[0, 1.48, 0]}
          size={[0.024, 0.022, 2.22]}
          tone="#6a7484"
          roughness={0.15}
          radius={0.005}
        />
        <Panel
          position={[0, -1.48, 0]}
          size={[0.024, 0.022, 2.22]}
          tone="#464e5d"
          roughness={0.15}
          radius={0.005}
        />
        <Panel
          position={[0, 0, -1.11]}
          size={[0.024, 2.97, 0.022]}
          tone="#596574"
          roughness={0.15}
          radius={0.005}
        />
        <Panel
          position={[0, 0, 1.11]}
          size={[0.024, 2.97, 0.022]}
          tone="#78818e"
          roughness={0.15}
          radius={0.005}
        />
        {[-1.4, 1.4].flatMap((y) =>
          [-1.03, 1.03].map((z) => (
            <Screw
              key={`${y}${z}`}
              position={[0.02, y, z]}
              rotation={[0, 0, Math.PI / 2]}
            />
          )),
        )}
      </group>
    </group>
  );
}

function Product({
  progress,
  color,
  motion,
  interactive,
  input,
}: {
  progress: number;
  color: string;
  motion: boolean;
  interactive: boolean;
  input: RefObject<RigInput>;
}) {
  const root = useRef<THREE.Group>(null);
  const { pointer } = useThree();
  const finePointer = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: fine)").matches,
    [],
  );
  const p = THREE.MathUtils.clamp(progress, 0, 1);
  const hoseA = useMemo<Vec3[]>(
    () => [
      [-0.49, 0.83, -0.31],
      [-0.1, 1.0, -0.44],
      [0.3, 0.93, -0.42],
      [0.43, 1.28 + p * 0.7, -0.64],
    ],
    [p],
  );
  const hoseB = useMemo<Vec3[]>(
    () => [
      [-0.49, 0.67, -0.31],
      [-0.02, 0.69, -0.51],
      [0.51, 0.79, -0.49],
      [0.6, 1.28 + p * 0.7, -0.64],
    ],
    [p],
  );

  useFrame((state, dt) => {
    if (!root.current) return;
    const hovering =
      motion && interactive && finePointer && !input.current.dragging;
    const targetY = input.current.yaw + (hovering ? pointer.x * 0.08 : 0);
    const targetX = input.current.pitch + (hovering ? -pointer.y * 0.025 : 0);
    root.current.rotation.y = motion
      ? THREE.MathUtils.damp(root.current.rotation.y, targetY, 10, dt)
      : targetY;
    root.current.rotation.x = motion
      ? THREE.MathUtils.damp(root.current.rotation.x, targetX, 10, dt)
      : targetX;
    root.current.position.y = motion
      ? Math.sin(state.clock.elapsedTime * 0.65) * 0.018
      : 0;
  });

  return (
    <group ref={root}>
      <Chassis color={color} progress={p} />
      <group position={[-p * 0.3, 0, 0]}>
        <Motherboard color={color} />
      </group>
      <group position={[p * 0.55, -p * 0.12, p * 0.38]}>
        <GraphicsCard color={color} motion={motion} />
      </group>
      <group position={[0, 0, p * 1.08]}>
        <Panel
          position={[0, 0.06, 1.165]}
          size={[1.91, 3.07, 0.09]}
          tone="#141820"
          radius={0.04}
        />
        {[-0.96, 0.03, 1.02].map((y, i) => (
          <Fan
            key={y}
            position={[0, y, 1.23]}
            color={color}
            motion={motion}
            phase={i * 0.8}
          />
        ))}
        <Panel
          position={[-0.74, 0.03, 1.26]}
          size={[0.035, 2.9, 0.06]}
          tone="#363c47"
        />
        <Panel
          position={[0.74, 0.03, 1.26]}
          size={[0.035, 2.9, 0.06]}
          tone="#363c47"
        />
        <mesh position={[0.83, 0.03, 1.27]}>
          <boxGeometry args={[0.015, 2.77, 0.014]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={1.8}
            toneMapped={false}
          />
        </mesh>
      </group>
      <group position={[0, p * 0.7, 0]}>
        <Panel
          position={[0, 1.35, -0.1]}
          size={[1.02, 0.19, 1.93]}
          tone="#282f39"
          radius={0.03}
        />
        <Fan
          position={[0, 1.22, 0.37]}
          rotation={[Math.PI / 2, 0, 0]}
          color={color}
          motion={motion}
          phase={0.3}
        />
        <Fan
          position={[0, 1.22, -0.6]}
          rotation={[Math.PI / 2, 0, 0]}
          color={color}
          motion={motion}
          phase={1.2}
        />
      </group>
      <Hose points={hoseA} />
      <Hose points={hoseB} />
      <group position={[-p * 0.3, 0, 0]}>
        <Hose
          points={[
            [-0.54, -0.64, 0.7],
            [-0.16, -0.75, 0.84],
            [0.22, -0.81, 0.86],
            [0.3, -1.03, 0.78],
          ]}
        />
        <Hose
          points={[
            [-0.54, -0.69, 0.76],
            [-0.12, -0.82, 0.92],
            [0.3, -0.87, 0.92],
            [0.38, -1.04, 0.84],
          ]}
        />
      </group>
    </group>
  );
}

function InputBridge({ input }: { input: RefObject<RigInput> }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    const current = input.current;
    current.invalidate = invalidate;
    return () => {
      current.invalidate = () => undefined;
    };
  }, [input, invalidate]);
  return null;
}

function FitCamera({ progress }: { progress: number }) {
  const { size, camera, invalidate } = useThree();
  useEffect(() => {
    if (!(camera instanceof THREE.OrthographicCamera)) return;
    const p = THREE.MathUtils.clamp(progress, 0, 1);
    camera.zoom = Math.min(
      size.width / (5.22 + p * 2.1),
      size.height / (5.13 + p * 0.9),
    );
    camera.position.set(6.0, 3.0, 7.3);
    camera.lookAt(0.1 + p * 0.14, -0.06, 0.05 + p * 0.16);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, invalidate, progress, size.height, size.width]);
  return null;
}

function Ready({ onReady }: { onReady?: () => void }) {
  const ready = useRef(false);
  useFrame(() => {
    if (ready.current) return;
    ready.current = true;
    onReady?.();
  });
  return null;
}

class SceneBoundary extends Component<
  { children: ReactNode; fallback: ReactNode; onFailure?: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    if (!sceneFailureReported) {
      sceneFailureReported = true;
      console.warn(
        "[VOLT] WebGL scene could not render; using the vector experience.",
        error,
      );
    }
    this.props.onFailure?.();
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function RigScene({
  progress = 0,
  color = "#ff5a1f",
  interactive = true,
  reducedMotion = false,
  className,
  onReady,
}: RigSceneProps) {
  const host = useRef<HTMLDivElement>(null);
  const input = useRef<RigInput>({
    yaw: 0,
    pitch: 0,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    dragging: false,
    touch: false,
    invalidate: () => undefined,
  });
  const [supported, setSupported] = useState<boolean | null>(null);
  const [sceneFailed, setSceneFailed] = useState(false);
  const [visible, setVisible] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);
  const [compact, setCompact] = useState(false);
  const motion =
    !reducedMotion && !systemReducedMotion && visible && pageVisible;

  useEffect(() => {
    if (webGLSupport === null) {
      try {
        const canvas = document.createElement("canvas");
        const gl = canvas.getContext("webgl2", {
          failIfMajorPerformanceCaveat: false,
        });
        webGLSupport = Boolean(gl);
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
      } catch {
        webGLSupport = false;
      }
    }
    setSupported(webGLSupport);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia("(max-width: 767px)");
    const update = () => {
      setSystemReducedMotion(media.matches);
      setCompact(mobile.matches);
    };
    update();
    media.addEventListener("change", update);
    mobile.addEventListener("change", update);
    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    onVisibility();
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "120px" },
    );
    if (host.current) observer.observe(host.current);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", update);
      mobile.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    if (supported === false) onReady?.();
  }, [supported, onReady]);

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (
      !interactive ||
      !supported ||
      sceneFailed ||
      (event.pointerType === "mouse" && event.button !== 0)
    )
      return;
    const current = input.current;
    current.pointerId = event.pointerId;
    current.startX = current.lastX = event.clientX;
    current.startY = current.lastY = event.clientY;
    current.touch = event.pointerType === "touch";
    current.dragging = !current.touch;
    if (!current.touch) {
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.style.cursor = "grabbing";
    }
  };
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    const current = input.current;
    if (!interactive || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.lastX;
    const dy = event.clientY - current.lastY;
    if (current.touch && !current.dragging) {
      const totalX = Math.abs(event.clientX - current.startX);
      const totalY = Math.abs(event.clientY - current.startY);
      if (totalX > 6 && totalX > totalY * 1.3) current.dragging = true;
    }
    if (current.dragging) {
      current.yaw += dx * 0.008;
      if (!current.touch)
        current.pitch = THREE.MathUtils.clamp(
          current.pitch + dy * 0.003,
          -0.23,
          0.26,
        );
      current.invalidate();
    }
    current.lastX = event.clientX;
    current.lastY = event.clientY;
  };
  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (input.current.pointerId !== event.pointerId) return;
    input.current.pointerId = null;
    input.current.dragging = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    event.currentTarget.style.cursor = interactive ? "grab" : "default";
    input.current.invalidate();
  };
  const rotateWithKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      !interactive ||
      !supported ||
      sceneFailed ||
      event.target !== event.currentTarget
    )
      return;
    const current = input.current;
    switch (event.key) {
      case "ArrowLeft":
        current.yaw -= 0.2;
        break;
      case "ArrowRight":
        current.yaw += 0.2;
        break;
      case "ArrowUp":
        current.pitch = Math.max(-0.23, current.pitch - 0.06);
        break;
      case "ArrowDown":
        current.pitch = Math.min(0.26, current.pitch + 0.06);
        break;
      case "Home":
        current.yaw = 0;
        current.pitch = 0;
        break;
      default:
        return;
    }
    event.preventDefault();
    current.invalidate();
  };
  const vectorFallback = (
    <RigFallback
      progress={progress}
      motion={motion}
      color={color}
      interactive={interactive}
    />
  );
  const webglActive = supported && !sceneFailed;

  return (
    <div
      ref={host}
      className={className}
      data-renderer={
        supported === null ? "loading" : webglActive ? "webgl" : "fallback"
      }
      data-renderer-reason={
        supported === false
          ? "webgl2-unavailable"
          : sceneFailed
            ? "scene-error"
            : undefined
      }
      role={interactive && webglActive ? "group" : "img"}
      tabIndex={interactive && webglActive ? 0 : undefined}
      aria-label={
        webglActive
          ? "Computador VOLT em 3D. Arraste na horizontal para girar. Com o teclado, use as setas para girar e a tecla Home para voltar à posição inicial."
          : "Computador VOLT em ilustração interativa. A rolagem ou as etapas revelam cada componente."
      }
      onPointerDown={startDrag}
      onPointerMove={drag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      onKeyDown={rotateWithKeyboard}
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        cursor: interactive && webglActive ? "grab" : "default",
        touchAction: "pan-y pinch-zoom",
      }}
    >
      {supported === null ? (
        vectorFallback
      ) : supported ? (
        <SceneBoundary
          fallback={vectorFallback}
          onFailure={() => {
            setSceneFailed(true);
            onReady?.();
          }}
        >
          <Canvas
            orthographic
            camera={{ position: [6, 3, 7.3], zoom: 90, near: 0.1, far: 80 }}
            dpr={[1, compact ? 1.3 : 1.6]}
            frameloop={motion ? "always" : "demand"}
            gl={{
              alpha: true,
              antialias: !compact,
              powerPreference: "high-performance",
              preserveDrawingBuffer: false,
            }}
            style={{
              width: "100%",
              height: "100%",
              background: "transparent",
              touchAction: "pan-y pinch-zoom",
            }}
            onCreated={({ gl }) => {
              gl.setClearColor(0x000000, 0);
              gl.toneMappingExposure = 1.18;
            }}
            fallback={vectorFallback}
          >
            <FitCamera progress={progress} />
            <InputBridge input={input} />
            <ambientLight intensity={0.75} />
            <directionalLight
              position={[4, 6, 5]}
              intensity={3.2}
              color="#e1e8f6"
            />
            <directionalLight
              position={[-4, 2, -3]}
              intensity={2.0}
              color={color}
            />
            <pointLight
              position={[2.3, 1.4, 0.1]}
              intensity={8}
              color="#b9cce8"
              distance={7}
              decay={2}
            />
            <pointLight
              position={[0, 0.1, 2.4]}
              intensity={7}
              color={color}
              distance={6}
              decay={2}
            />
            <Suspense fallback={null}>
              <Environment resolution={128} frames={1}>
                <Lightformer
                  form="rect"
                  intensity={3}
                  color="#ffffff"
                  position={[0, 5, 1]}
                  rotation={[Math.PI / 2, 0, 0]}
                  scale={[6, 3, 1]}
                />
                <Lightformer
                  form="rect"
                  intensity={2}
                  color="#c5d7f2"
                  position={[4, 1, 1]}
                  rotation={[0, -Math.PI / 2, 0]}
                  scale={[3, 5, 1]}
                />
                <Lightformer
                  form="rect"
                  intensity={2.2}
                  color={color}
                  position={[-4, 1, -1]}
                  rotation={[0, Math.PI / 2, 0]}
                  scale={[2, 5, 1]}
                />
              </Environment>
              <Product
                progress={progress}
                color={color}
                motion={motion}
                interactive={interactive}
                input={input}
              />
              {!compact && (
                <ContactShadows
                  position={[0, -1.91, 0]}
                  opacity={0.55}
                  scale={9}
                  blur={2.8}
                  far={4}
                  resolution={256}
                  frames={1}
                  color="#000000"
                />
              )}
              <Ready onReady={onReady} />
            </Suspense>
          </Canvas>
        </SceneBoundary>
      ) : (
        vectorFallback
      )}
    </div>
  );
}
