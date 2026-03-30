import { Environment, ContactShadows, Float, Text } from '@react-three/drei';
import { Physics, RigidBody, CuboidCollider } from '@react-three/rapier';
import { useGameStore } from '../store';
import { AnimalActor } from './animals/AnimalActor';
import { RingController } from './RingController';

export function GameScene() {
  const animals = useGameStore((state) => state.animals);

  return (
    <>
      <Environment preset="sunset" />
      <ambientLight intensity={1.4} />
      <directionalLight
        position={[6, 9, 4]}
        intensity={1.8}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />

      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.35}>
        <group position={[0, 5.6, -8]}>
          <Text
            fontSize={0.42}
            color="#5d4a4a"
            anchorX="center"
            anchorY="middle"
            maxWidth={8}
          >
            Cozy Pet Fair
          </Text>
        </group>
      </Float>

      <Physics gravity={[0, -9.81, 0]}>
        <RigidBody type="fixed" restitution={0.55} friction={0.9}>
          <mesh receiveShadow rotation-x={-Math.PI / 2} position={[0, 0, -6]}>
            <planeGeometry args={[18, 20]} />
            <meshStandardMaterial color="#cfe8b4" />
          </mesh>
          <CuboidCollider args={[9, 0.1, 10]} position={[0, -0.1, -6]} />
        </RigidBody>

        <RigidBody type="fixed">
          <mesh position={[0, 1.1, -12]} castShadow receiveShadow>
            <boxGeometry args={[16, 2.4, 0.3]} />
            <meshStandardMaterial color="#f5c7b8" />
          </mesh>
        </RigidBody>

        <RigidBody type="fixed">
          <mesh position={[0, 0.75, 1.15]} castShadow receiveShadow>
            <boxGeometry args={[4.2, 0.4, 1.2]} />
            <meshStandardMaterial color="#f2b880" />
          </mesh>
        </RigidBody>

        {animals.map((animal) => (
          <AnimalActor key={animal.id} animal={animal} />
        ))}

        <RingController />
      </Physics>

      <ContactShadows
        position={[0, 0.02, -6]}
        scale={18}
        opacity={0.35}
        blur={2.2}
        far={15}
      />
    </>
  );
}
