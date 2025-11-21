
import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Environment, Stars, Sky, Text } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Level } from './Level';
import { Player } from './Player';
import { NPC } from './NPC';
import { PlayerState, HatType, HandItemType, GlassesType, Mood } from '../types';

interface ExperienceProps {
    playerState: PlayerState;
    setPlayerState?: React.Dispatch<React.SetStateAction<PlayerState>>; 
}

// --- COIN SYSTEM ---
const Coin: React.FC<{ position: [number, number, number], id: number, collected: boolean }> = ({ position, id, collected }) => {
    const meshRef = useRef<THREE.Group>(null);
    
    useFrame((state) => {
        if (!meshRef.current || collected) return;
        const t = state.clock.elapsedTime;
        meshRef.current.rotation.y += 0.05;
        meshRef.current.position.y = position[1] + Math.sin(t * 3 + id) * 0.2;
    });

    if (collected) return null;

    return (
        <group ref={meshRef} position={position}>
            <mesh castShadow>
                <torusGeometry args={[0.3, 0.08, 16, 32]} />
                <meshStandardMaterial color="#ffd700" metalness={0.8} roughness={0.2} emissive="#ffaa00" emissiveIntensity={0.8} />
            </mesh>
            <mesh>
                <cylinderGeometry args={[0.25, 0.25, 0.05, 32]} />
                <meshStandardMaterial color="#ffd700" metalness={0.8} roughness={0.2} />
            </mesh>
        </group>
    )
}

const Collectibles: React.FC<{ setPlayerState: any, playerState: PlayerState }> = ({ setPlayerState, playerState }) => {
    const [coins, setCoins] = useState<{id: number, pos: [number, number, number], collected: boolean}[]>([]);
    const playerPos = useRef(new THREE.Vector3());

    useEffect(() => {
        const newCoins = [];
        for(let i=0; i<30; i++) {
            newCoins.push({
                id: i,
                pos: [(Math.random() - 0.5) * 100, 1.5, (Math.random() - 0.5) * 100] as [number, number, number],
                collected: false
            });
        }
        setCoins(newCoins);

        const handleMove = (e: CustomEvent) => {
            playerPos.current.set(e.detail.x, 0, e.detail.z);
        };
        window.addEventListener('player-move', handleMove as EventListener);
        return () => window.removeEventListener('player-move', handleMove as EventListener);
    }, []);

    useFrame(() => {
        const range = 1.5;
        let collectedCount = 0;
        
        const updatedCoins = coins.map(c => {
            if (c.collected) return c;
            const dist = Math.sqrt(
                Math.pow(c.pos[0] - playerPos.current.x, 2) + 
                Math.pow(c.pos[2] - playerPos.current.z, 2)
            );
            
            if (dist < range && Math.abs(playerPos.current.y - c.pos[1]) < 2) {
                collectedCount++;
                window.dispatchEvent(new CustomEvent('play-sound', { detail: 'coin' }));
                window.dispatchEvent(new CustomEvent('player-chat', { detail: "+1 🪙" }));
                return { ...c, collected: true };
            }
            return c;
        });

        if (collectedCount > 0) {
            setCoins(updatedCoins);
            setPlayerState((prev: PlayerState) => ({ ...prev, coins: prev.coins + collectedCount }));
        }
    });

    return (
        <group>
            {coins.map(c => (
                <Coin key={c.id} id={c.id} position={c.pos} collected={c.collected} />
            ))}
        </group>
    )
}


// --- ADVANCED SOUND MANAGER ---
const SoundManager = () => {
    const { camera } = useThree();
    const [muted, setMuted] = useState(false);
    
    const ctxRef = useRef<AudioContext | null>(null);
    const masterGainRef = useRef<GainNode | null>(null);
    const cafeGainRef = useRef<GainNode | null>(null);
    
    // Ambient Timing
    const nextAmbientTime = useRef(0);
    // Cafe Music Timing
    const nextNoteTime = useRef(0);
    const cafeNoteIndex = useRef(0);
    const CAFE_SOURCE_POS = new THREE.Vector3(15, 0, 15); // Virtual location of a cafe

    useEffect(() => {
        const handleMute = (e: CustomEvent) => {
             setMuted(e.detail);
             if (masterGainRef.current) {
                 masterGainRef.current.gain.setTargetAtTime(e.detail ? 0 : 0.4, ctxRef.current?.currentTime || 0, 0.1);
             }
        };
        window.dispatchEvent(new CustomEvent('toggle-mute', { detail: muted })); // Sync init state
        window.addEventListener('toggle-mute', handleMute as EventListener);
        return () => window.removeEventListener('toggle-mute', handleMute as EventListener);
    }, [muted]);

    useEffect(() => {
        const initAudio = async () => {
            try {
                const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
                if (!AudioContext) return;
                
                const ctx = new AudioContext();
                ctxRef.current = ctx;

                const masterGain = ctx.createGain();
                masterGain.gain.value = 0.4;
                masterGain.connect(ctx.destination);
                masterGainRef.current = masterGain;

                // CAFE MUSIC CHANNEL
                const cafeGain = ctx.createGain();
                cafeGain.gain.value = 0; // Start silent, volume controlled by distance
                cafeGain.connect(masterGain);
                cafeGainRef.current = cafeGain;

                // EVENTS
                const playStepSound = () => {
                    if (ctx.state === 'suspended') return;
                    // Discrete thud
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(80, ctx.currentTime);
                    osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.05);
                    gain.gain.setValueAtTime(0.15, ctx.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
                    osc.connect(gain);
                    gain.connect(masterGain);
                    osc.start();
                    osc.stop(ctx.currentTime + 0.06);
                };
                
                const playJumpSound = () => {
                     if (ctx.state === 'suspended') return;
                     const osc = ctx.createOscillator();
                     const gain = ctx.createGain();
                     osc.frequency.setValueAtTime(200, ctx.currentTime);
                     osc.frequency.linearRampToValueAtTime(400, ctx.currentTime + 0.15);
                     gain.gain.setValueAtTime(0.2, ctx.currentTime);
                     gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.15);
                     osc.connect(gain);
                     gain.connect(masterGain);
                     osc.start();
                     osc.stop(ctx.currentTime + 0.15);
                };

                const playCoinSound = () => {
                    if (ctx.state === 'suspended') return;
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(1200, ctx.currentTime);
                    osc.frequency.exponentialRampToValueAtTime(2000, ctx.currentTime + 0.1);
                    gain.gain.setValueAtTime(0.3, ctx.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
                    osc.connect(gain);
                    gain.connect(masterGain);
                    osc.start();
                    osc.stop(ctx.currentTime + 0.3);
                };

                window.addEventListener('play-sound', (e: CustomEvent) => {
                    if (e.detail === 'step') playStepSound();
                    if (e.detail === 'jump') playJumpSound();
                    if (e.detail === 'coin') playCoinSound();
                });

                const resumeAudio = () => {
                    if (ctx.state === 'suspended') ctx.resume();
                    window.removeEventListener('click', resumeAudio);
                    window.removeEventListener('touchstart', resumeAudio);
                    window.removeEventListener('keydown', resumeAudio);
                };
                window.addEventListener('click', resumeAudio);
                window.addEventListener('touchstart', resumeAudio);
                window.addEventListener('keydown', resumeAudio);

            } catch (e) {
                console.warn("Audio init failed", e);
            }
        };

        initAudio();
        return () => { if (ctxRef.current) ctxRef.current.close(); };
    }, []);

    useFrame((state) => {
        if (!ctxRef.current || !masterGainRef.current) return;
        const ctx = ctxRef.current;
        const time = ctx.currentTime;

        // --- 1. SPATIAL CAFE MUSIC ---
        if (cafeGainRef.current) {
            // Calculate distance from Camera (Listener) to Cafe Source
            const dist = camera.position.distanceTo(CAFE_SOURCE_POS);
            // Volume falloff: Max volume at 0 dist, 0 volume at 40 dist
            const maxDist = 40;
            const targetVol = Math.max(0, 1 - (dist / maxDist));
            // Smooth transition
            cafeGainRef.current.gain.setTargetAtTime(targetVol * 0.2, time, 0.1);

            // Procedural Music Sequencer (Simple Lofi Loop)
            if (time > nextNoteTime.current) {
                // Pentatonic Scale notes (frequencies)
                const scale = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25];
                const note = scale[Math.floor(Math.random() * scale.length)];
                const isChord = Math.random() > 0.7;
                
                // Play Note
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = isChord ? 'triangle' : 'sine';
                osc.frequency.value = note;
                
                // Envelope
                gain.gain.setValueAtTime(0, time);
                gain.gain.linearRampToValueAtTime(0.1, time + 0.1);
                gain.gain.exponentialRampToValueAtTime(0.001, time + 1.5);

                osc.connect(gain);
                gain.connect(cafeGainRef.current);
                osc.start(time);
                osc.stop(time + 1.5);

                nextNoteTime.current = time + 0.5 + Math.random() * 0.5;
            }
        }

        // --- 2. RANDOM CITY AMBIANCE (TRAFFIC / HORNS) ---
        if (time > nextAmbientTime.current) {
            // Random source position on the streets (e.g., along X or Z axis)
            const isXAxis = Math.random() > 0.5;
            const sourcePos = new THREE.Vector3(
                isXAxis ? (Math.random() - 0.5) * 100 : (Math.random() > 0.5 ? 15 : -15), 
                0, 
                isXAxis ? (Math.random() > 0.5 ? 15 : -15) : (Math.random() - 0.5) * 100
            );

            const dist = camera.position.distanceTo(sourcePos);
            if (dist < 60) { // Only play if relatively close
                const vol = (1 - dist / 60) * 0.1;
                
                const type = Math.random() > 0.7 ? 'horn' : 'traffic';
                
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                
                if (type === 'horn') {
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(400 + Math.random() * 100, time);
                    osc.frequency.exponentialRampToValueAtTime(300, time + 0.3);
                    gain.gain.setValueAtTime(0, time);
                    gain.gain.linearRampToValueAtTime(vol, time + 0.05);
                    gain.gain.linearRampToValueAtTime(0, time + 0.3);
                    osc.stop(time + 0.4);
                } else {
                    // Simulated Traffic Woosh (Low freq sine sweep + noise ideally, simple sine here for perf)
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(100, time);
                    osc.frequency.linearRampToValueAtTime(50, time + 2);
                    gain.gain.setValueAtTime(0, time);
                    gain.gain.linearRampToValueAtTime(vol * 0.5, time + 0.5);
                    gain.gain.linearRampToValueAtTime(0, time + 2);
                    osc.stop(time + 2.1);
                }

                osc.connect(gain);
                gain.connect(masterGainRef.current);
                osc.start(time);
            }
            
            nextAmbientTime.current = time + 2 + Math.random() * 4;
        }

        // Dispatch audio beat for visual reactivity
        const beat = (Math.sin(time * Math.PI * 2) + 1) / 2; // 120 BPM approx sim
        if (beat > 0.8) {
             // Could dispatch global beat event if needed, but Level uses its own hook
        }
    });

    return null;
};

// --- RAIN COMPONENT ---
const Rain = ({ active }: { active: boolean }) => {
    const count = 1500;
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const dummy = useMemo(() => new THREE.Object3D(), []);
    const [isNight, setIsNight] = useState(false);
    
    useEffect(() => {
        const handleNight = (e: CustomEvent) => setIsNight(e.detail);
        window.addEventListener('set-night', handleNight as EventListener);
        return () => window.removeEventListener('set-night', handleNight as EventListener);
    }, []);

    const particles = useMemo(() => {
        return new Array(count).fill(0).map(() => ({
            x: (Math.random() - 0.5) * 120,
            y: Math.random() * 60,
            z: (Math.random() - 0.5) * 120,
            speed: 0.5 + Math.random() * 0.5,
            scaleY: 0.8 + Math.random() * 0.4
        }));
    }, [count]);

    useFrame((state, delta) => {
        if (!meshRef.current || !active) return;
        
        particles.forEach((p, i) => {
            p.y -= p.speed * 35 * delta;
            if (p.y < 0) p.y = 60;
            p.x += Math.sin(state.clock.elapsedTime * 0.5) * 0.05;
            dummy.position.set(p.x, p.y, p.z);
            dummy.scale.set(0.5, 8 * p.scaleY, 0.5); 
            dummy.updateMatrix();
            meshRef.current!.setMatrixAt(i, dummy.matrix);
        });
        meshRef.current.instanceMatrix.needsUpdate = true;
    });

    if (!active) return null;

    return (
        <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
             <boxGeometry args={[0.02, 0.1, 0.02]} />
             <meshBasicMaterial color="#aaddff" transparent opacity={isNight ? 0.6 : 0.3} />
        </instancedMesh>
    );
};

// --- REFINED DAY/NIGHT CYCLE ---
const DayNightCycle = ({ setWeather }: { setWeather: (w: 'clear' | 'rain') => void }) => {
    const { scene } = useThree();
    const [sunPos, setSunPos] = useState(new THREE.Vector3(100, 20, 20));
    const [isNight, setIsNight] = useState(false);
    const [envIntensity, setEnvIntensity] = useState(0.8);
    
    const [isRaining, setIsRaining] = useState(false);
    const rainTimer = useRef(0);
    const nextRainChange = useRef(15 + Math.random() * 20); 

    const timeRef = useRef(0.3); 
    const sunRef = useRef<THREE.DirectionalLight>(null);
    const ambientRef = useRef<THREE.AmbientLight>(null);
    const fogRef = useRef<THREE.Fog>(new THREE.Fog('#e0f7fa', 20, 120)); // Increased distance

    useEffect(() => {
        if (scene.fog) return; // Avoid overwriting if already set
        scene.fog = fogRef.current;
    }, [scene]);

    useEffect(() => {
        window.dispatchEvent(new CustomEvent('set-night', { detail: isNight }));
        setEnvIntensity(isNight ? 0.3 : 0.8);
    }, [isNight]);

    useFrame((state, delta) => {
        if (scene.fog) {
             timeRef.current = (timeRef.current + delta * 0.005) % 1; 
            const t = timeRef.current;
            
            rainTimer.current += delta;
            if (rainTimer.current > nextRainChange.current) {
                const willRain = Math.random() > 0.7; 
                setIsRaining(willRain);
                setWeather(willRain ? 'rain' : 'clear');
                rainTimer.current = 0;
                nextRainChange.current = 30 + Math.random() * 60;
            }
            
            const theta = Math.PI * (t - 0.5); 
            const phi = t * Math.PI * 2 - Math.PI / 2;
            const x = Math.cos(phi) * 100;
            const y = Math.sin(phi) * 100;
            const z = Math.sin(theta) * 50;
            setSunPos(new THREE.Vector3(x, y, z));

            const night = t < 0.25 || t > 0.75;
            if (night !== isNight) setIsNight(night);

            if (sunRef.current && ambientRef.current) {
                const sunColor = sunRef.current.color;
                const ambColor = ambientRef.current.color;
                
                let targetSunColor = new THREE.Color('#ffffff');
                let targetAmbColor = new THREE.Color('#ffffff');
                let targetFogColor = new THREE.Color('#e0f7fa');
                let sunIntensity = 1.5;
                let ambIntensity = 0.8; 

                if (t > 0.2 && t < 0.3) { // SUNRISE
                    targetSunColor.setHSL(0.05, 0.8, 0.6); 
                    targetAmbColor.setHSL(0.05, 0.5, 0.5);
                    targetFogColor.setHSL(0.95, 0.5, 0.7);
                } else if (t >= 0.3 && t < 0.7) { // DAY
                    sunIntensity = isRaining ? 0.8 : 1.8;
                    targetFogColor.set(isRaining ? '#8ecae6' : '#e0f7fa');
                } else if (t >= 0.7 && t < 0.8) { // SUNSET
                    sunIntensity = 0.5;
                    targetSunColor.setHSL(0.05, 0.9, 0.6); 
                    targetAmbColor.setHSL(0.02, 0.6, 0.4);
                    targetFogColor.setHSL(0.05, 0.7, 0.6); 
                } else { // NIGHT
                    sunIntensity = 0;
                    targetAmbColor.setHSL(0.6, 0.6, 0.3); 
                    targetFogColor.set('#0a0a15');
                    ambIntensity = 0.5; // Adequate night visibility
                }

                const lerpFactor = delta * 1.0;
                sunColor.lerp(targetSunColor, lerpFactor);
                ambColor.lerp(targetAmbColor, lerpFactor);
                
                const fog = scene.fog as THREE.Fog;
                fog.color.lerp(targetFogColor, lerpFactor);
                
                sunRef.current.intensity = THREE.MathUtils.lerp(sunRef.current.intensity, sunIntensity, lerpFactor);
                ambientRef.current.intensity = THREE.MathUtils.lerp(ambientRef.current.intensity, ambIntensity, lerpFactor);
            }
        }
    });

    return (
        <>
            <Rain active={isRaining} />
            <ambientLight ref={ambientRef} />
            <hemisphereLight args={['#ffffff', '#444444', 0.5]} />
            <directionalLight
                ref={sunRef}
                castShadow
                shadow-mapSize={[2048, 2048]}
                shadow-bias={-0.0001}
            >
                <orthographicCamera attach="shadow-camera" args={[-60, 60, 60, -60, 0.1, 200]} />
            </directionalLight>
            
            <Sky distance={450000} sunPosition={sunPos} inclination={0} azimuth={0.25} />
            <Environment preset="city" environmentIntensity={envIntensity} />
            {isNight && <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />}
        </>
    );
};

const getRandom = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export const Experience: React.FC<ExperienceProps> = ({ playerState, setPlayerState }) => {
  const [weather, setWeather] = useState<'clear'|'rain'>('clear');

  const [npcList] = useState(() => {
      const names = ['Santi', 'Mili', 'Tincho', 'Luli', 'Bauti', 'Cami', 'Facu', 'Flor', 'Nico', 'Valen', 'Juani', 'Ro', 'Tomi', 'Sofi'];
      const dialogues = [
          "Literal es un montón.", "Cero vibes hoy.", "Amo este lugar.", "¿Sale brunch?", "Me ghosteó mal.",
          "Yendo no, llegando.", "Es muy aesthetic.", "Same amiga.", "¿Viste el último reel?", "Re estoy para un matcha."
      ];
      const skinColors = ['#ffdbac', '#f1c27d', '#8d5524', '#c68642', '#3e2723', '#e0ac69', '#f5f5f5'];
      const clothColors = ['#4361ee', '#f72585', '#4cc9f0', '#7209b7', '#000000', '#ffffff', '#fb5607', '#3a86ff', '#8338ec'];
      
      return Array.from({ length: 24 }).map((_, i) => {
          return {
              id: i,
              name: getRandom(names),
              position: [(Math.random() - 0.5) * 80, 0, (Math.random() - 0.5) * 80] as [number, number, number],
              boundaryRadius: 20 + Math.random() * 15,
              skinColor: getRandom(skinColors),
              shirtColor: getRandom(clothColors),
              pantsColor: getRandom(clothColors),
              shoesColor: getRandom(clothColors),
              hat: (Math.random()>0.5 ? getRandom(['cap', 'piluso', 'ears']) : 'none') as HatType,
              glasses: (Math.random()>0.7 ? getRandom(['shades', 'nerd']) : 'none') as GlassesType,
              handItem: (Math.random()>0.8 ? getRandom(['phone', 'mate']) : 'none') as HandItemType,
              mood: getRandom(['chill', 'happy', 'hyper']) as Mood,
              dialogues: [getRandom(dialogues), getRandom(dialogues)],
              moveSpeed: 2 + Math.random() * 2.5,
              idleAction: (Math.random() > 0.8 ? getRandom(['selfie', 'wave', 'dance']) : 'idle') as any
          };
      });
  });

  const handleSpeedBuff = () => {
      window.dispatchEvent(new CustomEvent('player-chat', { detail: "⚡ ¡VELOCIDAD ACTIVADA! ⚡" }));
      window.dispatchEvent(new CustomEvent('player-buff', { detail: { type: 'speed', duration: 15000 } }));
  };

  const handleGiftMate = () => {
      window.dispatchEvent(new CustomEvent('player-chat', { detail: "🧉 ¡Gracias por el mate crack!" }));
      window.dispatchEvent(new CustomEvent('game-add-item', { detail: 'Yerba Mate 500g' }));
  };

  return (
    <>
      <SoundManager />
      <DayNightCycle setWeather={setWeather} />
      <Level />
      <Collectibles setPlayerState={setPlayerState} playerState={playerState} />
      <Player playerState={playerState} setPlayerState={setPlayerState} />

      <NPC 
        name="Locomotora"
        position={[5, 0, 5]}
        boundaryRadius={15}
        skinColor="#c68642"
        shirtColor="#0077b6"
        pantsColor="#0077b6"
        shoesColor="#111111"
        hat="cap"
        handItem="none"
        glasses="none"
        idleAction="punch"
        moveSpeed={6}
        mood="hyper"
        onInteract={handleSpeedBuff}
        interactionIcon="⚡"
        dialogues={["¡Sientan la potencia!", "¡A entrenar!"]}
      />

      <NPC 
        name="El 10"
        position={[-5, 0, -5]}
        boundaryRadius={12}
        skinColor="#f1c27d"
        shirtColor="#f72585"
        pantsColor="#111111"
        shoesColor="#000000"
        hat="none"
        handItem="mate"
        glasses="none"
        idleAction="wave"
        moveSpeed={2.5}
        mood="chill"
        onInteract={handleGiftMate}
        interactionIcon="🧉"
        dialogues={["Hola perdido.", "¿Unos mates?"]}
      />

      {npcList.map(npc => (
          <NPC 
            key={npc.id}
            name={npc.name}
            position={npc.position}
            boundaryRadius={npc.boundaryRadius}
            skinColor={npc.skinColor}
            shirtColor={npc.shirtColor}
            pantsColor={npc.pantsColor}
            shoesColor={npc.shoesColor}
            hat={npc.hat}
            handItem={npc.handItem}
            glasses={npc.glasses}
            dialogues={npc.dialogues}
            moveSpeed={npc.moveSpeed}
            mood={npc.mood}
          />
      ))}
    </>
  );
};
