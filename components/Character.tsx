
import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HatType, HandItemType, CharacterProps, GlassesType } from '../types';

// --- ACCESSORY COMPONENTS ---
const PilusoHat: React.FC<{ color: string }> = ({ color }) => (
  <group position={[0, 0.25, 0]}>
    <mesh castShadow position={[0, 0.1, 0]}>
      <cylinderGeometry args={[0.26, 0.3, 0.3, 16]} />
      <meshStandardMaterial color={color} roughness={0.5} />
    </mesh>
    <mesh castShadow position={[0, -0.05, 0]}>
      <cylinderGeometry args={[0.5, 0.3, 0.1, 16]} />
      <meshStandardMaterial color={color} roughness={0.5} side={THREE.DoubleSide} />
    </mesh>
  </group>
);

const CapHat: React.FC<{ color: string }> = ({ color }) => (
  <group position={[0, 0.3, 0.05]} rotation={[-0.2, 0, 0]}>
    <mesh castShadow>
      <sphereGeometry args={[0.31, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color={color} />
    </mesh>
    <mesh castShadow position={[0, -0.05, 0.25]} rotation={[0.2, 0, 0]}>
      <boxGeometry args={[0.3, 0.02, 0.25]} />
      <meshStandardMaterial color={color} />
    </mesh>
  </group>
);

const TopHat: React.FC = () => (
  <group position={[0, 0.45, 0]}>
    <mesh castShadow position={[0, 0.2, 0]}>
      <cylinderGeometry args={[0.25, 0.25, 0.5, 16]} />
      <meshStandardMaterial color="#111" roughness={0.3} />
    </mesh>
    <mesh castShadow position={[0, -0.05, 0]}>
      <cylinderGeometry args={[0.45, 0.45, 0.05, 16]} />
      <meshStandardMaterial color="#111" roughness={0.3} />
    </mesh>
    <mesh position={[0, 0, 0]}>
       <cylinderGeometry args={[0.26, 0.26, 0.1, 16]} />
       <meshStandardMaterial color="#e63946" />
    </mesh>
  </group>
);

const CowboyHat: React.FC = () => (
  <group position={[0, 0.4, 0]}>
     <mesh castShadow position={[0, 0.2, 0]}>
       <sphereGeometry args={[0.25, 16, 16, 0, Math.PI*2, 0, Math.PI/2]} />
       <meshStandardMaterial color="#6f4e37" roughness={0.9} />
     </mesh>
     <mesh position={[0, 0.4, 0]} scale={[1, 0.5, 0.5]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial color="#5c4033" />
     </mesh>
     <mesh castShadow position={[0, 0, 0]}>
       <cylinderGeometry args={[0.6, 0.25, 0.1, 16]} />
       <meshStandardMaterial color="#6f4e37" roughness={0.9} />
     </mesh>
  </group>
);

const CatEars: React.FC = () => (
  <group position={[0, 0.5, 0]}>
    <mesh position={[-0.2, 0, 0]} rotation={[0, 0, 0.2]}>
      <coneGeometry args={[0.1, 0.2, 4]} />
      <meshStandardMaterial color="#222" />
    </mesh>
    <mesh position={[0.2, 0, 0]} rotation={[0, 0, -0.2]}>
      <coneGeometry args={[0.1, 0.2, 4]} />
      <meshStandardMaterial color="#222" />
    </mesh>
  </group>
);

const CrownHat: React.FC = () => (
  <group position={[0, 0.45, 0]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.28, 0.28, 0.15, 16, 1, true]} />
      <meshStandardMaterial color="#ffd700" metalness={0.8} roughness={0.2} side={THREE.DoubleSide} />
    </mesh>
    {[0, 1, 2, 3, 4, 5].map(i => (
      <mesh key={i} position={[Math.sin(i * Math.PI/3) * 0.28, 0.15, Math.cos(i * Math.PI/3) * 0.28]} rotation={[0, -i * Math.PI/3, 0]}>
        <coneGeometry args={[0.08, 0.15, 3]} />
        <meshStandardMaterial color="#ffd700" metalness={0.8} roughness={0.2} />
      </mesh>
    ))}
  </group>
);

const PartyHat: React.FC = () => (
  <group position={[0, 0.5, 0]}>
    <mesh castShadow position={[0, 0.05, 0]}>
      <coneGeometry args={[0.18, 0.4, 16]} />
      <meshStandardMaterial color="#ff006e" />
    </mesh>
    <mesh position={[0, 0.25, 0]}>
      <sphereGeometry args={[0.06]} />
      <meshStandardMaterial color="#ffbe0b" />
    </mesh>
    <mesh position={[0.08, 0, 0.08]}>
      <sphereGeometry args={[0.03]} />
      <meshStandardMaterial color="#3a86ff" />
    </mesh>
    <mesh position={[-0.08, 0.1, -0.08]}>
      <sphereGeometry args={[0.03]} />
      <meshStandardMaterial color="#8338ec" />
    </mesh>
  </group>
);

const Shades: React.FC = () => (
  <group position={[0, 0.15, -0.28]}>
    <mesh position={[-0.1, 0, 0]}>
        <boxGeometry args={[0.12, 0.08, 0.02]} />
        <meshStandardMaterial color="black" roughness={0.1} metalness={0.8} />
    </mesh>
    <mesh position={[0.1, 0, 0]}>
        <boxGeometry args={[0.12, 0.08, 0.02]} />
        <meshStandardMaterial color="black" roughness={0.1} metalness={0.8} />
    </mesh>
    <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[0.1, 0.01, 0.02]} />
        <meshStandardMaterial color="#333" />
    </mesh>
  </group>
);

const NerdGlasses: React.FC = () => (
  <group position={[0, 0.15, -0.28]}>
    <mesh position={[-0.1, 0, 0]}>
        <torusGeometry args={[0.06, 0.01, 8, 16]} />
        <meshStandardMaterial color="#e63946" />
    </mesh>
    <mesh position={[0.1, 0, 0]}>
        <torusGeometry args={[0.06, 0.01, 8, 16]} />
        <meshStandardMaterial color="#e63946" />
    </mesh>
    <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[0.1, 0.01, 0.01]} />
        <meshStandardMaterial color="#e63946" />
    </mesh>
  </group>
);

const CyberGlasses: React.FC = () => (
  <group position={[0, 0.15, -0.28]}>
      <mesh>
          <boxGeometry args={[0.32, 0.08, 0.04]} />
          <meshStandardMaterial color="#111" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[0, 0, 0.021]}>
          <planeGeometry args={[0.28, 0.04]} />
          <meshBasicMaterial color="#00ffcc" />
      </mesh>
  </group>
);

const CyclopsGlasses: React.FC = () => (
  <group position={[0, 0.15, -0.28]}>
      <mesh>
          <boxGeometry args={[0.3, 0.08, 0.03]} />
          <meshStandardMaterial color="#333" metalness={0.8} />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
          <boxGeometry args={[0.15, 0.02, 0.01]} />
          <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={2} toneMapped={false} />
      </mesh>
  </group>
);

const ThreeDGlasses: React.FC = () => (
  <group position={[0, 0.15, -0.28]}>
    <mesh position={[-0.08, 0, 0]}>
        <boxGeometry args={[0.12, 0.08, 0.01]} />
        <meshStandardMaterial color="#ff0000" transparent opacity={0.6} />
    </mesh>
    <mesh position={[0.08, 0, 0]}>
        <boxGeometry args={[0.12, 0.08, 0.01]} />
        <meshStandardMaterial color="#0000ff" transparent opacity={0.6} />
    </mesh>
    <mesh position={[0, 0.04, -0.01]}>
        <boxGeometry args={[0.3, 0.01, 0.01]} />
        <meshStandardMaterial color="white" />
    </mesh>
  </group>
);

const MateObj: React.FC = () => (
  <group position={[0, 0, 0]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.1, 0.08, 0.2]} />
      <meshStandardMaterial color="#606c38" roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.1, 0]}>
       <cylinderGeometry args={[0.09, 0.01, 0.05]} />
       <meshStandardMaterial color="#283618" />
    </mesh>
    <mesh position={[-0.05, 0.2, 0]} rotation={[0, 0, 0.5]}>
      <cylinderGeometry args={[0.01, 0.01, 0.3]} />
      <meshStandardMaterial color="#adb5bd" metalness={0.8} roughness={0.2} />
    </mesh>
  </group>
);

const FernetObj: React.FC = () => (
  <group>
    <mesh castShadow>
       <cylinderGeometry args={[0.11, 0.1, 0.3]} />
       <meshStandardMaterial color="#000" roughness={0.1} metalness={0.5} />
    </mesh>
    <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.05]} />
        <meshStandardMaterial color="#d4a373" roughness={0.3} />
    </mesh>
  </group>
);

const PhoneObj: React.FC = () => (
  <mesh castShadow rotation={[0.5, 0, 0]}>
    <boxGeometry args={[0.12, 0.2, 0.02]} />
    <meshStandardMaterial color="#333" metalness={0.8} roughness={0.2} />
    <mesh position={[0, 0, 0.011]}>
        <planeGeometry args={[0.1, 0.18]} />
        <meshStandardMaterial color="#4cc9f0" emissive="#4cc9f0" emissiveIntensity={0.8} />
    </mesh>
  </mesh>
);

const PizzaObj: React.FC = () => (
  <group rotation={[0.5, 0, 0.5]}>
      <mesh castShadow>
          <coneGeometry args={[0.2, 0.4, 32, 1, true, 0, 0.8]} />
          <meshStandardMaterial color="#f4a261" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.1, 0.05]} rotation={[0.2, 0, 0]}>
          <sphereGeometry args={[0.03, 8, 8]} />
          <meshStandardMaterial color="#d90429" />
      </mesh>
      <mesh position={[0, -0.1, 0.02]} rotation={[0.1, 0, 0]}>
          <sphereGeometry args={[0.03, 8, 8]} />
          <meshStandardMaterial color="#d90429" />
      </mesh>
  </group>
);

const CameraObj: React.FC = () => (
    <group rotation={[0, Math.PI/2, 0]}>
        <mesh castShadow>
            <boxGeometry args={[0.2, 0.15, 0.1]} />
            <meshStandardMaterial color="#111" metalness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.08]} rotation={[Math.PI/2, 0, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.1, 16]} />
            <meshStandardMaterial color="#333" metalness={0.8} />
        </mesh>
    </group>
);

const SwordObj: React.FC = () => (
  <group rotation={[1.5, 0, 0]} position={[0, -0.1, 0]}>
      <mesh castShadow position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.2]} />
          <meshStandardMaterial color="#888" metalness={0.8} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.6]} />
          <meshStandardMaterial color="#ff00ff" emissive="#ff00ff" emissiveIntensity={3} toneMapped={false} />
      </mesh>
  </group>
);

const BalloonObj: React.FC = () => (
  <group position={[0, 0.5, 0]}>
      <mesh castShadow position={[0, 0.3, 0]}>
          <sphereGeometry args={[0.25, 16, 16]} />
          <meshStandardMaterial color="#ef233c" roughness={0.1} metalness={0.1} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, -0.2, 0]}>
          <cylinderGeometry args={[0.005, 0.005, 0.8]} />
          <meshBasicMaterial color="white" opacity={0.5} transparent />
      </mesh>
  </group>
);

export const Character: React.FC<CharacterProps> = ({ 
  skinColor, shirtColor, pantsColor, shoesColor, hat, handItem, glasses, isMoving, isJumping, action, mood
}) => {
  const group = useRef<THREE.Group>(null);
  const bodyGroup = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Mesh>(null);
  const rightArm = useRef<THREE.Group>(null);
  
  const movementWeight = useRef(0);
  const randomOffset = useRef(Math.random() * 100);
  
  const [blink, setBlink] = useState(false);
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 150);
    }, 3000 + Math.random() * 2000);
    return () => clearInterval(blinkInterval);
  }, []);

  const toyMaterialSettings = {
    roughness: 0.3,
    metalness: 0.1,
  };

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime + randomOffset.current;
    const targetWeight = isMoving ? 1 : 0;
    movementWeight.current = THREE.MathUtils.lerp(movementWeight.current, targetWeight, 8 * delta);
    const moveW = movementWeight.current;
    
    if (bodyGroup.current) {
        // Physics-based squashing
        let targetScaleY = 1;
        let targetScaleXZ = 1;

        if (isJumping || action === 'jump') {
            targetScaleY = 1.2;
            targetScaleXZ = 0.8;
        } else if (moveW > 0.1) {
            targetScaleY = 1 + Math.sin(t * 15) * 0.05 * moveW;
            targetScaleXZ = 1 - Math.sin(t * 15) * 0.02 * moveW;
        } 
        
        bodyGroup.current.scale.y = THREE.MathUtils.lerp(bodyGroup.current.scale.y, targetScaleY, 0.2);
        bodyGroup.current.scale.x = THREE.MathUtils.lerp(bodyGroup.current.scale.x, targetScaleXZ, 0.2);
        bodyGroup.current.scale.z = THREE.MathUtils.lerp(bodyGroup.current.scale.z, targetScaleXZ, 0.2);
    }

    if (action && action !== 'idle') {
        const blend = 0.2;
        if (action === 'wave') {
            if (rightArm.current) {
                rightArm.current.rotation.x = THREE.MathUtils.lerp(rightArm.current.rotation.x, -Math.PI + Math.sin(t * 10) * 0.3, blend);
                rightArm.current.rotation.z = THREE.MathUtils.lerp(rightArm.current.rotation.z, Math.PI / 6 + Math.cos(t * 10) * 0.2, blend);
            }
            if (leftArm.current) leftArm.current.rotation.x = THREE.MathUtils.lerp(leftArm.current.rotation.x, 0, blend);
        } else if (action === 'punch') {
            if (rightArm.current) rightArm.current.rotation.x = THREE.MathUtils.lerp(rightArm.current.rotation.x, -1.5 + Math.sin(t * 20) * 0.8, blend);
            if (leftArm.current) leftArm.current.rotation.x = THREE.MathUtils.lerp(leftArm.current.rotation.x, -1.5 + Math.cos(t * 20) * 0.8, blend);
            if (bodyGroup.current) bodyGroup.current.rotation.y = THREE.MathUtils.lerp(bodyGroup.current.rotation.y, Math.sin(t * 20) * 0.3, blend);
        } else if (action === 'selfie') {
            if (rightArm.current) {
                rightArm.current.rotation.x = THREE.MathUtils.lerp(rightArm.current.rotation.x, -2.2, blend);
                rightArm.current.rotation.y = THREE.MathUtils.lerp(rightArm.current.rotation.y, -0.5, blend);
                rightArm.current.rotation.z = THREE.MathUtils.lerp(rightArm.current.rotation.z, -0.2, blend);
            }
            if (bodyGroup.current) bodyGroup.current.rotation.z = THREE.MathUtils.lerp(bodyGroup.current.rotation.z, -0.1, blend);
        } else if (action === 'spin') {
            if (bodyGroup.current) bodyGroup.current.rotation.y += 15 * delta;
            if (rightArm.current) rightArm.current.rotation.z = THREE.MathUtils.lerp(rightArm.current.rotation.z, 1.5, blend);
            if (leftArm.current) leftArm.current.rotation.z = THREE.MathUtils.lerp(leftArm.current.rotation.z, -1.5, blend);
        } else if (action === 'jump') {
             if (bodyGroup.current) bodyGroup.current.position.y = 0.75 + Math.abs(Math.sin(t * 15)) * 0.5;
        } else if (action === 'shrug') {
            if (leftArm.current) {
                leftArm.current.rotation.z = THREE.MathUtils.lerp(leftArm.current.rotation.z, 0.5, blend);
                leftArm.current.rotation.x = THREE.MathUtils.lerp(leftArm.current.rotation.x, 0, blend);
            }
            if (rightArm.current) {
                rightArm.current.rotation.z = THREE.MathUtils.lerp(rightArm.current.rotation.z, -0.5, blend);
                rightArm.current.rotation.x = THREE.MathUtils.lerp(rightArm.current.rotation.x, 0, blend);
            }
            if (bodyGroup.current) bodyGroup.current.position.y = THREE.MathUtils.lerp(bodyGroup.current.position.y, 0.85, blend);
        } else if (action === 'check_watch') {
             if (leftArm.current) {
                 leftArm.current.rotation.x = THREE.MathUtils.lerp(leftArm.current.rotation.x, -1.5, blend);
                 leftArm.current.rotation.y = THREE.MathUtils.lerp(leftArm.current.rotation.y, 0.5, blend);
             }
             if (bodyGroup.current) {
                 bodyGroup.current.rotation.x = THREE.MathUtils.lerp(bodyGroup.current.rotation.x, 0.3, blend); // Tilt head down
                 bodyGroup.current.rotation.y = THREE.MathUtils.lerp(bodyGroup.current.rotation.y, 0.3, blend); // Turn to arm
             }
        }
    } else {
        const speed = 12;
        const amp = 0.6 * moveW;
        
        if (isJumping) {
             if (leftLeg.current) leftLeg.current.rotation.x = THREE.MathUtils.lerp(leftLeg.current.rotation.x, 0.5, 0.2);
             if (rightLeg.current) rightLeg.current.rotation.x = THREE.MathUtils.lerp(rightLeg.current.rotation.x, -0.5, 0.2);
             if (leftArm.current) leftArm.current.rotation.x = THREE.MathUtils.lerp(leftArm.current.rotation.x, -2.5, 0.2);
             if (rightArm.current) rightArm.current.rotation.x = THREE.MathUtils.lerp(rightArm.current.rotation.x, -2.5, 0.2);
             if (bodyGroup.current) {
                 bodyGroup.current.rotation.y = THREE.MathUtils.lerp(bodyGroup.current.rotation.y, 0, 0.1);
                 bodyGroup.current.rotation.z = THREE.MathUtils.lerp(bodyGroup.current.rotation.z, 0, 0.1);
             }
        } else {
             // WALK
             if (leftLeg.current) leftLeg.current.rotation.x = Math.sin(t * speed) * amp;
             if (rightLeg.current) rightLeg.current.rotation.x = Math.sin(t * speed + Math.PI) * amp;
             if (leftArm.current) leftArm.current.rotation.x = Math.sin(t * speed + Math.PI) * amp;
             if (rightArm.current) {
                 const isHolding = handItem !== 'none' && handItem !== 'phone';
                 if (!isHolding) {
                     rightArm.current.rotation.x = Math.sin(t * speed) * amp;
                     rightArm.current.rotation.y = THREE.MathUtils.lerp(rightArm.current.rotation.y, 0, 0.1);
                     rightArm.current.rotation.z = THREE.MathUtils.lerp(rightArm.current.rotation.z, 0, 0.1);
                 } else {
                     rightArm.current.rotation.x = THREE.MathUtils.lerp(rightArm.current.rotation.x, -0.5, 0.1);
                 }
             }

             // IDLE (When stop)
             if (bodyGroup.current) {
                 // Reset core positions/rotations that might have been offset by mood
                 let targetY = 0.75 + Math.abs(Math.sin(t * speed)) * 0.1 * moveW;
                 let targetRotX = 0;
                 let targetRotZ = 0;
                 let targetRotY = 0;
                 
                 if (moveW < 0.1) {
                     // --- COMPLEX IDLE ANIMATIONS ---
                     const weightShift = Math.sin(t * 1.5) * 0.03;
                     bodyGroup.current.position.x = THREE.MathUtils.lerp(bodyGroup.current.position.x, weightShift, 0.05);

                     // Mood: CHILL
                     if (mood === 'chill') {
                        targetRotX = 0.05; // Slouch
                        targetRotZ = Math.sin(t) * 0.05 + weightShift;
                        
                        // Look at phone logic
                        if (handItem === 'phone' && rightArm.current && Math.sin(t * 0.5) > 0.5) {
                             // Lift arm to look at phone
                             rightArm.current.rotation.x = THREE.MathUtils.lerp(rightArm.current.rotation.x, -1.8, 0.05);
                             rightArm.current.rotation.y = THREE.MathUtils.lerp(rightArm.current.rotation.y, -0.5, 0.05);
                             // Tilt head down
                             targetRotX = 0.2;
                        } else {
                            // Reset arm if not looking
                            if (rightArm.current) {
                                rightArm.current.rotation.x = THREE.MathUtils.lerp(rightArm.current.rotation.x, -0.5, 0.05);
                                rightArm.current.rotation.y = THREE.MathUtils.lerp(rightArm.current.rotation.y, 0, 0.05);
                            }
                        }
                     } 
                     // Mood: HYPER
                     else if (mood === 'hyper') {
                        targetRotY = Math.sin(t * 10) * 0.05; // Jitter
                        // Foot tapping or fast breathing
                        targetY = 0.75 + Math.abs(Math.sin(t * 8)) * 0.01; 
                        
                        // Occasional fast leg movement (foot tap)
                        if (rightLeg.current) {
                            const tap = Math.sin(t * 15);
                            rightLeg.current.rotation.x = tap > 0.5 ? 0.2 : 0;
                        }
                     } 
                     // Mood: HAPPY
                     else {
                        targetRotZ = Math.sin(t * 2) * 0.02 - weightShift;
                        // Occasional little hop of joy
                        if (Math.sin(t * 0.8) > 0.95) {
                             targetY = 0.85; // Hop
                        }
                     }

                     // Breathing
                     bodyGroup.current.scale.y = 1 + Math.sin(t * (mood === 'hyper' ? 8 : 2)) * (mood === 'hyper' ? 0.005 : 0.01);
                 } else {
                     // Walking overrides
                     if (rightArm.current && handItem !== 'none' && handItem !== 'phone') {
                        // Keep carrying item
                     } else if (rightArm.current && handItem === 'phone') {
                         // Reset phone position
                         rightArm.current.rotation.x = THREE.MathUtils.lerp(rightArm.current.rotation.x, -0.5, 0.1);
                         rightArm.current.rotation.y = THREE.MathUtils.lerp(rightArm.current.rotation.y, 0, 0.1);
                     }
                 }

                 // Apply targets
                 bodyGroup.current.position.y = THREE.MathUtils.lerp(bodyGroup.current.position.y, targetY, 0.2);
                 bodyGroup.current.rotation.x = THREE.MathUtils.lerp(bodyGroup.current.rotation.x, targetRotX, 0.1);
                 bodyGroup.current.rotation.y = THREE.MathUtils.lerp(bodyGroup.current.rotation.y, targetRotY, 0.1);
                 bodyGroup.current.rotation.z = THREE.MathUtils.lerp(bodyGroup.current.rotation.z, targetRotZ, 0.1);
             }
        }
    }
  });

  return (
    <group ref={group}>
      <group ref={bodyGroup} position={[0, 0.75, 0]}>
        <group position={[0, 0.45, 0]}>
            <mesh castShadow>
                <sphereGeometry args={[0.3, 32, 32]} />
                <meshStandardMaterial color={skinColor} {...toyMaterialSettings} />
            </mesh>

            <group position={[0, 0, -0.26]} rotation={[0, Math.PI, 0]}> 
                <mesh position={[-0.1, 0.05, 0]} scale={[1, blink ? 0.1 : 1, 1]}>
                    <sphereGeometry args={[0.04, 16, 16]} />
                    <meshStandardMaterial color="black" roughness={0.1} />
                </mesh>
                <mesh position={[0.1, 0.05, 0]} scale={[1, blink ? 0.1 : 1, 1]}>
                    <sphereGeometry args={[0.04, 16, 16]} />
                    <meshStandardMaterial color="black" roughness={0.1} />
                </mesh>
                <mesh position={[-0.1, 0.15, -0.02]} rotation={[0, 0, -0.2]}>
                    <boxGeometry args={[0.1, 0.02, 0.02]} />
                    <meshStandardMaterial color="#3e2723" />
                </mesh>
                    <mesh position={[0.1, 0.15, -0.02]} rotation={[0, 0, 0.2]}>
                    <boxGeometry args={[0.1, 0.02, 0.02]} />
                    <meshStandardMaterial color="#3e2723" />
                </mesh>
                <mesh position={[-0.15, -0.05, 0]}>
                    <circleGeometry args={[0.03]} />
                    <meshBasicMaterial color="#ffadad" transparent opacity={0.5} />
                </mesh>
                <mesh position={[0.15, -0.05, 0]}>
                    <circleGeometry args={[0.03]} />
                    <meshBasicMaterial color="#ffadad" transparent opacity={0.5} />
                </mesh>
                    <mesh position={[0, -0.1, 0]}>
                    <torusGeometry args={[0.03, 0.01, 8, 16, Math.PI]} />
                    <meshBasicMaterial color="#333" />
                </mesh>
            </group>
            {hat === 'piluso' && <PilusoHat color={shirtColor} />}
            {hat === 'cap' && <CapHat color={shirtColor} />}
            {hat === 'ears' && <CatEars />}
            {hat === 'tophat' && <TopHat />}
            {hat === 'cowboy' && <CowboyHat />}
            {hat === 'crown' && <CrownHat />}
            {hat === 'party' && <PartyHat />}
            {glasses === 'shades' && <Shades />}
            {glasses === 'nerd' && <NerdGlasses />}
            {glasses === 'cyber' && <CyberGlasses />}
            {glasses === 'cyclops' && <CyclopsGlasses />}
            {glasses === '3d' && <ThreeDGlasses />}
        </group>

        <mesh position={[0, 0, 0]} castShadow>
                <cylinderGeometry args={[0.2, 0.25, 0.5, 16]} />
                <meshStandardMaterial color={shirtColor} {...toyMaterialSettings} />
        </mesh>
        
        <group position={[0, 0.15, 0]}>
            <mesh ref={leftArm} position={[-0.32, 0, 0]}>
                <capsuleGeometry args={[0.08, 0.4]} />
                <meshStandardMaterial color={skinColor} {...toyMaterialSettings} />
            </mesh>
            <group ref={rightArm} position={[0.32, 0, 0]}>
                    <mesh position={[0, -0.05, 0]}>
                    <capsuleGeometry args={[0.08, 0.4]} />
                    <meshStandardMaterial color={skinColor} {...toyMaterialSettings} />
                    </mesh>
                    <group position={[0, -0.25, 0.1]} rotation={[1.5, 0, 0]}>
                    {handItem === 'mate' && <MateObj />}
                    {handItem === 'fernet' && <FernetObj />}
                    {handItem === 'phone' && <PhoneObj />}
                    {handItem === 'pizza' && <PizzaObj />}
                    {handItem === 'camera' && <CameraObj />}
                    {handItem === 'sword' && <SwordObj />}
                    {handItem === 'balloon' && <BalloonObj />}
                    </group>
            </group>
        </group>
      </group>

      <group position={[0, 0.4, 0]}>
            <group ref={leftLeg} position={[-0.12, -0.2, 0]}>
                <mesh position={[0, -0.02, 0]} castShadow>
                    <cylinderGeometry args={[0.09, 0.08, 0.38, 12]} />
                    <meshStandardMaterial color={pantsColor} {...toyMaterialSettings} />
                </mesh>
                <mesh position={[0, -0.22, 0.05]} castShadow>
                     <boxGeometry args={[0.1, 0.08, 0.18]} />
                     <meshStandardMaterial color={shoesColor} {...toyMaterialSettings} />
                </mesh>
            </group>
            <group ref={rightLeg} position={[0.12, -0.2, 0]}>
                <mesh position={[0, -0.02, 0]} castShadow>
                    <cylinderGeometry args={[0.09, 0.08, 0.38, 12]} />
                    <meshStandardMaterial color={pantsColor} {...toyMaterialSettings} />
                </mesh>
                <mesh position={[0, -0.22, 0.05]} castShadow>
                     <boxGeometry args={[0.1, 0.08, 0.18]} />
                     <meshStandardMaterial color={shoesColor} {...toyMaterialSettings} />
                </mesh>
            </group>
      </group>
    </group>
  );
};