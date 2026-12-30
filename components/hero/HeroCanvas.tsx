"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

interface HeroCanvasProps {
  mobile: boolean;
  reducedMotion: boolean;
  visible: boolean;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function Sculpture({
  mobile,
  reducedMotion,
  offsetX,
  offsetY,
}: {
  mobile: boolean;
  reducedMotion: boolean;
  offsetX: number;
  offsetY: number;
}) {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Group>(null);
  const ringB = useRef<THREE.Group>(null);
  const ringC = useRef<THREE.Group>(null);
  const needle = useRef<THREE.Mesh>(null);
  const orbiter = useRef<THREE.Group>(null);
  const startedAt = useRef<number | null>(null);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (reducedMotion) return;
    const onPointerMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [reducedMotion]);

  const geometryArgs = useMemo(
    () => (mobile ? ([0.96, 4] as [number, number]) : ([0.96, 6] as [number, number])),
    [mobile],
  );

  useFrame((state, delta) => {
    const groupObj = group.current;
    if (!groupObj) return;
    const elapsed = state.clock.elapsedTime;
    if (startedAt.current === null) startedAt.current = elapsed;
    const age = elapsed - startedAt.current;
    const eased = reducedMotion ? 1 : easeOutCubic(Math.min(age / 2.1, 1));
    const clampedDelta = Math.min(delta, 0.05);

    const mobileScale = mobile ? 0.84 : 1;
    groupObj.scale.setScalar((0.74 + 0.26 * eased) * mobileScale);
    groupObj.position.set(
      offsetX + (reducedMotion ? 0 : pointer.current.x * 0.16),
      offsetY +
        (reducedMotion ? 0 : -pointer.current.y * 0.12) +
        (1 - eased) * -0.45 +
        (reducedMotion ? 0 : Math.sin(elapsed * 0.42) * 0.055),
      0,
    );

    const targetX = 0.1 + (reducedMotion ? 0 : -pointer.current.y * 0.2);
    const targetY = -0.34 + (reducedMotion ? 0 : pointer.current.x * 0.46);
    const follow = 1 - Math.exp(-2.1 * clampedDelta);
    groupObj.rotation.x += (targetX - groupObj.rotation.x) * follow;
    groupObj.rotation.y += (targetY - groupObj.rotation.y) * follow;

    if (!reducedMotion) {
      if (ringA.current) ringA.current.rotation.z = elapsed * 0.085;
      if (ringB.current) ringB.current.rotation.z = -elapsed * 0.11 + 0.6;
      if (ringC.current) ringC.current.rotation.z = elapsed * 0.065 - 0.4;
      if (core.current) {
        core.current.rotation.y = elapsed * 0.09;
        core.current.rotation.x = Math.sin(elapsed * 0.22) * 0.08;
      }
      if (needle.current) needle.current.rotation.z = -0.2 + Math.sin(elapsed * 0.3) * 0.04;
      if (orbiter.current) orbiter.current.rotation.z = elapsed * 0.3;
    } else {
      if (ringA.current) ringA.current.rotation.z = 0.2;
      if (ringB.current) ringB.current.rotation.z = 0.6;
      if (ringC.current) ringC.current.rotation.z = -0.4;
    }
  });

  return (
    <group ref={group} position={[offsetX, 0, 0]} rotation={[0.1, -0.34, 0]}>
      <mesh ref={core}>
        <icosahedronGeometry args={geometryArgs} />
        <meshPhysicalMaterial
          color="#10141a"
          metalness={0.94}
          roughness={0.11}
          clearcoat={1}
          clearcoatRoughness={0.06}
          envMapIntensity={2.6}
        />
      </mesh>

      <mesh rotation={[1.08, 0.25, 0.35]}>
        <torusGeometry args={[1.1, 0.012, 12, mobile ? 96 : 180]} />
        <meshBasicMaterial color="#ff5c35" transparent opacity={0.92} toneMapped={false} />
      </mesh>

      <group ref={ringA} rotation={[1.22, 0.24, 0.15]}>
        <mesh>
          <torusGeometry args={[2.06, 0.024, 16, mobile ? 120 : 220, Math.PI * 1.42]} />
          {mobile ? (
            <meshBasicMaterial color="#ded8cc" transparent opacity={0.74} />
          ) : (
            <meshPhysicalMaterial
              color="#ded8cc"
              metalness={1}
              roughness={0.16}
              clearcoat={0.6}
              envMapIntensity={2.1}
            />
          )}
        </mesh>
      </group>

      <group ref={ringB} rotation={[-0.55, 0.85, 0.6]}>
        <mesh>
          <torusGeometry args={[2.42, 0.013, 12, mobile ? 110 : 200, Math.PI * 1.2]} />
          <meshPhysicalMaterial
            color="#8b9199"
            metalness={1}
            roughness={0.22}
            envMapIntensity={1.7}
          />
        </mesh>
      </group>

      <group ref={ringC} rotation={[0.42, -0.72, -0.4]}>
        <mesh>
          <torusGeometry args={[1.7, 0.009, 10, mobile ? 96 : 180, Math.PI * 1.56]} />
          <meshPhysicalMaterial
            color="#ffb199"
            metalness={0.85}
            roughness={0.2}
            envMapIntensity={1.8}
          />
        </mesh>
      </group>

      <mesh ref={needle} rotation={[0.08, 0.1, -0.2]}>
        <cylinderGeometry args={[0.011, 0.011, 5.25, 12]} />
        <meshPhysicalMaterial color="#e9e3d7" metalness={1} roughness={0.2} envMapIntensity={1.8} />
      </mesh>

      <group ref={orbiter} rotation={[1.12, 0.3, 0]}>
        <mesh position={[1.55, 0, 0]}>
          <sphereGeometry args={[0.07, 20, 20]} />
          <meshBasicMaterial color="#ff5c35" toneMapped={false} />
        </mesh>
        <mesh position={[1.55, 0, 0]}>
          <sphereGeometry args={[0.16, 20, 20]} />
          <meshBasicMaterial color="#ff5c35" transparent opacity={0.12} toneMapped={false} />
        </mesh>
      </group>

      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -1.9, 0]}>
        <torusGeometry args={[2.95, 0.006, 8, mobile ? 100 : 180]} />
        <meshBasicMaterial color="#f1ede4" transparent opacity={0.26} />
      </mesh>

      <pointLight position={[0.8, 0.1, 2.2]} color="#ff5c35" intensity={9} distance={5} decay={2} />
    </group>
  );
}

function CameraRig({
  mobile,
  reducedMotion,
}: {
  mobile: boolean;
  reducedMotion: boolean;
}) {
  const camera = useThree((state) => state.camera);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    camera.position.set(mobile ? 0 : 0.25, mobile ? 0.55 : 0.12, mobile ? 8.7 : 6.85);
    camera.lookAt(mobile ? 0 : 0.75, 0, 0);
    if (reducedMotion) return;
    const onPointerMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [camera, mobile, reducedMotion]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const clampedDelta = Math.min(delta, 0.05);
    const follow = 1 - Math.exp(-1.5 * clampedDelta);
    const baseX = mobile ? 0 : 0.25;
    const baseY = mobile ? 0.55 : 0.12;
    const baseZ = mobile ? 8.7 : 6.85;
    camera.position.x += (baseX + pointer.current.x * 0.22 - camera.position.x) * follow;
    camera.position.y += (baseY - pointer.current.y * 0.14 - camera.position.y) * follow;
    camera.position.z += (baseZ + (mobile ? 0 : -pointer.current.y * 0.08) - camera.position.z) * follow;
    camera.lookAt(mobile ? 0 : 0.75, 0, 0);
  });

  return null;
}

export default function HeroCanvas({ mobile, reducedMotion, visible }: HeroCanvasProps) {
  const offsetX = mobile ? 0 : 1.42;
  const offsetY = mobile ? 0.72 : 0;

  return (
    <Canvas
      frameloop={visible ? "always" : "never"}
      dpr={mobile ? [1, 1.25] : [1, 1.75]}
      camera={{
        position: [mobile ? 0 : 0.25, mobile ? 0.55 : 0.12, mobile ? 8.7 : 6.85],
        fov: mobile ? 42 : 36,
        near: 0.1,
        far: 60,
      }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
        gl.setClearColor(0x000000, 0);
      }}
      style={{ width: "100%", height: "100%" }}
    >
      <CameraRig mobile={mobile} reducedMotion={reducedMotion} />
      <ambientLight intensity={0.22} />
      <directionalLight position={[-4, 6, 5]} intensity={2.2} color="#fff3df" />
      <directionalLight position={[4, -2, -4]} intensity={1.1} color="#bcebff" />

      <Environment resolution={mobile ? 128 : 256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.6}
          color="#fff7ea"
          position={[0, 5, -3]}
          scale={[11, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.5}
          color="#ff5c35"
          position={[-5.5, -0.5, 2]}
          scale={[3.5, 9, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={3.1}
          color="#bcebff"
          position={[5.5, 1.5, 3]}
          scale={[3.5, 8, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={2.2}
          color="#ffffff"
          position={[1.5, 4, 2.5]}
          scale={2.6}
          target={[0, 0, 0]}
        />
      </Environment>

      <Sculpture
        mobile={mobile}
        reducedMotion={reducedMotion}
        offsetX={offsetX}
        offsetY={offsetY}
      />

      {!mobile && (
        <ContactShadows
          position={[offsetX, -2.15, 0]}
          opacity={0.58}
          scale={10.5}
          blur={2.7}
          far={4.4}
          color="#000000"
          frames={1}
          resolution={256}
        />
      )}
    </Canvas>
  );
}
