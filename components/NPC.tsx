
import React, { useRef, useState, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { Character } from './Character';
import { ChatBubble } from './ChatBubble';
import { NPCProps } from '../types';

interface EnhancedNPCProps extends NPCProps {
    onInteract?: () => void;
    interactionIcon?: string;
}

// Optimized Arc Beam Component (No React Re-renders)
const MagneticBeam = ({ start, end, visible }: { start: THREE.Vector3, end: THREE.Vector3, visible: boolean }) => {
    const meshRef = useRef<THREE.Mesh>(null);
    
    useFrame((state) => {
        if (!meshRef.current || !visible) return;
        
        const dist = start.distanceTo(end);
        const mid = start.clone().lerp(end, 0.5);
        
        meshRef.current.position.copy(mid);
        meshRef.current.lookAt(end);
        meshRef.current.scale.set(1, 1, dist);
        
        // Pulse effect
        const material = meshRef.current.material as THREE.MeshBasicMaterial;
        if (material) {
            const time = state.clock.elapsedTime;
            material.opacity = 0.3 + Math.sin(time * 10) * 0.2;
            const s = 0.05 + Math.sin(time * 20) * 0.02;
            meshRef.current.scale.set(s, s, dist);
        }
    });

    return (
        <mesh ref={meshRef} visible={visible} rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshBasicMaterial color="#00ffff" transparent opacity={0.5} blending={THREE.AdditiveBlending} />
        </mesh>
    );
}

export const NPC: React.FC<EnhancedNPCProps> = ({ 
  name, position, skinColor, shirtColor, pantsColor, shoesColor, hat, handItem, glasses, dialogues, onInteract, interactionIcon 
}) => {
  const group = useRef<THREE.Group>(null);
  const visualRef = useRef<THREE.Group>(null);
  const [currentMessage, setCurrentMessage] = useState<string | null>(null);
  
  const tensionRef = useRef(0);
  const [showInteract, setShowInteract] = useState(false);
  
  const playerPos = useRef(new THREE.Vector3(0, -100, 0)); // Start far away
  const INTERACT_DIST = 4;
  
  // Mutable vectors for beam calculation without re-render
  const startVec = useMemo(() => new THREE.Vector3(0, 0.8, 0), []);
  const endVec = useMemo(() => new THREE.Vector3(), []);
  const [beamVisible, setBeamVisible] = useState(false);

  useEffect(() => {
      const handlePlayerMove = (e: CustomEvent) => {
          playerPos.current.set(e.detail.x, 0.8, e.detail.z);
      };
      window.addEventListener('player-move', handlePlayerMove as EventListener);
      return () => window.removeEventListener('player-move', handlePlayerMove as EventListener);
  }, []);

  useFrame((state, delta) => {
      if (!group.current || !visualRef.current) return;
      
      // Calculate world position of NPC center
      const myWorldPos = group.current.position.clone().add(new THREE.Vector3(0, 0.8, 0));
      const dist = myWorldPos.distanceTo(playerPos.current);
      
      let targetTension = 0;
      if (dist < INTERACT_DIST) {
          targetTension = 1 - (dist / INTERACT_DIST);
          visualRef.current.lookAt(playerPos.current.x, 0, playerPos.current.z);
          
          // Update Beam Vectors
          startVec.copy(new THREE.Vector3(0, 0.8, 0)); // Local to NPC
          // Transform player pos to local space for the child mesh if needed, 
          // BUT our beam is a child of NPC, so we need local coordinates for the end point.
          // End point is Player Pos relative to NPC
          endVec.copy(playerPos.current).sub(group.current.position);
      }
      
      tensionRef.current = THREE.MathUtils.lerp(tensionRef.current, targetTension, delta * 5);
      
      const shouldShowBeam = tensionRef.current > 0.1;
      if (shouldShowBeam !== beamVisible) setBeamVisible(shouldShowBeam);
      
      if (tensionRef.current > 0.6) {
          if (!showInteract) setShowInteract(true);
      } else {
          if (showInteract) setShowInteract(false);
      }
  });

  const handleInteraction = () => {
      if (showInteract) {
          if (onInteract) onInteract();
          const text = dialogues[Math.floor(Math.random() * dialogues.length)];
          setCurrentMessage(text);
          setTimeout(() => setCurrentMessage(null), 3000);
      }
  };

  return (
    <group ref={group} position={position} onClick={handleInteraction}>
      <group ref={visualRef}>
          <Character 
              skinColor={skinColor} shirtColor={shirtColor} pantsColor={pantsColor} shoesColor={shoesColor}
              hat={hat} handItem={handItem} glasses={glasses} isMoving={false} isJumping={false} action="idle" 
          />
      </group>

      {/* Imperative Beam Component - No React State in Loop */}
      <MagneticBeam start={startVec} end={endVec} visible={beamVisible} />
      
      {showInteract && (
          <Html position={[0, 2.2, 0]} center>
             <div className="flex flex-col items-center justify-center pointer-events-none select-none transition-all duration-200 transform scale-110">
                 {interactionIcon && (
                     <div className="text-4xl animate-bounce mb-1 filter drop-shadow-[0_0_10px_rgba(0,255,255,0.8)]">{interactionIcon}</div>
                 )}
                 <div className="text-[10px] font-black text-white tracking-[0.2em] animate-pulse bg-gradient-to-r from-cyan-500 to-blue-600 px-3 py-1 rounded-full shadow-[0_0_15px_rgba(6,182,212,0.6)] border border-white/50">
                     CONECTAR
                 </div>
             </div>
          </Html>
      )}

      <ChatBubble message={currentMessage} />
    </group>
  );
};
