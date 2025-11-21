
import React, { Suspense, useState, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { KeyboardControls, Loader } from '@react-three/drei';
import { Experience } from './components/Experience';
import { Interface } from './components/Interface';
import { Controls, PlayerState } from './types';

const keyboardMap = [
  { name: Controls.forward, keys: ['ArrowUp', 'KeyW'] },
  { name: Controls.backward, keys: ['ArrowDown', 'KeyS'] },
  { name: Controls.left, keys: ['ArrowLeft', 'KeyA'] },
  { name: Controls.right, keys: ['ArrowRight', 'KeyD'] },
  { name: Controls.jump, keys: ['Space'] },
  { name: Controls.run, keys: ['Shift'] },
  { name: Controls.inventory, keys: ['KeyI'] },
  { name: Controls.toggleCustomization, keys: ['KeyC'] },
  { name: Controls.emote1, keys: ['Digit1'] },
  { name: Controls.emote2, keys: ['Digit2'] },
  { name: Controls.emote3, keys: ['Digit3'] },
  { name: Controls.emote4, keys: ['Digit4'] },
];

// Movement constants (used in Player.tsx logic, defined here for reference)
export const MOVEMENT_SETTINGS = {
  speed: 8,
  runSpeed: 14,
  jumpForce: 12
};

const App: React.FC = () => {
  // Central State for the Player
  const [playerState, setPlayerState] = useState<PlayerState>({
    name: 'Player1',
    health: 100,
    skinColor: '#ffdbac', // Default peach
    shirtColor: '#4361ee',
    pantsColor: '#22223b',
    shoesColor: '#000000',
    hat: 'none',
    handItem: 'none',
    glasses: 'none',
    inventory: [],
    coins: 0
  });

  // Logic to decrease health
  const takeDamage = useCallback((amount: number) => {
    setPlayerState(prev => ({
      ...prev,
      health: Math.max(0, prev.health - amount)
    }));
  }, []);

  return (
    <div className="w-full h-full relative bg-[#1a1a2e]">
      <KeyboardControls map={keyboardMap}>
        <Canvas
          shadows
          camera={{ position: [0, 5, 10], fov: 45 }}
          dpr={[1, 2]}
        >
          <color attach="background" args={['#1a1a2e']} />
          <Suspense fallback={null}>
            <Experience playerState={playerState} setPlayerState={setPlayerState} />
          </Suspense>
        </Canvas>
        <Interface playerState={playerState} setPlayerState={setPlayerState} />
        <Loader />
      </KeyboardControls>
    </div>
  );
};

export default App;
