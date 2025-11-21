
import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Text, Instance, Instances } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ChatBubbleProps {
  message: string | null;
}

// --- CONFETTI SYSTEM ---
const Confetti = ({ position }: { position: THREE.Vector3 }) => {
  const count = 40;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const particles = useMemo(() => {
    return Array.from({ length: count }).map(() => ({
      pos: position.clone().add(new THREE.Vector3((Math.random()-0.5), 0, (Math.random()-0.5))),
      vel: new THREE.Vector3((Math.random()-0.5)*6, Math.random()*8 + 2, (Math.random()-0.5)*6),
      color: new THREE.Color().setHSL(Math.random(), 1, 0.6),
      rot: new THREE.Vector3(Math.random()*Math.PI, Math.random()*Math.PI, 0),
      rotSpeed: Math.random() * 10
    }));
  }, [position]);

  const [finished, setFinished] = useState(false);

  useFrame((state, delta) => {
    if (!meshRef.current || finished) return;
    let activeCount = 0;
    
    particles.forEach((p, i) => {
      // Physics
      p.vel.y -= 15 * delta; // Gravity
      p.vel.x *= 0.98; // Air resistance
      p.vel.z *= 0.98;
      
      p.pos.add(p.vel.clone().multiplyScalar(delta));
      p.rot.x += p.rotSpeed * delta;
      p.rot.y += p.rotSpeed * delta;

      if (p.pos.y > 0) activeCount++;

      dummy.position.copy(p.pos);
      dummy.rotation.set(p.rot.x, p.rot.y, p.rot.z);
      dummy.scale.setScalar(0.08);
      dummy.updateMatrix();
      
      meshRef.current!.setMatrixAt(i, dummy.matrix);
      meshRef.current!.setColorAt(i, p.color);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;

    if (activeCount === 0) setFinished(true);
  });

  if (finished) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial side={THREE.DoubleSide} />
    </instancedMesh>
  );
};

// --- INDIVIDUAL BUBBLE COMPONENT ---
// Manages its own physics state to avoid React Render Loop overhead and mutation errors
const Bubble = ({ 
    id, 
    text, 
    isHeavy, 
    isFun, 
    onComplete 
}: { 
    id: number, 
    text: string, 
    isHeavy: boolean, 
    isFun: boolean, 
    onComplete: (id: number) => void 
}) => {
    const group = useRef<THREE.Group>(null);
    const textRef = useRef<any>(null);
    
    // Mutable physics state in ref
    const state = useRef({
        pos: new THREE.Vector3(0, 2.5, 0),
        vel: new THREE.Vector3(
            (Math.random() - 0.5) * 0.5,
            isHeavy ? 5 : 1.5, // Heavy bubbles shoot up fast then fall
            (Math.random() - 0.5) * 0.5
        ),
        scale: 0,
        life: isHeavy ? 4.0 : 3.0,
        rot: 0
    });

    useFrame((_, delta) => {
        if (!group.current) return;
        const s = state.current;

        // 1. Update Physics
        if (isHeavy) {
            // Heavy Object Physics
            s.vel.y -= 15 * delta; // Heavy Gravity
            
            // Floor Bounce
            if (s.pos.y <= 0.2 && s.vel.y < 0) {
                s.vel.y *= -0.6; // Bounciness
                s.vel.x *= 0.8;  // Friction
                s.vel.z *= 0.8;
                s.pos.y = 0.2;
                
                // Camera shake effect could trigger here
            }
            
            // Jitter/Anger
            s.rot = Math.sin(Date.now() * 0.05) * 0.1;
        } else {
            // Soap Bubble Physics
            s.vel.y *= 0.95; // Drag
            s.vel.y += 1.0 * delta; // Buoyancy
            s.pos.x += Math.sin(Date.now() * 0.003 + id) * 0.01; // Wind
        }

        s.pos.add(s.vel.clone().multiplyScalar(delta));

        // 2. Update Visuals
        group.current.position.copy(s.pos);
        group.current.rotation.z = s.rot;
        
        // Lifecycle Scaling
        let targetScale = isHeavy ? 2.5 : 1; // Heavy is HUGE
        if (s.life < 0.5) targetScale = 0; // Shrink at death
        
        s.scale = THREE.MathUtils.lerp(s.scale, targetScale, delta * 5);
        group.current.scale.setScalar(s.scale);

        // 3. Life Check
        s.life -= delta;
        if (s.life <= 0) {
            onComplete(id);
        }
    });

    return (
        <group ref={group} position={[0, 2.5, 0]}>
            {isFun && <Confetti position={new THREE.Vector3(0,0,0)} />}
            <Text
                ref={textRef}
                font="https://fonts.gstatic.com/s/roboto/v18/KFOmCnqEu92Fr1Mu4mxM.woff"
                fontSize={0.4}
                maxWidth={6}
                lineHeight={1}
                textAlign="center"
                anchorX="center"
                anchorY="middle"
                color={isFun ? "#ff00ff" : (isHeavy ? "#ff3333" : "white")}
                outlineWidth={isHeavy ? 0.04 : 0.02}
                outlineColor="black"
            >
                {text}
                {/* Glow for fun text */}
                {(isFun || isHeavy) && (
                    <meshStandardMaterial 
                        color={isHeavy ? "#ff0000" : "#ff00ff"} 
                        emissive={isHeavy ? "#ff0000" : "#ff00ff"} 
                        emissiveIntensity={2} 
                        toneMapped={false} 
                    />
                )}
            </Text>
            
            {/* Bubble Sphere for standard messages */}
            {!isHeavy && (
                <mesh position={[0, 0, -0.1]}>
                    <sphereGeometry args={[0.5, 16, 16]} />
                    <meshStandardMaterial 
                        color="white" 
                        transparent 
                        opacity={0.15} 
                        roughness={0} 
                        metalness={0.9}
                        side={THREE.DoubleSide}
                    />
                </mesh>
            )}
        </group>
    );
};

// --- MAIN CONTROLLER ---
export const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const [bubbles, setBubbles] = useState<{id: number, text: string, isHeavy: boolean, isFun: boolean}[]>([]);

  useEffect(() => {
    if (message) {
      const isHeavy = message === message.toUpperCase() && message.length > 2 && /[A-Z]/.test(message);
      const isFun = /jaja|lol|lmao|haha/i.test(message);
      
      const newBubble = {
          id: Date.now() + Math.random(),
          text: message,
          isHeavy,
          isFun
      };
      
      setBubbles(prev => [...prev, newBubble]);
    }
  }, [message]);

  const removeBubble = (id: number) => {
      setBubbles(prev => prev.filter(b => b.id !== id));
  };

  return (
    <group>
      {bubbles.map(b => (
        <Bubble 
            key={b.id} 
            {...b} 
            onComplete={removeBubble} 
        />
      ))}
    </group>
  );
};
