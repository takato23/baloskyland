
import React, { useRef, useState, useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useKeyboardControls, Html, Text, Trail } from '@react-three/drei';
import * as THREE from 'three';
import { Controls, PlayerState, JoystickDetail, ActionType } from '../types';
import { OBSTACLES, WORLD_LIMITS } from '../worldData';
import { Character } from './Character';
import { ChatBubble } from './ChatBubble';

const BASE_MOVEMENT_SPEED = 8;
const RUN_MULTIPLIER = 1.8; 
const PLAYER_RADIUS = 0.4;
const GRAVITY = 35;
const JUMP_FORCE = 12;
const MAX_STAMINA = 100;
const STAMINA_DRAIN = 25; 
const STAMINA_REGEN = 15; 
const MAX_INVENTORY_SIZE = 10;

interface PlayerProps {
    playerState: PlayerState;
    setPlayerState?: React.Dispatch<React.SetStateAction<PlayerState>>;
}

// --- GALAXY INVENTORY ---

interface InventoryOrbProps {
    item: string;
    position: [number, number, number];
    onClick: () => void;
}

const InventoryOrb: React.FC<InventoryOrbProps> = ({ item, position, onClick }) => {
    const ref = useRef<THREE.Group>(null);
    const [hovered, setHover] = useState(false);

    useFrame((state) => {
        if (!ref.current) return;
        ref.current.lookAt(state.camera.position);
        
        // Local Rotation
        ref.current.rotation.z = Math.sin(state.clock.elapsedTime * 2) * 0.1;
        
        const targetScale = hovered ? 1.5 : 1;
        ref.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    });

    const icon = item.includes('Mate') ? '🧉' : item.includes('Alfajor') ? '🍪' : item.includes('Camiseta') ? '👕' : '📦';

    return (
        <group ref={ref} position={position} onClick={(e) => { e.stopPropagation(); onClick(); }} onPointerOver={() => setHover(true)} onPointerOut={() => setHover(false)}>
            <mesh>
                <sphereGeometry args={[0.4, 16, 16]} />
                <meshStandardMaterial 
                    color={hovered ? "#00ffff" : "#1a1a1a"} 
                    emissive={hovered ? "#00ffff" : "#000000"}
                    emissiveIntensity={hovered ? 0.5 : 0}
                    transparent 
                    opacity={0.8} 
                    roughness={0.2} 
                    metalness={0.8} 
                />
            </mesh>
            <Text position={[0, 0, 0.45]} fontSize={0.4}>
                {icon}
            </Text>
            {hovered && (
                 <Text position={[0, -0.7, 0]} fontSize={0.25} color="cyan" outlineWidth={0.02} outlineColor="black">
                    {item}
                </Text>
            )}
        </group>
    );
}

const GalaxyInventory = ({ items, onClose, onEquip }: { items: string[], onClose: () => void, onEquip: (item: string) => void }) => {
    const groupRef = useRef<THREE.Group>(null);
    
    useFrame((state) => {
        if (!groupRef.current) return;
        // Gravity Well Rotation
        groupRef.current.rotation.y += 0.005;
        // Float effect
        groupRef.current.position.y = 2 + Math.sin(state.clock.elapsedTime) * 0.1;
    });

    return (
        <group ref={groupRef}>
            {/* Black Hole / Gravity Core */}
            <mesh>
                <sphereGeometry args={[0.8, 32, 32]} />
                <meshStandardMaterial color="black" emissive="#220022" emissiveIntensity={1} roughness={0.2} />
            </mesh>
            <pointLight color="#ff00ff" intensity={5} distance={8} decay={2} />
            
            {/* Orbiting Particle Ring */}
            <mesh rotation={[Math.PI/2, 0, 0]}>
                <ringGeometry args={[3.5, 3.6, 64]} />
                <meshBasicMaterial color="#00ffff" side={THREE.DoubleSide} transparent opacity={0.3} />
            </mesh>

            {items.length === 0 && (
                <Text position={[0, 1.5, 0]} fontSize={0.3} color="white" outlineWidth={0.02} outlineColor="black">
                    Invetario Vacío
                </Text>
            )}

            {items.map((item, i) => {
                // Spiral distribution
                const angle = (i / Math.max(1, items.length)) * Math.PI * 2 + (i % 2) * 0.5;
                const radius = 2.5 + (i % 2) * 0.5;
                const yOff = Math.sin(i * 3) * 1.0;
                
                return (
                    <InventoryOrb 
                        key={i} 
                        item={item} 
                        position={[Math.cos(angle) * radius, yOff, Math.sin(angle) * radius]} 
                        onClick={() => onEquip(item)}
                    />
                )
            })}
            
            <Html position={[0, -4, 0]} center>
                <button onClick={onClose} className="bg-white/10 backdrop-blur-md border border-white/50 text-white font-bold px-6 py-2 rounded-full hover:bg-pink-500 transition-colors">
                    CERRAR
                </button>
            </Html>
        </group>
    )
}

// --- COLLISION LOGIC ---
const checkCollision = (position: THREE.Vector3): boolean => {
    const playerBox = new THREE.Box3();
    const center = position.clone().add(new THREE.Vector3(0, 1, 0)); // Player height center
    const size = new THREE.Vector3(PLAYER_RADIUS * 2, 2, PLAYER_RADIUS * 2);
    playerBox.setFromCenterAndSize(center, size);

    for (const obs of OBSTACLES) {
        // Simple optimization: check distance first
        const dx = position.x - obs.position[0];
        const dz = position.z - obs.position[2];
        // If too far, skip precise check. Max obs size approx 20.
        if (Math.abs(dx) > 20 || Math.abs(dz) > 20) continue;

        const obsBox = new THREE.Box3();
        const obsCenter = new THREE.Vector3(...obs.position);
        const obsSize = new THREE.Vector3(...obs.size);
        obsBox.setFromCenterAndSize(obsCenter, obsSize);

        if (playerBox.intersectsBox(obsBox)) {
            return true;
        }
    }
    return false;
};

export const Player: React.FC<PlayerProps> = ({ playerState, setPlayerState }) => {
  const group = useRef<THREE.Group>(null);
  const visualRef = useRef<THREE.Group>(null);
  const trailRef = useRef<THREE.Group>(null);
  
  const [sub, getKeys] = useKeyboardControls<Controls>();
  const { camera, scene } = useThree();
  
  const velocity = useRef(new THREE.Vector3(0, 0, 0));
  const [isMoving, setIsMoving] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isJumping, setIsJumping] = useState(false);
  const [currentMessage, setCurrentMessage] = useState<string | null>(null);
  const [currentAction, setCurrentAction] = useState<ActionType>('idle');
  const [stamina, setStamina] = useState(MAX_STAMINA);
  const [notification, setNotification] = useState<string | null>(null);
  
  const stepAccumulator = useRef(0);

  // Physics State
  const jumpCount = useRef(0);
  const MAX_JUMPS = 2;
  const jumpPressedRef = useRef(false);
  
  // Banking / Flow
  const leanAngle = useRef(0);
  
  // Inventory
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  
  const messageTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const notifTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const joystickVector = useRef(new THREE.Vector2(0, 0));
  const triggerMobileJump = useRef(false);
  const [mobileRun, setMobileRun] = useState(false);

  const cameraState = useRef({
      targetTheta: Math.PI,
      targetPhi: Math.PI / 3,
      currentTheta: Math.PI,
      currentPhi: Math.PI / 3,
      currentRadius: 15, 
      targetRadius: 15, 
      isCustomizing: false
  });

  const handleEquip = (item: string) => {
      if (!setPlayerState) return;
      let handItem: any = 'none';
      if (item.includes('Mate')) handItem = 'mate';
      if (item.includes('Alfajor')) {
           setCurrentMessage("Ñam ñam! 😋");
           setTimeout(() => setCurrentMessage(null), 2000);
           return;
      }
      setPlayerState(prev => ({ ...prev, handItem }));
      setIsInventoryOpen(false);
  };

  useEffect(() => {
    const handleChat = (e: CustomEvent<string>) => {
        setCurrentMessage(e.detail);
        if (messageTimerRef.current) clearTimeout(messageTimerRef.current);
        messageTimerRef.current = setTimeout(() => setCurrentMessage(null), 5000);
    };
    const handleNotification = (e: CustomEvent<string>) => {
        setNotification(e.detail);
        if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
        notifTimerRef.current = setTimeout(() => setNotification(null), 4000);
    };
    const handleJoystick = (e: CustomEvent<JoystickDetail>) => joystickVector.current.set(e.detail.x, e.detail.y);
    const handleMobileJump = () => triggerMobileJump.current = true;
    const handleMobileRun = (e: CustomEvent) => setMobileRun(e.detail);
    const handleCustomizationMode = (e: CustomEvent<boolean>) => {
        cameraState.current.isCustomizing = e.detail;
        cameraState.current.targetRadius = e.detail ? 3.5 : 15;
        cameraState.current.targetPhi = e.detail ? Math.PI / 2 - 0.1 : Math.PI / 3;
    };
    const handleAddItem = (e: CustomEvent) => {
        if(setPlayerState) setPlayerState((prev) => ({ ...prev, inventory: [...prev.inventory, e.detail] }));
    };
    
    const unsubInventory = sub((state) => state.inventory, (pressed) => { if (pressed) setIsInventoryOpen(prev => !prev); });

    window.addEventListener('player-chat', handleChat as EventListener);
    window.addEventListener('game-notification', handleNotification as EventListener);
    window.addEventListener('joystick-move', handleJoystick as EventListener);
    window.addEventListener('mobile-jump', handleMobileJump as EventListener);
    window.addEventListener('mobile-run', handleMobileRun as EventListener);
    window.addEventListener('customization-mode', handleCustomizationMode as EventListener);
    window.addEventListener('game-add-item', handleAddItem as EventListener);

    return () => {
        unsubInventory();
        window.removeEventListener('player-chat', handleChat as EventListener);
        window.removeEventListener('game-notification', handleNotification as EventListener);
        window.removeEventListener('joystick-move', handleJoystick as EventListener);
        window.removeEventListener('mobile-jump', handleMobileJump as EventListener);
        window.removeEventListener('mobile-run', handleMobileRun as EventListener);
        window.removeEventListener('customization-mode', handleCustomizationMode as EventListener);
        window.removeEventListener('game-add-item', handleAddItem as EventListener);
    };
  }, [playerState.inventory, setPlayerState]);

  useFrame((state, delta) => {
    if (!group.current || !visualRef.current || !getKeys) return;

    const { forward, backward, left, right, run, jump } = getKeys();
    const timeDelta = Math.min(delta, 0.1);

    // --- CAMERA ORBIT ---
    const playerHeadPos = group.current.position.clone().add(new THREE.Vector3(0, 1.5, 0));
    cameraState.current.currentTheta = THREE.MathUtils.lerp(cameraState.current.currentTheta, cameraState.current.targetTheta, 6 * timeDelta);
    cameraState.current.currentPhi = THREE.MathUtils.lerp(cameraState.current.currentPhi, cameraState.current.targetPhi, 6 * timeDelta);
    cameraState.current.currentRadius = THREE.MathUtils.lerp(cameraState.current.currentRadius, cameraState.current.targetRadius, 4 * timeDelta);
    
    const safeSinPhi = Math.sin(cameraState.current.currentPhi) * cameraState.current.currentRadius;
    const finalPos = playerHeadPos.clone().add(new THREE.Vector3(
        safeSinPhi * Math.sin(cameraState.current.currentTheta),
        cameraState.current.currentRadius * Math.cos(cameraState.current.currentPhi),
        safeSinPhi * Math.cos(cameraState.current.currentTheta)
    ));
    state.camera.position.lerp(finalPos, 6 * timeDelta);
    state.camera.lookAt(playerHeadPos);

    // --- MOVEMENT ---
    if (isInventoryOpen) {
        velocity.current.set(0,0,0);
        setIsMoving(false);
        return;
    }

    const viewDir = new THREE.Vector3(playerHeadPos.x - state.camera.position.x, 0, playerHeadPos.z - state.camera.position.z).normalize();
    const sideDir = new THREE.Vector3(-viewDir.z, 0, viewDir.x);
    
    let inputX = 0; let inputY = 0;
    if (!cameraState.current.isCustomizing) {
        if (forward) inputY += 1;
        if (backward) inputY -= 1;
        if (left) inputX -= 1;
        if (right) inputX += 1;
    }
    if (joystickVector.current.length() > 0.1) {
        inputX = joystickVector.current.x;
        inputY = -joystickVector.current.y;
    }
    
    const finalMove = new THREE.Vector3(0,0,0).add(viewDir.clone().multiplyScalar(inputY)).add(sideDir.clone().multiplyScalar(inputX));
    if (finalMove.length() > 1) finalMove.normalize();
    
    const isInputActive = finalMove.length() > 0.1;
    setIsMoving(isInputActive);

    let effectiveSpeed = BASE_MOVEMENT_SPEED;
    const activeRunning = (run || mobileRun) && isInputActive && stamina > 0;
    if (activeRunning !== isRunning) setIsRunning(activeRunning);
    if (activeRunning) {
        effectiveSpeed *= RUN_MULTIPLIER;
        setStamina(prev => Math.max(0, prev - STAMINA_DRAIN * timeDelta));
    } else {
        setStamina(prev => Math.min(MAX_STAMINA, prev + STAMINA_REGEN * timeDelta));
    }

    velocity.current.y -= GRAVITY * timeDelta;

    // Force stop sound and movement if input stops
    if (!isInputActive) {
        velocity.current.x = 0;
        velocity.current.z = 0;
        stepAccumulator.current = 0; // Immediate reset
    }

    const proposedMove = finalMove.multiplyScalar(effectiveSpeed * timeDelta);
    
    // --- COLLISION DETECTION (SLIDING) ---
    const currentPos = group.current.position.clone();
    const nextPosX = currentPos.clone().add(new THREE.Vector3(proposedMove.x, 0, 0));
    const nextPosZ = currentPos.clone().add(new THREE.Vector3(0, 0, proposedMove.z));
    
    let finalX = currentPos.x;
    let finalZ = currentPos.z;

    // Check X
    if (!checkCollision(nextPosX)) {
        finalX = nextPosX.x;
    }
    // Check Z
    if (!checkCollision(new THREE.Vector3(finalX, currentPos.y, nextPosZ.z))) {
        finalZ = nextPosZ.z;
    }

    // Bounds
    finalX = THREE.MathUtils.clamp(finalX, -WORLD_LIMITS, WORLD_LIMITS);
    finalZ = THREE.MathUtils.clamp(finalZ, -WORLD_LIMITS, WORLD_LIMITS);
    
    const nextPos = new THREE.Vector3(finalX, currentPos.y, finalZ);

    // Ground Logic
    if (group.current.position.y <= 0.1 && velocity.current.y <= 0) {
        group.current.position.y = 0;
        velocity.current.y = 0;
        setIsJumping(false);
        jumpCount.current = 0;
        if (isInputActive) {
             stepAccumulator.current += effectiveSpeed * timeDelta;
             if (stepAccumulator.current > 4.5) {
                 window.dispatchEvent(new CustomEvent('play-sound', { detail: 'step' }));
                 stepAccumulator.current = 0;
             }
        }
    } else {
        setIsJumping(true);
    }

    group.current.position.x = nextPos.x;
    group.current.position.z = nextPos.z;
    group.current.position.y += velocity.current.y * timeDelta;

    // Jump
    if ((jump || triggerMobileJump.current) && !jumpPressedRef.current && jumpCount.current < MAX_JUMPS) {
        velocity.current.y = JUMP_FORCE;
        jumpCount.current++;
        window.dispatchEvent(new CustomEvent('play-sound', { detail: 'jump' }));
    }
    jumpPressedRef.current = (jump || triggerMobileJump.current);
    triggerMobileJump.current = false;

    // --- FLOW & DRIFT PHYSICS (BANKING) ---
    if (isInputActive) {
        const dummy = new THREE.Object3D();
        dummy.position.copy(group.current.position);
        dummy.lookAt(group.current.position.clone().add(finalMove));
        
        const targetRotY = dummy.rotation.y;
        const currentRotY = visualRef.current.rotation.y;
        
        // Calculate smallest angle difference for smooth turning
        let diff = targetRotY - currentRotY;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        
        // Rotate character towards direction
        visualRef.current.rotation.y += diff * 12 * timeDelta;

        // Calculate Lean (Banking) based on turn sharpness
        const bankFactor = activeRunning ? 0.6 : 0.25;
        const targetLean = -diff * bankFactor; 
        leanAngle.current = THREE.MathUtils.lerp(leanAngle.current, targetLean, 6 * timeDelta);
    } else {
        leanAngle.current = THREE.MathUtils.lerp(leanAngle.current, 0, 5 * timeDelta);
    }
    
    // Apply Lean
    visualRef.current.rotation.z = leanAngle.current;

    window.dispatchEvent(new CustomEvent('player-move', { detail: { x: group.current.position.x, z: group.current.position.z, rot: visualRef.current.rotation.y } }));
  });

  return (
    <>
        <group ref={group} position={[0, 5, 10]}>
            <group ref={visualRef}>
                {/* Rotate Character 180 deg to face forward correctly */}
                <group rotation={[0, Math.PI, 0]}>
                    <Character 
                        skinColor={playerState.skinColor}
                        shirtColor={playerState.shirtColor}
                        pantsColor={playerState.pantsColor}
                        shoesColor={playerState.shoesColor}
                        hat={playerState.hat}
                        handItem={playerState.handItem}
                        glasses={playerState.glasses}
                        isMoving={isMoving}
                        isJumping={isJumping}
                        action={currentAction}
                    />
                </group>
                {/* NEON RIBBON TRAIL */}
                {isRunning && isMoving && (
                    <group position={[0, 1, 0]}>
                        <Trail
                            width={1.5}
                            length={8}
                            color={new THREE.Color(0x00ffff)}
                            attenuation={(t) => t * t}
                            target={trailRef} 
                        >
                            <mesh ref={trailRef} visible={false} />
                        </Trail>
                    </group>
                )}
            </group>
            
            {isInventoryOpen && (
                <GalaxyInventory 
                    items={playerState.inventory} 
                    onClose={() => setIsInventoryOpen(false)} 
                    onEquip={handleEquip}
                />
            )}

            <ChatBubble message={currentMessage} />
            
            <Html position={[0, 0, 0]} fullscreen className="pointer-events-none">
                {notification && (
                     <div className="absolute top-1/4 left-1/2 -translate-x-1/2 bg-pink-600/80 text-white px-6 py-2 rounded-full backdrop-blur animate-bounce z-50 font-bold shadow-lg border border-pink-400">
                         {notification}
                     </div>
                )}
            </Html>
        </group>
    </>
  );
};
