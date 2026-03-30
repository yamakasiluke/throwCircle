import { PointerEvent, useEffect, useRef, useState } from 'react';
import { Html, Line } from '@react-three/drei';
import { RapierRigidBody, RigidBody, CylinderCollider } from '@react-three/rapier';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../store';

const pointer = new THREE.Vector2();
const raycaster = new THREE.Raycaster();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const intersection = new THREE.Vector3();

export function RingController() {
  const { camera, gl, scene } = useThree();
  const ringRef = useRef<RapierRigidBody>(null);
  const releaseTimeoutRef = useRef<number | null>(null);
  const [dragStart, setDragStart] = useState<THREE.Vector3 | null>(null);
  const [dragCurrent, setDragCurrent] = useState<THREE.Vector3 | null>(null);
  const [showHint, setShowHint] = useState(true);

  const phase = useGameStore((state) => state.phase);
  const animals = useGameStore((state) => state.animals);
  const activeRing = useGameStore((state) => state.activeRing);
  const throwRing = useGameStore((state) => state.throwRing);
  const markSettling = useGameStore((state) => state.markSettling);
  const ringResolved = useGameStore((state) => state.ringResolved);
  const scoreTarget = useGameStore((state) => state.scoreTarget);
  const triggerReaction = useGameStore((state) => state.triggerReaction);

  useEffect(() => {
    if (ringRef.current) {
      ringRef.current.setTranslation({ x: 0, y: 0.82, z: 0.95 }, true);
      ringRef.current.setRotation(
        new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)),
        true
      );
      ringRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      ringRef.current.setAngvel({ x: 0, y: 0, z: 0 }, true);
    }

    if (phase === 'aiming') {
      setDragStart(null);
      setDragCurrent(null);
    }
  }, [activeRing.id, phase]);

  useEffect(() => {
    return () => {
      if (releaseTimeoutRef.current) {
        window.clearTimeout(releaseTimeoutRef.current);
      }
    };
  }, []);

  const getGroundPoint = (event: PointerEvent<HTMLElement>) => {
    const rect = gl.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    return raycaster.ray.intersectPlane(groundPlane, intersection.clone());
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (phase !== 'aiming') {
      return;
    }

    const point = getGroundPoint(event);
    if (!point) {
      return;
    }

    event.stopPropagation();
    setShowHint(false);
    setDragStart(point);
    setDragCurrent(point);
    gl.domElement.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!dragStart || phase !== 'aiming') {
      return;
    }

    const point = getGroundPoint(event);
    if (!point) {
      return;
    }

    event.stopPropagation();
    point.x = THREE.MathUtils.clamp(point.x, -2.2, 2.2);
    point.z = THREE.MathUtils.clamp(point.z, 0.2, 2.7);
    setDragCurrent(point);
  };

  const finishThrow = () => {
    if (releaseTimeoutRef.current) {
      window.clearTimeout(releaseTimeoutRef.current);
    }

    releaseTimeoutRef.current = window.setTimeout(() => {
      markSettling();
      releaseTimeoutRef.current = window.setTimeout(() => {
        ringResolved();
      }, 900);
    }, 2200);
  };

  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    if (!dragStart || !dragCurrent || phase !== 'aiming' || !ringRef.current) {
      return;
    }

    event.stopPropagation();

    const dragVector = new THREE.Vector3().subVectors(dragStart, dragCurrent);
    const clampedX = THREE.MathUtils.clamp(dragVector.x * 1.4, -3.8, 3.8);
    const clampedZ = THREE.MathUtils.clamp(-6.2 - Math.abs(dragVector.z * 4.4), -12.5, -5.5);
    const lift = THREE.MathUtils.clamp(5.6 + dragVector.length() * 2.2, 5.8, 8.6);

    throwRing();
    ringRef.current.setLinvel({ x: clampedX, y: lift, z: clampedZ }, true);
    ringRef.current.setAngvel({ x: 8.5, y: 1.4, z: 0 }, true);
    finishThrow();

    setDragStart(null);
    setDragCurrent(null);
    gl.domElement.releasePointerCapture(event.pointerId);
  };

  useFrame((_state, delta) => {
    const rigidBody = ringRef.current;
    if (!rigidBody) {
      return;
    }

    const position = rigidBody.translation();
    const velocity = rigidBody.linvel();

    if (phase === 'ring_in_flight' || phase === 'settling') {
      animals.forEach((animal) => {
        const [x, y, z] = animal.basePosition;
        const dx = position.x - x;
        const dz = position.z - z;
        const distance = Math.hypot(dx, dz);

        if (distance < 1.45 && animal.reactionUntil < performance.now()) {
          triggerReaction(animal.id, position.x < x ? 0.48 : -0.48);
        }

        const collarDx = position.x - x;
        const collarDy = position.y - (y + 0.02);
        const collarDz = position.z - (z + 0.32);

        if (
          Math.abs(collarDy) < 0.24 &&
          Math.hypot(collarDx, collarDz) < 0.34 &&
          activeRing.scoredTargetId !== animal.id
        ) {
          scoreTarget(animal.id);
        }
      });
    }

    if ((phase === 'ring_in_flight' || phase === 'settling') && position.y < 0.34) {
      rigidBody.setLinvel(
        {
          x: velocity.x * 0.982,
          y: velocity.y,
          z: velocity.z * 0.982
        },
        true
      );
      rigidBody.setAngvel({ x: 2.2, y: 0, z: 0 }, true);
    }

    if (
      phase === 'ring_in_flight' &&
      Math.abs(velocity.x) + Math.abs(velocity.y) + Math.abs(velocity.z) < 0.5
    ) {
      markSettling();
      releaseTimeoutRef.current = window.setTimeout(() => {
        ringResolved();
      }, 650);
    }

    scene.rotation.y = THREE.MathUtils.damp(scene.rotation.y, 0, 8, delta);
  });

  const aimLine =
    dragStart && dragCurrent
      ? [new THREE.Vector3(0, 0.95, 1.05), new THREE.Vector3(dragCurrent.x * -0.6, 1.2, -2.2)]
      : null;

  return (
    <group>
      <mesh
        position={[0, 0.03, 0.95]}
        rotation-x={-Math.PI / 2}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        <planeGeometry args={[8, 4]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      <RigidBody
        ref={ringRef}
        position={[0, 0.82, 0.95]}
        restitution={0.7}
        friction={0.55}
        linearDamping={0.35}
        angularDamping={0.6}
        colliders={false}
        canSleep={false}
      >
        <group rotation-x={Math.PI / 2}>
          <mesh castShadow receiveShadow>
            <torusGeometry args={[0.34, 0.09, 22, 50]} />
            <meshStandardMaterial color="#ff7ea0" roughness={0.5} metalness={0.15} />
          </mesh>
        </group>
        <CylinderCollider args={[0.06, 0.43]} rotation={[Math.PI / 2, 0, 0]} />
      </RigidBody>

      {aimLine ? (
        <Line points={aimLine} color="#ff8ba7" lineWidth={3.5} dashed dashSize={0.18} gapSize={0.1} />
      ) : null}

      {showHint && phase === 'aiming' ? (
        <Html position={[0, 1.9, 1.1]} center>
          <div className="aim-hint">Drag back, then release to toss</div>
        </Html>
      ) : null}
    </group>
  );
}
