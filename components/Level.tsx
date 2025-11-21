
import React, { useMemo, useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { NeonSign } from './NeonSign';
import { GRID_STEP, BLOCK_SIZE, STREET_WIDTH } from '../worldData';

// --- AUDIO REACTIVE HOOK ---
const useAudioBeat = () => {
    const [beat, setBeat] = useState(0);
    useFrame((state) => {
        const time = state.clock.elapsedTime;
        const bpm = 120;
        const val = Math.sin(time * (bpm / 60) * Math.PI);
        const pulse = val > 0.8 ? 1 : 0; 
        setBeat(THREE.MathUtils.lerp(beat, pulse, 0.2));
    });
    return beat;
};

// --- TRAFFIC LIGHT SYSTEM ---
type TrafficState = 'RED' | 'YELLOW' | 'GREEN';

const useTrafficSystem = (offset: number = 0) => {
    const [state, setState] = useState<TrafficState>('GREEN');
    
    useEffect(() => {
        let timer: any;
        const cycle = () => {
            setState('GREEN');
            timer = setTimeout(() => {
                setState('YELLOW');
                timer = setTimeout(() => {
                    setState('RED');
                    timer = setTimeout(() => {
                        cycle();
                    }, 5000); // Red Duration
                }, 2000); // Yellow Duration
            }, 5000); // Green Duration
        };
        
        const initialDelay = setTimeout(cycle, offset);
        return () => { clearTimeout(timer); clearTimeout(initialDelay); };
    }, [offset]);

    return state;
};

// --- PROPS ---

const FireHydrant: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({ position, rotation = [0,0,0] }) => (
    <group position={position} rotation={rotation as any}>
        {/* Base Body */}
        <mesh castShadow position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.15, 0.18, 0.6, 8]} />
            <meshStandardMaterial color="#e63946" roughness={0.4} metalness={0.3} />
        </mesh>
        {/* Top Cap */}
        <mesh castShadow position={[0, 0.65, 0]}>
            <sphereGeometry args={[0.16, 16, 16, 0, Math.PI*2, 0, Math.PI/2]} />
            <meshStandardMaterial color="#e63946" roughness={0.4} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.75, 0]}>
             <boxGeometry args={[0.1, 0.1, 0.1]} />
             <meshStandardMaterial color="#8d99ae" />
        </mesh>
        {/* Nozzles */}
        <mesh position={[0.12, 0.45, 0]} rotation={[0, 0, -Math.PI/2]}>
            <cylinderGeometry args={[0.08, 0.1, 0.15]} />
            <meshStandardMaterial color="#8d99ae" />
        </mesh>
        <mesh position={[-0.12, 0.45, 0]} rotation={[0, 0, Math.PI/2]}>
            <cylinderGeometry args={[0.08, 0.1, 0.15]} />
            <meshStandardMaterial color="#8d99ae" />
        </mesh>
         <mesh position={[0, 0.45, 0.12]} rotation={[Math.PI/2, 0, 0]}>
            <cylinderGeometry args={[0.08, 0.1, 0.15]} />
            <meshStandardMaterial color="#8d99ae" />
        </mesh>
    </group>
);

const TrafficLight: React.FC<{ position: [number, number, number], rotation?: [number, number, number], delay?: number }> = ({ position, rotation = [0,0,0], delay = 0 }) => {
    const state = useTrafficSystem(delay);
    
    return (
        <group position={position} rotation={rotation as any}>
             {/* Pole */}
            <mesh position={[0, 2, 0]}>
                <cylinderGeometry args={[0.1, 0.15, 4, 8]} />
                <meshStandardMaterial color="#333" />
            </mesh>
            {/* Box */}
            <mesh position={[0, 3.5, 0]}>
                <boxGeometry args={[0.5, 1.2, 0.4]} />
                <meshStandardMaterial color="#111" />
            </mesh>
            
            {/* Lights */}
            <mesh position={[0, 3.8, 0.21]}>
                <circleGeometry args={[0.12, 16]} />
                <meshStandardMaterial 
                    color="#ff0000" 
                    emissive="#ff0000" 
                    emissiveIntensity={state === 'RED' ? 5 : 0.2} 
                    toneMapped={false}
                />
            </mesh>
            <mesh position={[0, 3.5, 0.21]}>
                <circleGeometry args={[0.12, 16]} />
                <meshStandardMaterial 
                    color="#ffaa00" 
                    emissive="#ffaa00" 
                    emissiveIntensity={state === 'YELLOW' ? 5 : 0.2} 
                    toneMapped={false}
                />
            </mesh>
            <mesh position={[0, 3.2, 0.21]}>
                <circleGeometry args={[0.12, 16]} />
                <meshStandardMaterial 
                    color="#00ff00" 
                    emissive="#00ff00" 
                    emissiveIntensity={state === 'GREEN' ? 5 : 0.2} 
                    toneMapped={false}
                />
            </mesh>
        </group>
    );
};

const Tree: React.FC<{ position: [number, number, number] }> = ({ position }) => (
    <group position={position}>
        <mesh castShadow position={[0, 1.5, 0]}>
            <cylinderGeometry args={[0.2, 0.3, 3, 8]} />
            <meshStandardMaterial color="#5d4037" />
        </mesh>
        <mesh castShadow position={[0, 3.5, 0]}>
            <dodecahedronGeometry args={[1.8]} />
            <meshStandardMaterial color="#2d6a4f" roughness={0.8} />
        </mesh>
        <mesh castShadow position={[0, 5, 0]} scale={[0.8, 0.8, 0.8]}>
            <dodecahedronGeometry args={[1.5]} />
            <meshStandardMaterial color="#40916c" roughness={0.8} />
        </mesh>
    </group>
);

const Bench: React.FC<{ position: [number, number, number], rotation?: [number, number, number] }> = ({ position, rotation = [0,0,0] }) => (
    <group position={position} rotation={rotation as any}>
        <mesh castShadow position={[0, 0.4, 0]}>
            <boxGeometry args={[2, 0.1, 0.6]} />
            <meshStandardMaterial color="#8d5524" />
        </mesh>
        <mesh position={[-0.8, 0.2, 0]}>
            <boxGeometry args={[0.1, 0.4, 0.5]} />
            <meshStandardMaterial color="#333" />
        </mesh>
        <mesh position={[0.8, 0.2, 0]}>
            <boxGeometry args={[0.1, 0.4, 0.5]} />
            <meshStandardMaterial color="#333" />
        </mesh>
    </group>
);

// Explicit Obstacle Mesh (e.g., Crate or Barrier)
const ObstacleMesh: React.FC<{ position: [number, number, number] }> = ({ position }) => (
    <group position={position}>
        <mesh castShadow position={[0, 0.5, 0]}>
            <boxGeometry args={[1.2, 1.2, 1.2]} />
            <meshStandardMaterial color="#8b4513" roughness={0.9} />
        </mesh>
        {/* Diagonal Cross Bracing Texture Simulation */}
        <mesh position={[0, 0.5, 0.61]}>
             <boxGeometry args={[1.1, 0.1, 0.02]} />
             <meshStandardMaterial color="#5c2e0b" />
        </mesh>
        <mesh position={[0, 0.5, 0.61]} rotation={[0,0,Math.PI/4]}>
             <boxGeometry args={[1.4, 0.1, 0.02]} />
             <meshStandardMaterial color="#5c2e0b" />
        </mesh>
        <mesh position={[0, 0.5, 0.61]} rotation={[0,0,-Math.PI/4]}>
             <boxGeometry args={[1.4, 0.1, 0.02]} />
             <meshStandardMaterial color="#5c2e0b" />
        </mesh>
    </group>
);

const Fountain: React.FC<{ position: [number, number, number], beat: number }> = ({ position, beat }) => {
    const particles = useMemo(() => {
        return new Array(20).fill(0).map(() => ({
            offset: Math.random() * 10,
            speed: 0.5 + Math.random() * 0.5,
            angle: Math.random() * Math.PI * 2
        }));
    }, []);

    const particleRef = useRef<THREE.Group>(null);
    useFrame((state) => {
        if(particleRef.current) {
            particleRef.current.rotation.y += 0.01;
            particleRef.current.children.forEach((child: any, i) => {
                 const t = state.clock.elapsedTime + particles[i].offset;
                 const y = (t * particles[i].speed) % 2;
                 child.position.y = y;
                 child.scale.setScalar(1 - y/2);
            });
        }
    });

    return (
        <group position={position}>
            {/* Base */}
            <mesh castShadow receiveShadow position={[0, 0.3, 0]}>
                <cylinderGeometry args={[2.5, 3, 0.6, 16]} />
                <meshStandardMaterial color="#ccc" roughness={0.6} />
            </mesh>
            {/* Water */}
            <mesh position={[0, 0.65, 0]} rotation={[-Math.PI/2, 0, 0]}>
                <circleGeometry args={[2.2, 32]} />
                <meshStandardMaterial color="#4cc9f0" transparent opacity={0.8} emissive="#4cc9f0" emissiveIntensity={0.2} />
            </mesh>
            {/* Center Spout */}
            <mesh position={[0, 1, 0]}>
                <cylinderGeometry args={[0.3, 0.4, 1.5, 8]} />
                <meshStandardMaterial color="#aaa" />
            </mesh>
            
            {/* Splashes */}
            <group position={[0, 1.8, 0]} ref={particleRef}>
                {particles.map((p, i) => (
                    <mesh key={i} position={[Math.cos(p.angle)*0.2, 0, Math.sin(p.angle)*0.2]}>
                         <boxGeometry args={[0.1, 0.1, 0.1]} />
                         <meshBasicMaterial color="#e0f7fa" />
                    </mesh>
                ))}
            </group>
            
            {/* Fountain Light - Adds the glow requested */}
            <pointLight position={[0, 2, 0]} color="#00ffff" intensity={2} distance={8} decay={2} />
        </group>
    );
};

const Sidewalk: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <mesh position={[position[0], 0.1, position[2]]} receiveShadow>
      <boxGeometry args={[BLOCK_SIZE, 0.2, BLOCK_SIZE]} />
      <meshStandardMaterial color="#999" roughness={0.8} />
  </mesh>
);

const RoadMarkings: React.FC = () => {
    const lines = [];
    const zebras = [];
    
    const limits = [-1.5, -0.5, 0.5, 1.5]; // Street centers relative to grid
    const streetLocs = limits.map(l => l * GRID_STEP);
    const gridRange = 2.5 * GRID_STEP; 

    // Double Yellow Lines
    streetLocs.forEach((loc, i) => {
        // Along Z axis
        lines.push(
            <group key={`y-z-${i}`} position={[loc, 0.02, 0]}>
                 <mesh rotation={[-Math.PI/2, 0, 0]} position={[-0.15, 0, 0]} receiveShadow>
                    <planeGeometry args={[0.1, gridRange * 2]} />
                    <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.2} />
                 </mesh>
                 <mesh rotation={[-Math.PI/2, 0, 0]} position={[0.15, 0, 0]} receiveShadow>
                    <planeGeometry args={[0.1, gridRange * 2]} />
                    <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.2} />
                 </mesh>
            </group>
        );
        // Along X axis
        lines.push(
            <group key={`y-x-${i}`} position={[0, 0.02, loc]}>
                 <mesh rotation={[-Math.PI/2, 0, Math.PI/2]} position={[0, 0, -0.15]} receiveShadow>
                    <planeGeometry args={[0.1, gridRange * 2]} />
                    <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.2} />
                 </mesh>
                 <mesh rotation={[-Math.PI/2, 0, Math.PI/2]} position={[0, 0, 0.15]} receiveShadow>
                    <planeGeometry args={[0.1, gridRange * 2]} />
                    <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.2} />
                 </mesh>
            </group>
        );
    });

    // Zebras
    streetLocs.forEach((xLoc, xi) => {
        streetLocs.forEach((zLoc, zi) => {
            const offset = 6; 
            // Cross X-street
            zebras.push(
                <group key={`z-x-${xi}-${zi}`} position={[xLoc, 0.03, zLoc]}>
                     <group position={[0, 0, offset]}>
                        {Array.from({length: 6}).map((_, i) => (
                            <mesh key={i} position={[0, 0, i*0.8]} rotation={[-Math.PI/2, 0, 0]}>
                                <planeGeometry args={[6, 0.4]} />
                                <meshStandardMaterial color="white" emissive="white" emissiveIntensity={0.2} />
                            </mesh>
                        ))}
                     </group>
                     <group position={[0, 0, -offset - 4]}>
                        {Array.from({length: 6}).map((_, i) => (
                            <mesh key={i} position={[0, 0, i*0.8]} rotation={[-Math.PI/2, 0, 0]}>
                                <planeGeometry args={[6, 0.4]} />
                                <meshStandardMaterial color="white" emissive="white" emissiveIntensity={0.2} />
                            </mesh>
                        ))}
                     </group>
                </group>
            );
            // Cross Z-street
            zebras.push(
                <group key={`z-z-${xi}-${zi}`} position={[xLoc, 0.03, zLoc]}>
                     <group position={[offset, 0, 0]}>
                        {Array.from({length: 6}).map((_, i) => (
                            <mesh key={i} position={[i*0.8, 0, 0]} rotation={[-Math.PI/2, 0, Math.PI/2]}>
                                <planeGeometry args={[6, 0.4]} />
                                <meshStandardMaterial color="white" emissive="white" emissiveIntensity={0.2} />
                            </mesh>
                        ))}
                     </group>
                     <group position={[-offset - 4, 0, 0]}>
                        {Array.from({length: 6}).map((_, i) => (
                            <mesh key={i} position={[i*0.8, 0, 0]} rotation={[-Math.PI/2, 0, Math.PI/2]}>
                                <planeGeometry args={[6, 0.4]} />
                                <meshStandardMaterial color="white" emissive="white" emissiveIntensity={0.2} />
                            </mesh>
                        ))}
                     </group>
                </group>
            );
        });
    });

    return <group>{lines}{zebras}</group>;
}

const ParkBlock: React.FC<{ position: [number, number, number], beat: number }> = ({ position, beat }) => {
    return (
        <group position={position}>
            {/* Grass */}
            <mesh receiveShadow position={[0, 0.05, 0]} rotation={[-Math.PI/2, 0, 0]}>
                <planeGeometry args={[BLOCK_SIZE, BLOCK_SIZE]} />
                <meshStandardMaterial color="#40916c" roughness={1} />
            </mesh>
            
            <Fountain position={[0, 0, 0]} beat={beat} />
            
            <Tree position={[-8, 0, -8]} />
            <Tree position={[8, 0, 8]} />
            <Tree position={[-8, 0, 8]} />
            <Tree position={[8, 0, -8]} />

            <Bench position={[0, 0, -5]} />
            <Bench position={[0, 0, 5]} rotation={[0, Math.PI, 0]} />
            <Bench position={[-5, 0, 0]} rotation={[0, Math.PI/2, 0]} />
            <Bench position={[5, 0, 0]} rotation={[0, -Math.PI/2, 0]} />
            
            {/* Hydrants in Park */}
            <FireHydrant position={[12, 0.2, 12]} />

            {/* Extra Obstacles */}
            <ObstacleMesh position={[6, 0, 6]} />
            <ObstacleMesh position={[-6, 0, -6]} />
        </group>
    );
};

const DetailedBuilding: React.FC<{ position: [number, number, number], height: number, beat: number, variant?: 'modern' | 'brick' | 'art_deco' }> = ({ position, height, beat, variant = 'modern' }) => {
    const windows = useMemo(() => {
        const wins = [];
        const floors = Math.floor(height / 2.5);
        const width = BLOCK_SIZE - 8;
        const cols = Math.floor(width / 2.5);
        
        for(let f=1; f<floors; f++) {
            for(let c=0; c<cols; c++) {
                if (Math.random() > 0.8) continue; // Random lights off
                wins.push({
                    x: (c * 2.5) - (width/2) + 1.25,
                    y: f * 2.5,
                    z: (BLOCK_SIZE - 6) / 2 + 0.05,
                    id: Math.random()
                });
            }
        }
        return wins;
    }, [height]);

    const color = variant === 'brick' ? '#a05a2c' : (variant === 'art_deco' ? '#4a4e69' : '#777');

    return (
        <group position={position}>
            {/* Main Structure */}
            <mesh castShadow receiveShadow position={[0, height/2, 0]}>
                <boxGeometry args={[BLOCK_SIZE - 6, height, BLOCK_SIZE - 6]} />
                <meshStandardMaterial color={color} roughness={0.7} />
            </mesh>
            
            {/* Roof Rim */}
            <mesh position={[0, height, 0]}>
                 <boxGeometry args={[BLOCK_SIZE - 5, 0.5, BLOCK_SIZE - 5]} />
                 <meshStandardMaterial color="#333" />
            </mesh>

            {/* Windows (Front Face Only for optimization) */}
            {windows.map((w, i) => (
                 <mesh key={i} position={[w.x, w.y, w.z]}>
                     <planeGeometry args={[1.5, 1.5]} />
                     <meshStandardMaterial 
                        color={w.id > 0.5 ? "#ffffcc" : "#ffaa00"} 
                        emissive={w.id > 0.5 ? "#ffffcc" : "#ffaa00"}
                        emissiveIntensity={(w.id > 0.5 ? 0.5 : 0.2) + beat * 0.5} 
                        toneMapped={false}
                     />
                 </mesh>
            ))}

            {/* Simple Entrance */}
            <mesh position={[0, 1.5, (BLOCK_SIZE - 6)/2 + 0.1]}>
                <boxGeometry args={[4, 3, 0.2]} />
                <meshStandardMaterial color="#222" />
            </mesh>
        </group>
    );
};

const Car: React.FC<{ startPos: [number, number, number], axis: 'x' | 'z', speed: number }> = ({ startPos, axis, speed }) => {
    const ref = useRef<THREE.Group>(null);
    const [offset, setOffset] = useState(Math.random() * 100);
    const color = useMemo(() => ['#d90429', '#ffffff', '#f72585', '#3a0ca3'][Math.floor(Math.random()*4)], []);

    useFrame((state, delta) => {
        if (!ref.current) return;
        const dist = (state.clock.elapsedTime * speed + offset) % 200;
        const pos = dist - 100; // -100 to 100 range

        if (axis === 'x') {
            ref.current.position.set(pos, 0.5, startPos[2]);
            ref.current.rotation.y = speed > 0 ? Math.PI/2 : -Math.PI/2;
        } else {
            ref.current.position.set(startPos[0], 0.5, pos);
            ref.current.rotation.y = speed > 0 ? 0 : Math.PI;
        }
    });

    return (
        <group ref={ref}>
            <mesh castShadow position={[0, 0.5, 0]}>
                <boxGeometry args={[1.8, 0.8, 4]} />
                <meshStandardMaterial color={color} />
            </mesh>
            <mesh position={[0, 1, -0.5]}>
                <boxGeometry args={[1.6, 0.6, 2]} />
                <meshStandardMaterial color="#333" />
            </mesh>
            {/* Headlights */}
            <mesh position={[0.6, 0.6, 2]} rotation={[0, 0, 0]}>
                <sphereGeometry args={[0.2]} />
                <meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={2} />
            </mesh>
            <mesh position={[-0.6, 0.6, 2]} rotation={[0, 0, 0]}>
                <sphereGeometry args={[0.2]} />
                <meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={2} />
            </mesh>
        </group>
    );
};

const StreetLamp: React.FC<{ position: [number, number, number], rotation?: [number, number, number], beat: number }> = ({ position, rotation = [0,0,0], beat }) => {
    return (
        <group position={position} rotation={rotation as any}>
            <mesh position={[0, 2, 0]}>
                <cylinderGeometry args={[0.08, 0.12, 4, 8]} />
                <meshStandardMaterial color="#222" />
            </mesh>
            <group position={[0, 4.0, 1.0]} rotation={[0.2, 0, 0]}>
                <mesh>
                    <coneGeometry args={[0.3, 0.4, 8]} />
                    <meshStandardMaterial color="#111" />
                </mesh>
                <mesh position={[0, -0.1, 0]}>
                    <sphereGeometry args={[0.15, 16, 16]} />
                    <meshStandardMaterial 
                        color="#fff" 
                        emissive="#ffaa00" 
                        emissiveIntensity={5 + beat * 2} // Stronger emissive to simulate light
                        toneMapped={false} 
                    />
                </mesh>
            </group>
        </group>
    );
};

export const Level: React.FC = () => {
    const beat = useAudioBeat();

    const gridPositions = useMemo(() => {
        const pos = [];
        const offset = 2;
        for(let x=-offset; x<=offset; x++){
            for(let z=-offset; z<=offset; z++){
                if(x===0 && z===0) continue;
                // Deterministic generation to match worldData collision logic
                const seed = Math.abs(x * 7 + z * 13);
                const isTall = seed % 3 === 0;
                const height = isTall ? 20 : 8 + (seed % 5);
                const variant = seed % 2 === 0 ? 'modern' : 'brick';
                
                pos.push({ x, z, height, variant });
            }
        }
        return pos;
    }, []);

    return (
        <group>
            {/* Asphalt Ground */}
            <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, 0, 0]} receiveShadow>
                <planeGeometry args={[300, 300]} />
                <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
            </mesh>

            <RoadMarkings />
            
            {/* Central Park on Sidewalk */}
            <Sidewalk position={[0, 0, 0]} />
            <ParkBlock position={[0, 0.2, 0]} beat={beat} />

            {/* City Grid */}
            {gridPositions.map(({ x, z, height, variant }, i) => {
                const posX = x * GRID_STEP;
                const posZ = z * GRID_STEP;
                
                return (
                    <group key={`${x}-${z}`}>
                         <Sidewalk position={[posX, 0, posZ]} />
                         
                         <DetailedBuilding 
                            position={[posX, 0.2, posZ]} 
                            height={height} 
                            beat={beat}
                            variant={variant as any}
                         />
                         
                         {/* Street Lamps (Raised to sit on sidewalk) */}
                         <StreetLamp position={[posX - 13, 0.2, posZ - 13]} rotation={[0, Math.PI/4, 0]} beat={beat} />
                         <StreetLamp position={[posX + 13, 0.2, posZ + 13]} rotation={[0, -3*Math.PI/4, 0]} beat={beat} />
                         
                         {/* Fire Hydrants (Increased frequency: every 2nd block) */}
                         {i % 2 === 0 && (
                             <FireHydrant position={[posX + 13, 0.2, posZ - 13]} />
                         )}

                         {/* Traffic Lights at Intersections (Corners) */}
                         {/* Corner 1: Near X-, Z- street */}
                         <TrafficLight 
                            position={[posX - 14.5, 0, posZ - 14.5]} 
                            rotation={[0, Math.PI/2, 0]} 
                            delay={0} 
                         />
                          {/* Corner 2: Near X+, Z+ street */}
                          <TrafficLight 
                            position={[posX + 14.5, 0, posZ + 14.5]} 
                            rotation={[0, -Math.PI/2, 0]} 
                            delay={5000} 
                         />

                         {/* Neon Signs on some buildings */}
                         {(x+z)%2===0 && (
                             <NeonSign 
                                text={["CLUB", "BAR", "HOTEL", "OPEN"][i%4]} 
                                position={[posX, height - 4, posZ + (BLOCK_SIZE/2 - 2)]} 
                                color={["#ff00ff", "#00ffff", "#ffaa00"][i%3]} 
                                size={2 + beat * 0.5}
                             />
                         )}
                    </group>
                );
            })}
            
            {/* Extra Traffic Light at intersection */}
            <TrafficLight 
                position={[0 + 14.5, 0, 0 + 14.5]} 
                rotation={[0, -Math.PI/2, 0]} 
                delay={2500} // Staggered
            />

            {/* Cars */}
            <Car startPos={[0, 0, -20]} axis="x" speed={12} />
            <Car startPos={[0, 0, 20]} axis="x" speed={-15} />
            <Car startPos={[-20, 0, 0]} axis="z" speed={10} />
            <Car startPos={[50, 0, 0]} axis="z" speed={-12} />
        </group>
    );
};
