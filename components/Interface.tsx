
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { useKeyboardControls } from '@react-three/drei';
import { PlayerState, ChatMessage, HatType, HandItemType, GlassesType, Controls } from '../types';
import { OBSTACLES, WORLD_LIMITS, GRID_STEP } from '../worldData';

// --- MINIMAP COMPONENT ---
const Minimap: React.FC = () => {
    const arrowRef = useRef<HTMLDivElement>(null);
    
    useEffect(() => {
        const handleMove = (e: CustomEvent) => {
            if (!arrowRef.current) return;
            const { x, z, rot } = e.detail;
            const mapSize = 180; 
            const percX = ((x + 90) / mapSize) * 100;
            const percY = ((z + 90) / mapSize) * 100;

            arrowRef.current.style.left = `${percX}%`;
            arrowRef.current.style.top = `${percY}%`;
            arrowRef.current.style.transform = `translate(-50%, -50%) rotate(${-rot * (180/Math.PI)}deg)`;
        };
        window.addEventListener('player-move', handleMove as EventListener);
        return () => window.removeEventListener('player-move', handleMove as EventListener);
    }, []);

    // Landmark Positions
    const markers = [
        { id: 'obelisco', x: 0, z: -2 * GRID_STEP, color: 'bg-white', icon: '📍' },
        { id: 'theatre', x: 1 * GRID_STEP, z: 1 * GRID_STEP, color: 'bg-yellow-400', icon: '🎭' },
        { id: 'locomotora', x: 5, z: 5, color: 'bg-red-500', icon: '⚡' },
        { id: 'kiosquero', x: -34, z: 0, color: 'bg-blue-400', icon: '🍬' },
    ];

    return (
        <div className="absolute top-4 right-4 w-24 h-24 md:w-44 md:h-44 bg-[#0f0f13]/80 border border-pink-500/30 rounded-full overflow-hidden shadow-[0_0_20px_rgba(0,0,0,0.5)] pointer-events-none z-10 backdrop-blur-md">
            <div className="relative w-full h-full opacity-60">
                {OBSTACLES.map((obs, i) => {
                    const mapSize = 180;
                    const left = ((obs.position[0] - obs.size[0]/2 + 90) / mapSize) * 100;
                    const top = ((obs.position[2] - obs.size[2]/2 + 90) / mapSize) * 100;
                    const width = (obs.size[0] / mapSize) * 100;
                    const height = (obs.size[2] / mapSize) * 100;
                    
                    let color = 'bg-gray-500';
                    if (obs.color === '#ff99c8') color = 'bg-pink-500'; 
                    if (obs.color === '#22223b') color = 'bg-indigo-500';
                    if (obs.id === 'fountain_base') color = 'bg-cyan-400 rounded-full';

                    return (
                        <div 
                            key={i}
                            className={`absolute ${color} opacity-80`}
                            style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}
                        />
                    );
                })}
                <div className="absolute left-[45%] top-[45%] w-[10%] h-[10%] bg-green-500/40 rounded-full blur-sm" />

                {markers.map(m => {
                    const mapSize = 180;
                    const left = ((m.x + 90) / mapSize) * 100;
                    const top = ((m.z + 90) / mapSize) * 100;
                    return (
                        <div 
                            key={m.id}
                            className={`absolute w-3 h-3 ${m.color} rounded-full flex items-center justify-center text-[6px] shadow-sm`}
                            style={{ left: `${left}%`, top: `${top}%`, transform: 'translate(-50%, -50%)' }}
                        >
                            {m.icon}
                        </div>
                    );
                })}
            </div>

            <div 
                ref={arrowRef}
                className="absolute w-0 h-0 border-l-[5px] border-r-[5px] border-b-[12px] border-l-transparent border-r-transparent border-b-yellow-400 drop-shadow-md transform -translate-x-1/2 -translate-y-1/2 z-20"
            />
            <div className="absolute top-2 left-1/2 transform -translate-x-1/2 text-[8px] font-bold text-white/70">N</div>
        </div>
    );
};

// --- VIRTUAL JOYSTICK (FIXED STICKY BUG) ---
const VirtualJoystick: React.FC = () => {
    const containerRef = useRef<HTMLDivElement>(null);
    const stickRef = useRef<HTMLDivElement>(null);
    const [isActive, setIsActive] = useState(false);
    const touchId = useRef<number | null>(null);
    const initialPos = useRef<{x: number, y: number} | null>(null);

    // We use global listeners for move/end to ensure we catch the release even if the finger leaves the div
    useEffect(() => {
        if (!isActive) return;

        const handleWindowTouchMove = (e: TouchEvent) => {
            if (initialPos.current === null || touchId.current === null) return;
            
            let touch: Touch | undefined;
            for (let i=0; i<e.changedTouches.length; i++) {
                if (e.changedTouches[i].identifier === touchId.current) {
                    touch = e.changedTouches[i];
                    break;
                }
            }
            if (!touch) return;

            const deltaX = touch.clientX - initialPos.current.x;
            const deltaY = touch.clientY - initialPos.current.y;
            
            const maxDist = 40;
            const dist = Math.sqrt(deltaX*deltaX + deltaY*deltaY);
            const angle = Math.atan2(deltaY, deltaX);
            
            const clampedDist = Math.min(dist, maxDist);
            const visualX = Math.cos(angle) * clampedDist;
            const visualY = Math.sin(angle) * clampedDist;

            if (stickRef.current) {
                stickRef.current.style.transform = `translate(${visualX}px, ${visualY}px)`;
            }

            const normX = Math.max(-1, Math.min(1, deltaX / maxDist));
            const normY = Math.max(-1, Math.min(1, deltaY / maxDist));

            window.dispatchEvent(new CustomEvent('joystick-move', { detail: { x: normX, y: normY } }));
        };

        const handleWindowTouchEnd = (e: TouchEvent) => {
            for (let i=0; i<e.changedTouches.length; i++) {
                 if (e.changedTouches[i].identifier === touchId.current) {
                     setIsActive(false);
                     touchId.current = null;
                     initialPos.current = null;
                     if (stickRef.current) stickRef.current.style.transform = `translate(0px, 0px)`;
                     window.dispatchEvent(new CustomEvent('joystick-move', { detail: { x: 0, y: 0 } }));
                     break;
                 }
            }
        };

        window.addEventListener('touchmove', handleWindowTouchMove, { passive: false });
        window.addEventListener('touchend', handleWindowTouchEnd);
        window.addEventListener('touchcancel', handleWindowTouchEnd);

        return () => {
            window.removeEventListener('touchmove', handleWindowTouchMove);
            window.removeEventListener('touchend', handleWindowTouchEnd);
            window.removeEventListener('touchcancel', handleWindowTouchEnd);
        };
    }, [isActive]);

    const handleTouchStart = (e: React.TouchEvent) => {
        if ((e.target as HTMLElement).tagName === 'BUTTON' || (e.target as HTMLElement).tagName === 'INPUT') return;
        
        const touch = e.changedTouches[0];
        touchId.current = touch.identifier;
        initialPos.current = { x: touch.clientX, y: touch.clientY };
        setIsActive(true);
    };

    return (
        <div 
            ref={containerRef}
            className={`absolute bottom-12 left-8 w-32 h-32 rounded-full border-2 ${isActive ? 'border-pink-500/50 bg-white/5' : 'border-white/10 bg-black/20'} backdrop-blur-sm flex items-center justify-center touch-none transition-all duration-200 z-10`}
            onTouchStart={handleTouchStart}
        >
            <div 
                ref={stickRef}
                className={`w-12 h-12 rounded-full ${isActive ? 'bg-gradient-to-br from-pink-500 to-purple-600 shadow-[0_0_20px_rgba(236,72,153,0.6)]' : 'bg-white/20'} transition-all duration-100 pointer-events-none`}
            />
        </div>
    );
}

// --- EMOTE BAR ---
const EmoteBar: React.FC = () => {
    const emotes = [
        { label: '👋', action: 'wave', key: '1' },
        { label: '🤳', action: 'selfie', key: '2' },
        { label: '🥊', action: 'punch', key: '3' },
        { label: '💃', action: 'spin', key: '4' }
    ];

    const triggerEmote = (action: string) => {
        window.dispatchEvent(new CustomEvent('trigger-emote', { detail: action }));
    };

    return (
        <div className="absolute bottom-24 right-4 md:bottom-6 md:left-1/2 md:-translate-x-1/2 md:translate-y-0 md:right-auto flex flex-col md:flex-row gap-2 pointer-events-auto z-30">
            {emotes.map((e) => (
                <div key={e.action} className="relative group">
                    <button 
                        onClick={() => triggerEmote(e.action)}
                        className="w-10 h-10 md:w-12 md:h-12 bg-black/40 backdrop-blur-md border border-white/10 rounded-full flex items-center justify-center text-xl hover:scale-110 hover:bg-pink-500/50 active:scale-90 transition-all shadow-lg"
                    >
                        {e.label}
                    </button>
                    <span className="absolute -top-2 -right-2 bg-black/60 text-[8px] w-4 h-4 rounded-full flex items-center justify-center border border-white/20 text-white/70 md:flex hidden">
                        {e.key}
                    </span>
                </div>
            ))}
        </div>
    );
}

interface InterfaceProps {
    playerState: PlayerState;
    setPlayerState: React.Dispatch<React.SetStateAction<PlayerState>>;
}

export const Interface: React.FC<InterfaceProps> = ({ playerState, setPlayerState }) => {
  const [isCustomizing, setIsCustomizing] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'looks' | 'style' | 'gear' | 'ai'>('looks');
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' ? window.innerWidth < 768 : false);
  const [isRunning, setIsRunning] = useState(false); // Track mobile run toggle state
  const [isMuted, setIsMuted] = useState(false);
  
  const [chatInput, setChatInput] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', sender: 'System', text: 'Bienvenido a Baloskyland! 🌈', timestamp: Date.now() },
  ]);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  // Hotkeys for Customization
  useKeyboardControls((state) => state.toggleCustomization, (pressed) => {
      if (pressed) setIsCustomizing(prev => !prev);
  });

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
      window.dispatchEvent(new CustomEvent('customization-mode', { detail: isCustomizing }));
  }, [isCustomizing]);

  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isChatOpen]);

  useEffect(() => {
      if (isChatOpen && inputRef.current) {
          setTimeout(() => inputRef.current?.focus(), 100); 
      }
  }, [isChatOpen]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const newMessage: ChatMessage = {
        id: Date.now().toString(),
        sender: playerState.name,
        text: chatInput,
        timestamp: Date.now()
    };

    setMessages(prev => [...prev, newMessage]);
    setChatInput('');
    window.dispatchEvent(new CustomEvent('player-chat', { detail: newMessage.text }));

    setTimeout(() => {
        const replies = ["🔥", "Jajaja mal", "Che pinta after?", "👀", "Tremendo!", "Messirve"];
        const botMsg: ChatMessage = {
            id: Date.now().toString() + '_bot',
            sender: 'Vecine_Random',
            text: replies[Math.floor(Math.random() * replies.length)],
            timestamp: Date.now()
        };
        setMessages(prev => [...prev, botMsg]);
    }, 2000 + Math.random() * 2000);
  };

  const triggerJump = () => {
      window.dispatchEvent(new CustomEvent('mobile-jump'));
  };

  const toggleMute = () => {
      setIsMuted(prev => {
          const next = !prev;
          window.dispatchEvent(new CustomEvent('toggle-mute', { detail: next }));
          return next;
      });
  };

  // --- CONFIG DATA ---
  const skinColors = ['#ffdbac', '#f1c27d', '#e0ac69', '#8d5524', '#c68642', '#3e2723', '#2a9d8f', '#7209b7', '#fcfcfc', '#222222'];
  const clothColors = ['#4361ee', '#f72585', '#4cc9f0', '#7209b7', '#fb5607', '#000000', '#ffffff', '#2d6a4f', '#d90429', '#ff006e', '#8338ec', '#ffbe0b', '#1a1a2e', '#e5e5e5'];

  const hats: { id: HatType, label: string, icon: string }[] = [
      { id: 'none', label: 'Nada', icon: '🚫' },
      { id: 'piluso', label: 'Piluso', icon: '🧢' },
      { id: 'cap', label: 'Gorra', icon: '🧢' },
      { id: 'ears', label: 'Orejas', icon: '🐱' },
      { id: 'tophat', label: 'Galera', icon: '🎩' },
      { id: 'cowboy', label: 'Cowboy', icon: '🤠' },
      { id: 'crown', label: 'Corona', icon: '👑' },
      { id: 'party', label: 'Fiesta', icon: '🎉' },
  ];

  const items: { id: HandItemType, label: string, icon: string }[] = [
      { id: 'none', label: 'Nada', icon: '✋' },
      { id: 'mate', label: 'Mate', icon: '🧉' },
      { id: 'fernet', label: 'Fernet', icon: '🥤' },
      { id: 'phone', label: 'Celu', icon: '📱' },
      { id: 'pizza', label: 'Pizza', icon: '🍕' },
      { id: 'camera', label: 'Foton', icon: '📸' },
      { id: 'sword', label: 'Laser', icon: '⚔️' },
      { id: 'balloon', label: 'Globo', icon: '🎈' },
  ];

  const glassesList: { id: GlassesType, label: string, icon: string }[] = [
    { id: 'none', label: 'Nada', icon: '👀' },
    { id: 'shades', label: 'Gafas', icon: '😎' },
    { id: 'nerd', label: 'Nerd', icon: '🤓' },
    { id: 'cyber', label: 'Cyber', icon: '🥽' },
    { id: 'cyclops', label: 'Cyclops', icon: '🔴' },
    { id: '3d', label: 'Retro', icon: '👓' },
  ];

  const presets: Record<string, Partial<PlayerState> & { label: string, emoji: string }> = {
      'casual': { label: 'Casual', emoji: '🙂', skinColor: '#ffdbac', shirtColor: '#4361ee', pantsColor: '#22223b', shoesColor: '#000000', hat: 'none', handItem: 'phone', glasses: 'none' },
      'turro': { label: 'Turro', emoji: '🧢', skinColor: '#c68642', shirtColor: '#000000', pantsColor: '#000000', shoesColor: '#ffffff', hat: 'cap', handItem: 'fernet', glasses: 'shades' },
      'verano': { label: 'Verano', emoji: '☀️', skinColor: '#e0ac69', shirtColor: '#f72585', pantsColor: '#ffffff', shoesColor: '#f72585', hat: 'piluso', handItem: 'mate', glasses: 'shades' },
      'dev': { label: 'Dev', emoji: '💻', skinColor: '#f1c27d', shirtColor: '#7209b7', pantsColor: '#22223b', shoesColor: '#444444', hat: 'ears', handItem: 'pizza', glasses: 'nerd' },
      'cyber': { label: 'Cyber', emoji: '🤖', skinColor: '#8d5524', shirtColor: '#4cc9f0', pantsColor: '#000000', shoesColor: '#4cc9f0', hat: 'none', handItem: 'sword', glasses: 'cyber' },
      'fancy': { label: 'Fino', emoji: '🤵', skinColor: '#ffdbac', shirtColor: '#000000', pantsColor: '#000000', shoesColor: '#111111', hat: 'tophat', handItem: 'fernet', glasses: 'none' },
      'king': { label: 'Rey', emoji: '👑', skinColor: '#f1c27d', shirtColor: '#ff006e', pantsColor: '#8338ec', shoesColor: '#ffd700', hat: 'crown', handItem: 'sword', glasses: 'shades' },
      'party': { label: 'Party', emoji: '🥳', skinColor: '#ffdbac', shirtColor: '#ffbe0b', pantsColor: '#3a86ff', shoesColor: '#ffbe0b', hat: 'party', handItem: 'balloon', glasses: '3d' },
  };

  const applyPreset = (key: string) => {
      const p = presets[key];
      setPlayerState({
          ...playerState,
          skinColor: p.skinColor!,
          shirtColor: p.shirtColor!,
          pantsColor: p.pantsColor!,
          shoesColor: p.shoesColor!,
          hat: p.hat!,
          handItem: p.handItem!,
          glasses: p.glasses!
      });
  };

  const randomizeCharacter = () => {
      setPlayerState({
          ...playerState,
          skinColor: skinColors[Math.floor(Math.random() * skinColors.length)],
          shirtColor: clothColors[Math.floor(Math.random() * clothColors.length)],
          pantsColor: clothColors[Math.floor(Math.random() * clothColors.length)],
          shoesColor: clothColors[Math.floor(Math.random() * clothColors.length)],
          hat: hats[Math.floor(Math.random() * hats.length)].id,
          handItem: items[Math.floor(Math.random() * items.length)].id,
          glasses: glassesList[Math.floor(Math.random() * glassesList.length)].id,
      });
  };

  // --- AI STYLIST LOGIC ---
  const generateAIStyle = async () => {
      if (!aiPrompt.trim()) return;
      setIsAiLoading(true);
      
      try {
          const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
          
          const promptText = `
            You are a fashion stylist for a 3D game character.
            Based on this description: "${aiPrompt}",
            choose the best options from these lists.
            
            Valid Skin Colors: ${JSON.stringify(skinColors)}
            Valid Cloth Colors: ${JSON.stringify(clothColors)}
            Valid Hats: ${JSON.stringify(hats.map(h => h.id))}
            Valid Hand Items: ${JSON.stringify(items.map(i => i.id))}
            Valid Glasses: ${JSON.stringify(glassesList.map(g => g.id))}
            
            Respond ONLY with a JSON object. No markdown.
            Example format:
            {
              "skinColor": "#hex",
              "shirtColor": "#hex",
              "pantsColor": "#hex",
              "shoesColor": "#hex",
              "hat": "id",
              "handItem": "id",
              "glasses": "id"
            }
          `;

          const response = await ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: promptText,
          });

          const text = response.text;
          let jsonStr = text.trim();
          if (jsonStr.startsWith('```json')) jsonStr = jsonStr.replace(/^```json/, '').replace(/```$/, '');
          if (jsonStr.startsWith('```')) jsonStr = jsonStr.replace(/^```/, '').replace(/```$/, '');
          
          const result = JSON.parse(jsonStr);
          
          setPlayerState({
              ...playerState,
              ...result
          });
      } catch (e) {
          console.error("AI Generation failed", e);
          randomizeCharacter();
      } finally {
          setIsAiLoading(false);
      }
  };
  
  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none select-none font-sans overflow-hidden text-white touch-none">
        
        {/* MINIMAP */}
        {!isCustomizing && <Minimap />}

        {/* === GAME UI === */}
        <div className={`w-full h-full transition-all duration-500 ${isCustomizing ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
            
            {/* HEADER */}
            <div className="absolute top-4 left-4 pointer-events-auto z-20 flex items-center gap-4">
                <h1 className="text-2xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] italic tracking-tighter neon-text">
                    BALOSKYLAND
                </h1>
            </div>
            
            {/* HEALTH BAR */}
            <div className="absolute top-16 left-4 pointer-events-none z-20 flex items-center gap-2">
                <div className="flex gap-1">
                    {Array.from({length: 5}).map((_, i) => (
                        <span key={i} className={`text-2xl drop-shadow-md ${playerState.health > i * 20 ? 'opacity-100' : 'opacity-30 grayscale'}`}>
                            ❤️
                        </span>
                    ))}
                </div>
                <span className="text-xs font-bold bg-black/40 px-2 py-1 rounded-full border border-white/20">{playerState.health}%</span>
            </div>

            {/* INVENTORY HUD (Bottom) */}
            {!isCustomizing && !isChatOpen && playerState.inventory.length > 0 && (
                <div className="absolute bottom-24 md:bottom-20 left-1/2 -translate-x-1/2 flex gap-2 p-2 bg-black/60 backdrop-blur-md rounded-xl border border-white/10 pointer-events-auto z-20 animate-fade-in">
                    {playerState.inventory.map((item, i) => {
                        const icon = item.includes('Mate') ? '🧉' : item.includes('Alfajor') ? '🍪' : '📦';
                        return (
                            <div key={i} className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-xl border border-white/10 tooltip group relative">
                                {icon}
                                <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                                    {item}
                                </span>
                            </div>
                        )
                    })}
                </div>
            )}

            {/* MUTE BUTTON (Moved to prevent overlap) */}
            <div className="absolute top-4 right-[130px] md:right-[280px] pointer-events-auto z-30">
                <button 
                    onClick={toggleMute} 
                    className={`w-12 h-12 rounded-full backdrop-blur-md border border-white/20 flex items-center justify-center transition-all shadow-lg hover:scale-105 ${isMuted ? 'bg-red-500/20 text-white/50 border-red-500/30' : 'bg-black/40 text-white hover:bg-black/60 hover:border-pink-500/50'}`}
                >
                    {isMuted ? '🔇' : '🔊'}
                </button>
            </div>

            {/* CUSTOMIZATION TOGGLE */}
            {!isCustomizing && (
                 <div className={`absolute top-4 pointer-events-auto z-30 transition-all duration-300 ${isMobile ? 'right-32' : 'right-64'}`}>
                    <div className="relative group">
                        <button onClick={() => setIsCustomizing(true)} className="bg-black/40 hover:bg-black/60 backdrop-blur-md text-white p-3 rounded-full border border-white/20 shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-all hover:scale-110 hover:shadow-[0_0_20px_rgba(236,72,153,0.4)] hover:border-pink-500/50 flex items-center justify-center w-12 h-12">
                            <span className="text-xl group-hover:rotate-12 transition-transform">🧥</span> 
                        </button>
                        <span className="absolute -top-2 -right-2 bg-black/60 text-[8px] w-4 h-4 rounded-full flex items-center justify-center border border-white/20 text-white/70 md:flex hidden">C</span>
                    </div>
                </div>
            )}

            {!isCustomizing && !isChatOpen && (
                <EmoteBar />
            )}

            {isMobile && !isChatOpen && !isCustomizing && (
                <button 
                    onClick={() => setIsChatOpen(true)}
                    className="absolute top-16 left-4 pointer-events-auto bg-black/40 backdrop-blur-md p-3 rounded-full border border-white/20 z-30 hover:bg-black/60 transition-colors shadow-lg hover:scale-105 active:scale-95"
                >
                    <span className="text-xl">💬</span>
                </button>
            )}

            <div className={`
                absolute pointer-events-auto z-40 flex flex-col
                transition-all duration-300 ease-in-out
                ${isMobile 
                    ? (isChatOpen ? 'bottom-0 left-0 w-full h-[50%] bg-[#1a1a2e]/95 backdrop-blur-xl border-t border-pink-500/30 shadow-[0_-5px_30px_rgba(0,0,0,0.5)] rounded-t-2xl' : 'translate-y-[120%] bottom-0 left-0 w-full h-[50%]') 
                    : 'bottom-6 left-6 w-80'
                }
            `}>
                {isMobile && isChatOpen && (
                    <div className="flex justify-between items-center p-3 border-b border-white/10 bg-gradient-to-r from-pink-900/20 to-purple-900/20 rounded-t-2xl">
                        <span className="text-xs font-bold text-pink-400 tracking-widest uppercase neon-text">Chat Global</span>
                        <button onClick={() => setIsChatOpen(false)} className="text-white/70 hover:text-white font-bold text-[10px] bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-full transition-colors border border-white/5">
                            CLOSE ✕
                        </button>
                    </div>
                )}

                <div className={`
                    bg-black/40 backdrop-blur-md overflow-y-auto flex flex-col gap-1.5 custom-scrollbar
                    ${isMobile ? 'flex-1 p-4' : 'h-48 p-4 rounded-t-xl border border-white/10 bg-black/60 shadow-lg'}
                `} ref={scrollRef}>
                    {messages.map((msg) => (
                        <div key={msg.id} className="text-[11px] md:text-xs text-white/90 break-words leading-relaxed animate-fade-in">
                            <span className={`font-bold tracking-wide mr-1 ${msg.sender === 'System' ? 'text-yellow-400' : 'text-pink-400'}`}>{msg.sender}:</span> 
                            <span className="text-gray-200">{msg.text}</span>
                        </div>
                    ))}
                </div>

                <form onSubmit={handleSendMessage} className={`flex gap-2 ${isMobile ? 'p-3 bg-black/60 pb-safe border-t border-white/5' : 'mt-0 bg-black/60 p-2 rounded-b-xl border-x border-b border-white/10'}`}>
                    <input 
                        ref={inputRef}
                        type="text" 
                        value={chatInput}
                        onChange={(e) => { if (e && e.currentTarget) setChatInput(e.currentTarget.value); }}
                        onKeyDown={(e) => e.stopPropagation()}
                        placeholder="Escribe aquí..." 
                        className={`flex-1 bg-black/50 border border-white/10 px-3 py-2.5 text-white text-xs focus:outline-none focus:border-pink-500 transition-all placeholder-white/30 shadow-inner ${isMobile ? 'rounded-full' : 'rounded-lg'}`}
                    />
                    <button type="submit" className={`bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold px-5 py-1 transition-all shadow-lg hover:shadow-pink-500/30 active:scale-95 text-xs tracking-wider ${isMobile ? 'rounded-full' : 'rounded-lg'}`}>SEND</button>
                </form>
            </div>

            {isMobile && !isCustomizing && !isChatOpen && (
                <div className="absolute bottom-0 left-0 w-full h-full pointer-events-none overflow-hidden z-30">
                    <div className="pointer-events-auto">
                        <VirtualJoystick />
                    </div>
                    
                    <div className="absolute bottom-12 right-8 flex flex-col gap-4 pointer-events-auto">
                        <button 
                            className={`w-16 h-16 rounded-full border border-white/20 shadow-lg flex items-center justify-center backdrop-blur-sm transition-all active:scale-95 ${isRunning ? 'bg-cyan-600 shadow-[0_0_20px_rgba(8,145,178,0.6)] border-cyan-400' : 'bg-black/40'}`}
                            onTouchStart={(e) => { e.preventDefault(); setIsRunning(true); window.dispatchEvent(new CustomEvent('mobile-run', { detail: true })); }}
                            onTouchEnd={(e) => { e.preventDefault(); setIsRunning(false); window.dispatchEvent(new CustomEvent('mobile-run', { detail: false })); }}
                            onMouseDown={(e) => { e.preventDefault(); setIsRunning(true); window.dispatchEvent(new CustomEvent('mobile-run', { detail: true })); }}
                            onMouseUp={(e) => { e.preventDefault(); setIsRunning(false); window.dispatchEvent(new CustomEvent('mobile-run', { detail: false })); }}
                        >
                            <span className="text-2xl">🏃</span>
                        </button>

                        <button 
                            className="w-20 h-20 bg-gradient-to-br from-pink-600 to-purple-700 border border-white/20 rounded-full shadow-[0_0_20px_rgba(219,39,119,0.4)] active:bg-pink-500 active:scale-90 active:shadow-[0_0_10px_rgba(219,39,119,0.6)] transition-all flex items-center justify-center backdrop-blur-sm group"
                            onTouchStart={(e) => { e.preventDefault(); triggerJump(); }}
                            onMouseDown={(e) => { e.preventDefault(); triggerJump(); }}
                        >
                            <span className="text-white font-black italic text-sm transform -rotate-12 block group-active:rotate-0 transition-transform">JUMP</span>
                        </button>
                    </div>
                </div>
            )}

            {!isMobile && !isCustomizing && (
                 <div className="absolute bottom-6 right-6 text-white/50 text-[10px] font-mono text-right pointer-events-none bg-black/40 p-3 rounded-lg backdrop-blur-md border border-white/5 shadow-xl">
                     <div className="flex flex-col gap-1">
                        <div className="flex justify-end gap-2 items-center"><span className="bg-white/10 px-1.5 py-0.5 rounded text-white font-bold">WASD</span> <span>MOVE</span></div>
                        <div className="flex justify-end gap-2 items-center"><span className="bg-white/10 px-1.5 py-0.5 rounded text-white font-bold">SPACE</span> <span>JUMP</span></div>
                        <div className="flex justify-end gap-2 items-center"><span className="bg-white/10 px-1.5 py-0.5 rounded text-white font-bold">SHIFT</span> <span>RUN</span></div>
                        <div className="flex justify-end gap-2 items-center"><span className="bg-white/10 px-1.5 py-0.5 rounded text-white font-bold">I</span> <span>INVENTORY</span></div>
                        <div className="flex justify-end gap-2 items-center"><span className="bg-white/10 px-1.5 py-0.5 rounded text-white font-bold">C</span> <span>CUSTOMIZE</span></div>
                     </div>
                 </div>
            )}
        </div>

        {/* === CUSTOMIZATION MODAL === */}
        {isCustomizing && (
            <div className="absolute inset-0 flex items-end md:items-center md:justify-end pointer-events-none z-50">
                <div className="absolute inset-0 bg-black/40 md:bg-transparent backdrop-blur-sm md:backdrop-blur-none transition-opacity" />
                <div className="pointer-events-auto w-full md:w-[600px] md:mr-8 bg-[#0a0a12]/90 backdrop-blur-2xl border-t border-l border-r md:border border-white/10 md:rounded-[2.5rem] shadow-[0_0_100px_rgba(0,0,0,0.9)] flex flex-col max-h-[95vh] md:max-h-[85vh] animate-slide-up overflow-hidden relative rounded-t-[2.5rem] group ring-1 ring-white/5">
                    <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-pink-500 to-transparent shadow-[0_0_20px_rgba(236,72,153,1)] opacity-80" />
                    <div className="absolute bottom-0 right-0 w-full h-[2px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent shadow-[0_0_20px_rgba(6,182,212,1)] opacity-50" />
                    
                    <div className="p-6 md:p-8 border-b border-white/5 flex justify-between items-center bg-gradient-to-b from-white/5 to-transparent relative z-10">
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-3">
                                <h2 className="text-3xl md:text-5xl font-black italic tracking-tighter text-white drop-shadow-xl neon-text">EL VESTIDOR</h2>
                                <span className="bg-pink-500/20 text-pink-300 text-[10px] font-bold px-2 py-0.5 rounded border border-pink-500/30 animate-pulse">V2.0</span>
                            </div>
                            <p className="text-[10px] text-gray-400 font-mono tracking-[0.3em] uppercase opacity-80 flex items-center gap-2">
                                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"/> 
                                SYSTEM READY
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <button 
                                onClick={() => setIsCustomizing(false)} 
                                className="w-14 h-14 rounded-full bg-white/10 hover:bg-green-500/50 flex items-center justify-center transition-all hover:scale-110 border border-white/10"
                            >
                                <span className="text-2xl">✅</span>
                            </button>
                            <button 
                                onClick={randomizeCharacter} 
                                className="w-14 h-14 rounded-full bg-gradient-to-br from-white/10 to-transparent border border-white/10 flex items-center justify-center transition-all hover:rotate-180 active:scale-90 hover:border-cyan-500/50 hover:shadow-[0_0_30px_rgba(6,182,212,0.4)] group relative overflow-hidden"
                            >
                                <span className="text-3xl relative z-10 group-hover:scale-110 transition-transform">🎲</span>
                            </button>
                        </div>
                    </div>

                    <div className="px-6 md:px-8 py-4 border-b border-white/5 bg-black/20">
                        <div className="flex p-1.5 bg-[#151520] rounded-2xl border border-white/5 shadow-inner overflow-x-auto">
                            {[
                                { id: 'looks', icon: '✨', label: 'LOOKS' },
                                { id: 'style', icon: '🎨', label: 'BODY' },
                                { id: 'gear', icon: '🎒', label: 'GEAR' },
                                { id: 'ai', icon: '🤖', label: 'AI STYLIST' }
                            ].map((tab) => (
                                <button 
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id as any)} 
                                    className={`flex-1 min-w-[80px] py-3 rounded-xl text-[10px] md:text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 relative overflow-hidden ${
                                        activeTab === tab.id 
                                        ? 'text-white shadow-[0_4px_20px_rgba(0,0,0,0.3)]' 
                                        : 'text-gray-500 hover:text-white hover:bg-white/5'
                                    }`}
                                >
                                    {activeTab === tab.id && (
                                        <div className="absolute inset-0 bg-gradient-to-r from-pink-600 to-purple-600 opacity-100" />
                                    )}
                                    <span className="relative z-10 text-lg">{tab.icon}</span>
                                    <span className="relative z-10 hidden md:inline">{tab.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-8 space-y-8 relative z-10 bg-gradient-to-b from-transparent to-black/20">
                        
                        {activeTab === 'looks' && (
                            <div className="animate-fade-in grid grid-cols-2 gap-4 pb-20">
                                {Object.entries(presets).map(([key, p]) => (
                                    <button 
                                        key={key}
                                        onClick={() => applyPreset(key)}
                                        className="relative p-4 md:p-6 rounded-3xl bg-[#1a1a24] border border-white/5 hover:border-pink-500/50 transition-all group flex flex-col items-center gap-3 overflow-hidden hover:shadow-[0_10px_40px_rgba(0,0,0,0.3)] active:scale-95"
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                        <div className="w-20 h-20 rounded-full bg-black/40 flex items-center justify-center text-5xl shadow-inner border border-white/5 group-hover:scale-110 transition-transform duration-500">
                                            <span className="filter drop-shadow-lg animate-float">{p.emoji}</span>
                                        </div>
                                        <div className="flex flex-col items-center relative z-10">
                                            <span className="text-xs md:text-sm font-black text-white tracking-widest uppercase group-hover:text-pink-400 transition-colors">{p.label}</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}

                        {activeTab === 'ai' && (
                            <div className="animate-fade-in pb-20 space-y-6">
                                <div className="bg-[#1a1a24] p-6 rounded-3xl border border-white/5">
                                    <h3 className="text-lg font-bold mb-2 text-pink-400">Describe tu estilo</h3>
                                    <textarea 
                                        value={aiPrompt}
                                        onChange={(e) => setAiPrompt(e.target.value)}
                                        placeholder="Ej: Un cyberpunk que ama el rosa..."
                                        className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-sm text-white focus:border-pink-500 focus:outline-none min-h-[100px] resize-none mb-4"
                                    />
                                    <button 
                                        onClick={generateAIStyle}
                                        disabled={isAiLoading || !aiPrompt.trim()}
                                        className={`w-full py-4 rounded-xl font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2
                                            ${isAiLoading ? 'bg-gray-700 cursor-wait' : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 shadow-lg hover:shadow-cyan-500/30'}
                                        `}
                                    >
                                        {isAiLoading ? 'GENERANDO...' : 'GENERAR OUTFIT'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {(activeTab === 'style' || activeTab === 'gear') && (
                            <div className="space-y-8 animate-fade-in pb-20">
                                {activeTab === 'style' && (
                                    <div className="space-y-3 bg-[#1a1a24] p-5 rounded-3xl border border-white/5">
                                        <label className="text-[10px] text-gray-400 font-bold tracking-widest uppercase">Nombre</label>
                                        <input 
                                            type="text" 
                                            value={playerState.name} 
                                            onChange={(e) => setPlayerState({...playerState, name: e.target.value.slice(0, 12)})}
                                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white font-bold focus:border-pink-500 focus:outline-none transition-colors"
                                        />
                                    </div>
                                )}

                                {activeTab === 'style' && (
                                    <>
                                        <div className="space-y-3">
                                            <label className="text-[10px] text-gray-400 font-bold tracking-widest uppercase ml-2">Piel</label>
                                            <div className="flex flex-wrap gap-3">
                                                {skinColors.map(c => (
                                                    <button key={c} onClick={() => setPlayerState({...playerState, skinColor: c})} className={`w-10 h-10 rounded-full border-2 transition-all hover:scale-110 ${playerState.skinColor === c ? 'border-white scale-110 ring-2 ring-pink-500' : 'border-transparent hover:border-white/50'}`} style={{ backgroundColor: c }} />
                                                ))}
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] text-gray-400 font-bold tracking-widest uppercase ml-2">Remera</label>
                                            <div className="flex flex-wrap gap-3">
                                                {clothColors.map(c => (
                                                    <button key={c} onClick={() => setPlayerState({...playerState, shirtColor: c})} className={`w-10 h-10 rounded-full border-2 transition-all hover:scale-110 ${playerState.shirtColor === c ? 'border-white scale-110 ring-2 ring-pink-500' : 'border-transparent hover:border-white/50'}`} style={{ backgroundColor: c }} />
                                                ))}
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] text-gray-400 font-bold tracking-widest uppercase ml-2">Pantalón</label>
                                            <div className="flex flex-wrap gap-3">
                                                {clothColors.map(c => (
                                                    <button key={c} onClick={() => setPlayerState({...playerState, pantsColor: c})} className={`w-10 h-10 rounded-full border-2 transition-all hover:scale-110 ${playerState.pantsColor === c ? 'border-white scale-110 ring-2 ring-pink-500' : 'border-transparent hover:border-white/50'}`} style={{ backgroundColor: c }} />
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                )}

                                {activeTab === 'gear' && (
                                    <>
                                        <div className="space-y-3">
                                            <label className="text-[10px] text-gray-400 font-bold tracking-widest uppercase ml-2">Sombrero</label>
                                            <div className="grid grid-cols-4 gap-3">
                                                {hats.map(h => (
                                                    <button key={h.id} onClick={() => setPlayerState({...playerState, hat: h.id})} className={`p-3 rounded-xl border transition-all flex flex-col items-center gap-2 ${playerState.hat === h.id ? 'bg-pink-500/20 border-pink-500 text-white' : 'bg-[#1a1a24] border-white/5 text-gray-400'}`}>
                                                        <span className="text-2xl">{h.icon}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] text-gray-400 font-bold tracking-widest uppercase ml-2">Ítem</label>
                                            <div className="grid grid-cols-4 gap-3">
                                                {items.map(i => (
                                                    <button key={i.id} onClick={() => setPlayerState({...playerState, handItem: i.id})} className={`p-3 rounded-xl border transition-all flex flex-col items-center gap-2 ${playerState.handItem === i.id ? 'bg-pink-500/20 border-pink-500 text-white' : 'bg-[#1a1a24] border-white/5 text-gray-400'}`}>
                                                        <span className="text-2xl">{i.icon}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] text-gray-400 font-bold tracking-widest uppercase ml-2">Gafas</label>
                                            <div className="grid grid-cols-4 gap-3">
                                                {glassesList.map(g => (
                                                    <button key={g.id} onClick={() => setPlayerState({...playerState, glasses: g.id})} className={`p-3 rounded-xl border transition-all flex flex-col items-center gap-2 ${playerState.glasses === g.id ? 'bg-pink-500/20 border-pink-500 text-white' : 'bg-[#1a1a24] border-white/5 text-gray-400'}`}>
                                                        <span className="text-2xl">{g.icon}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};
