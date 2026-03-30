import { Canvas } from '@react-three/fiber';
import { Suspense, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader } from '@react-three/drei';
import { useGameStore } from './store';
import { GameScene } from './components/GameScene';
import { HUD } from './components/HUD';

function shouldForceSafeMode() {
  if (typeof window === 'undefined') {
    return false;
  }

  const params = new URLSearchParams(window.location.search);
  return params.get('safe') === '1';
}

function supportsWebGL() {
  if (typeof window === 'undefined') {
    return false;
  }

  const canvas = window.document.createElement('canvas');
  return Boolean(
    canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')
  );
}

export default function App() {
  const phase = useGameStore((state) => state.phase);
  const [hasWebGL, setHasWebGL] = useState(() => supportsWebGL() && !shouldForceSafeMode());

  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      if (String(event.message).includes('WebGL')) {
        setHasWebGL(false);
      }
    };

    const handleRejection = (event: PromiseRejectionEvent) => {
      if (String(event.reason).includes('WebGL')) {
        setHasWebGL(false);
      }
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleRejection);

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleRejection);
    };
  }, []);

  return (
    <main className="app-shell">
      <div className="backdrop" />
      {hasWebGL ? (
        <Canvas
          data-testid="game-canvas"
          className="game-canvas"
          shadows
          dpr={[1, 1.8]}
          camera={{ position: [0, 5.7, 8.4], fov: 34 }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const fail = () => setHasWebGL(false);
            canvas.addEventListener('webglcontextlost', fail, { once: true });
            canvas.addEventListener('webglcontextcreationerror', fail, { once: true });
          }}
        >
          <color attach="background" args={['#fdf6ee']} />
          <fog attach="fog" args={['#fdf6ee', 11, 24]} />
          <Suspense fallback={null}>
            <GameScene />
          </Suspense>
        </Canvas>
      ) : (
        <div className="webgl-fallback" data-testid="webgl-fallback">
          <h2>3D scene unavailable</h2>
          <p>3D play mode needs WebGL support on this device.</p>
          <p>The HUD is still available, but the ring toss scene cannot render here.</p>
        </div>
      )}
      <HUD />
      <div className="build-badge" data-testid="build-badge">
        mobile-safe-v1
      </div>
      <AnimatePresence>
        {phase === 'round_complete' ? (
          <motion.div
            className="celebration-glow"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        ) : null}
      </AnimatePresence>
      {hasWebGL ? <Loader /> : null}
    </main>
  );
}
