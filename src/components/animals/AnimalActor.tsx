import { useFrame } from '@react-three/fiber';
import { BallCollider, CylinderCollider, RigidBody } from '@react-three/rapier';
import { Group, MathUtils } from 'three';
import { useRef } from 'react';
import { AnimalState } from '../../store';

type Props = {
  animal: AnimalState;
};

export function AnimalActor({ animal }: Props) {
  const group = useRef<Group>(null);

  useFrame((state) => {
    if (!group.current) {
      return;
    }

    const time = state.clock.elapsedTime;
    const bob = Math.sin(time * 2.4 + animal.laneX) * 0.03;
    const wiggle = Math.sin(time * 1.8 + animal.basePosition[2]) * 0.08;
    const reacting = animal.reactionUntil > performance.now();
    const reactionBlend = reacting
      ? Math.sin(((animal.reactionUntil - performance.now()) / 750) * Math.PI)
      : 0;

    group.current.position.x = MathUtils.damp(
      group.current.position.x,
      animal.basePosition[0] + animal.reactionOffset * reactionBlend,
      8,
      state.clock.getDelta()
    );
    group.current.position.y = animal.basePosition[1] + bob + reactionBlend * 0.06;
    group.current.position.z = animal.basePosition[2];
    group.current.rotation.y = wiggle * 0.35 + animal.reactionOffset * reactionBlend * -0.4;
  });

  const isCat = animal.species === 'cat';
  const fur = isCat ? '#ffcc9a' : '#d6b07f';
  const accent = isCat ? '#f58f9f' : '#7db8ff';
  const ear = isCat ? '#f6a8b3' : '#8c6134';

  return (
    <RigidBody type="fixed" colliders={false}>
      <group ref={group} position={animal.basePosition}>
        <mesh castShadow receiveShadow position={[0, 0.22, 0]}>
          <capsuleGeometry args={[0.33, 0.5, 8, 12]} />
          <meshStandardMaterial color={fur} roughness={0.95} />
        </mesh>
        <mesh castShadow position={[0, 0.74, 0.08]}>
          <sphereGeometry args={[0.28, 24, 24]} />
          <meshStandardMaterial color={fur} roughness={0.95} />
        </mesh>
        <mesh castShadow position={[-0.12, 0.98, 0.04]} rotation-z={isCat ? 0.16 : 0.4}>
          <coneGeometry args={[0.08, 0.2, 4]} />
          <meshStandardMaterial color={ear} roughness={0.9} />
        </mesh>
        <mesh castShadow position={[0.12, 0.98, 0.04]} rotation-z={isCat ? -0.16 : -0.4}>
          <coneGeometry args={[0.08, 0.2, 4]} />
          <meshStandardMaterial color={ear} roughness={0.9} />
        </mesh>
        <mesh castShadow position={[0, 0.46, 0.32]}>
          <torusGeometry args={[0.22, 0.045, 16, 40]} />
          <meshStandardMaterial color={accent} roughness={0.7} metalness={0.1} />
        </mesh>
        <mesh castShadow position={[-0.08, 0.78, 0.33]}>
          <sphereGeometry args={[0.028, 12, 12]} />
          <meshStandardMaterial color="#2d1f1f" />
        </mesh>
        <mesh castShadow position={[0.08, 0.78, 0.33]}>
          <sphereGeometry args={[0.028, 12, 12]} />
          <meshStandardMaterial color="#2d1f1f" />
        </mesh>
        <mesh castShadow position={[0, 0.68, 0.34]} scale={[1, 0.6, 1]}>
          <sphereGeometry args={[0.05, 12, 12]} />
          <meshStandardMaterial color="#2d1f1f" />
        </mesh>
        <BallCollider args={[0.36]} position={[0, 0.75, 0]} sensor />
        <CylinderCollider args={[0.15, 0.16]} position={[0, 0.46, 0.32]} sensor />
      </group>
    </RigidBody>
  );
}
