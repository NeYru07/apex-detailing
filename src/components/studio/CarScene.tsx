"use client";

import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type ComponentRef,
  type RefObject,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  useGLTF,
  useProgress,
} from "@react-three/drei";
import * as THREE from "three";
import {
  CAR_CENTER_Y,
  DRACO_PATH,
  FINISHES,
  MODEL_SCALE,
  MODEL_URL,
  PAINT_MATERIALS,
  VIEWS,
  type FinishId,
  type ViewId,
} from "./studio-config";

useGLTF.setDecoderPath(DRACO_PATH);

type Controls = ComponentRef<typeof OrbitControls>;

interface Props {
  color: string;
  finish: FinishId;
  view: ViewId;
  viewNonce: number;
  active: boolean;
  autoRotate: boolean;
  onReady: () => void;
  onProgress: (progress: number) => void;
  onUserControl: () => void;
}

export default function CarScene({
  color,
  finish,
  view,
  viewNonce,
  active,
  autoRotate,
  onReady,
  onProgress,
  onUserControl,
}: Props) {
  const controlsRef = useRef<Controls>(null);
  const animating = useRef(true); // сразу летим к стартовому ракурсу

  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 32, near: 0.1, far: 60, position: [5, 1.6, 6] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1;
      }}
    >
      <ProgressReporter onProgress={onProgress} />

      <Suspense fallback={null}>
        <Lights />
        <CarModel color={color} finish={finish} onReady={onReady} />
        <ContactShadows
          position={[0, 0.001, 0]}
          opacity={0.65}
          scale={14}
          blur={2.6}
          far={3}
          resolution={512}
          frames={1}
        />
      </Suspense>

      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={[0, CAR_CENTER_Y, 0]}
        enablePan={false}
        enableZoom={false} // колесо мыши остаётся для прокрутки страницы
        enableDamping
        dampingFactor={0.08}
        minPolarAngle={0.1}
        maxPolarAngle={Math.PI / 2 - 0.03} // не опускаем камеру под землю
        autoRotate={autoRotate}
        autoRotateSpeed={0.5}
        onStart={() => {
          animating.current = false; // пользователь взял управление
          onUserControl();
        }}
      />
      <CameraRig
        view={view}
        nonce={viewNonce}
        controlsRef={controlsRef}
        animating={animating}
      />
    </Canvas>
  );
}

function ProgressReporter({ onProgress }: { onProgress: (p: number) => void }) {
  const progress = useProgress((s) => s.progress);
  useEffect(() => {
    onProgress(progress);
  }, [progress, onProgress]);
  return null;
}

/** Студийный свет: софтбоксы вместо HDR-файла, нет внешних запросов */
function Lights() {
  return (
    <Environment resolution={512} frames={1}>
      <color attach="background" args={["#050506"]} />

      {/* верхний софтбокс: мягкий градиент на капоте и крыше */}
      <Lightformer
        form="rect"
        intensity={1.8}
        position={[0, 6, 0]}
        rotation-x={Math.PI / 2}
        scale={[9, 5, 1]}
      />

      {/* боковые «рельсы»: длинные блики вдоль кузова */}
      <Lightformer
        form="rect"
        intensity={7.5}
        position={[-7, 2.2, 0]}
        rotation-y={Math.PI / 2}
        scale={[14, 0.7, 1]}
      />
      <Lightformer
        form="rect"
        intensity={7.5}
        position={[7, 2.2, 0]}
        rotation-y={-Math.PI / 2}
        scale={[14, 0.7, 1]}
      />
      <Lightformer
        form="rect"
        intensity={4.2}
        position={[-7, 0.9, 0]}
        rotation-y={Math.PI / 2}
        scale={[14, 0.35, 1]}
      />
      <Lightformer
        form="rect"
        intensity={4.2}
        position={[7, 0.9, 0]}
        rotation-y={-Math.PI / 2}
        scale={[14, 0.35, 1]}
      />

      {/* контровые: подсветка контура спереди и сзади */}
      <Lightformer
        form="rect"
        intensity={2.5}
        position={[0, 2.5, -9]}
        scale={[12, 1.2, 1]}
      />
      <Lightformer
        form="rect"
        intensity={1.5}
        position={[0, 2.5, 9]}
        rotation-y={Math.PI}
        scale={[10, 1, 1]}
      />
    </Environment>
  );
}

function CarModel({
  color,
  finish,
  onReady,
}: {
  color: string;
  finish: FinishId;
  onReady: () => void;
}) {
  const { scene } = useGLTF(MODEL_URL);
  const targetColor = useMemo(() => new THREE.Color(), []);
  const targetFinish = useRef(FINISHES[0]!);
  const firstFrame = useRef(true);

  // Материалы кузова. Обычный Standard-материал заменяем на Physical (нужен лак clearcoat)
  const paints = useMemo(() => {
    const paints = new Set<THREE.MeshPhysicalMaterial>();
    const converted = new Map<THREE.Material, THREE.MeshPhysicalMaterial>();
    const seen = new Set<string>();

    const swap = (m: THREE.Material): THREE.Material => {
      seen.add(m.name);
      if (!PAINT_MATERIALS.includes(m.name)) return m;

      // уже Physical (или заменён раньше, например при повторном монтировании)
      if ((m as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial) {
        paints.add(m as THREE.MeshPhysicalMaterial);
        return m;
      }

      let paint = converted.get(m);
      if (!paint) {
        const std = m as THREE.MeshStandardMaterial;
        paint = new THREE.MeshPhysicalMaterial({
          name: std.name,
          color: std.color,
          metalness: std.metalness,
          roughness: std.roughness,
          side: std.side,
          clearcoat: 1,
          clearcoatRoughness: 0.03,
        });
        converted.set(m, paint);
        paints.add(paint);
      }
      return paint;
    };

    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map(swap)
        : swap(mesh.material);
    });

    for (const old of converted.keys()) old.dispose(); // заменённые материалы больше не нужны

    if (process.env.NODE_ENV === "development" && paints.size === 0) {
      console.warn("[3d] материал кузова не найден. Доступные материалы:", [
        ...seen,
      ]);
    }
    return [...paints];
  }, [scene]);

  useEffect(() => {
    targetColor.set(color);
  }, [color, targetColor]);

  useEffect(() => {
    targetFinish.current =
      FINISHES.find((f) => f.id === finish) ?? FINISHES[0]!;
  }, [finish]);

  useEffect(() => {
    onReady();
  }, [onReady]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05); // после паузы рендера не даём скачка
    const f = targetFinish.current;
    const snap = firstFrame.current;
    firstFrame.current = false;

    for (const m of paints) {
      if (snap) {
        m.color.copy(targetColor);
        m.metalness = f.metalness;
        m.roughness = f.roughness;
        m.clearcoat = f.clearcoat;
        m.clearcoatRoughness = f.clearcoatRoughness;
        continue;
      }
      m.color.lerp(targetColor, 1 - Math.exp(-dt * 7));
      m.metalness = THREE.MathUtils.damp(m.metalness, f.metalness, 6, dt);
      m.roughness = THREE.MathUtils.damp(m.roughness, f.roughness, 6, dt);
      m.clearcoat = THREE.MathUtils.damp(m.clearcoat, f.clearcoat, 6, dt);
      m.clearcoatRoughness = THREE.MathUtils.damp(
        m.clearcoatRoughness,
        f.clearcoatRoughness,
        6,
        dt,
      );
    }
  });

  // Освобождение GPU-ресурсов при размонтировании
  useEffect(
    () => () => {
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        const materials = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material];
        for (const material of materials) {
          for (const value of Object.values(
            material as unknown as Record<string, unknown>,
          )) {
            if (value instanceof THREE.Texture) value.dispose();
          }
          material.dispose();
        }
      });
      useGLTF.clear(MODEL_URL);
    },
    [scene],
  );

  return (
    <group scale={MODEL_SCALE}>
      <primitive object={scene} />
    </group>
  );
}

/** Плавный перелёт камеры по дуге вокруг машины (сферические координаты, кратчайший угол) */
function CameraRig({
  view,
  nonce,
  controlsRef,
  animating,
}: {
  view: ViewId;
  nonce: number;
  controlsRef: RefObject<Controls | null>;
  animating: RefObject<boolean>;
}) {
  const camera = useThree((s) => s.camera);
  const spherical = useMemo(() => new THREE.Spherical(), []);
  const offset = useMemo(() => new THREE.Vector3(), []);
  const goal = useRef(VIEWS[0]!);

  useEffect(() => {
    goal.current = VIEWS.find((v) => v.id === view) ?? VIEWS[0]!;
    animating.current = true;
  }, [view, nonce, animating]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!animating.current || !controls) return;

    const dt = Math.min(delta, 0.05);
    const g = goal.current;
    offset.copy(camera.position).sub(controls.target);
    spherical.setFromVector3(offset);

    let dTheta = g.theta - spherical.theta;
    dTheta = Math.atan2(Math.sin(dTheta), Math.cos(dTheta)); // кратчайший путь по кругу
    spherical.theta = THREE.MathUtils.damp(
      spherical.theta,
      spherical.theta + dTheta,
      4,
      dt,
    );
    spherical.phi = THREE.MathUtils.damp(spherical.phi, g.phi, 4, dt);
    spherical.radius = THREE.MathUtils.damp(spherical.radius, g.radius, 4, dt);

    offset.setFromSpherical(spherical);
    camera.position.copy(controls.target).add(offset);
    controls.update();

    if (
      Math.abs(dTheta) < 0.002 &&
      Math.abs(spherical.phi - g.phi) < 0.002 &&
      Math.abs(spherical.radius - g.radius) < 0.01
    ) {
      animating.current = false;
    }
  });

  return null;
}
