# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**BaloskyLand** is a 3D multiplayer social world built with React, Three.js, and React Three Fiber. It features a third-person player character exploring a procedurally generated city with a central park, NPCs, collectibles, and character customization. The app integrates Google's Gemini AI for NPC dialogue and interactions.

## Development Commands

### Setup
```bash
npm install                 # Install dependencies
```

### Running the App
```bash
npm run dev                 # Start development server on port 3000
npm run build              # Build for production
npm run preview            # Preview production build
```

### Environment Setup
Set `GEMINI_API_KEY` in `.env.local` before running. The Vite config exposes this as `process.env.GEMINI_API_KEY` and `process.env.API_KEY`.

## Architecture

### State Management Pattern
- **Central State**: `App.tsx` maintains the single source of truth for `PlayerState` (health, appearance, inventory, coins)
- **Props Down, Callbacks Up**: State flows down to `Experience` → `Player` → `Character`, mutations flow up via `setPlayerState`
- **No Global State Library**: Uses React hooks and prop drilling for simplicity

### Component Hierarchy
```
App.tsx (State Container)
└── KeyboardControls (Input Layer)
    ├── Canvas (3D Rendering)
    │   └── Experience.tsx (3D Scene Orchestrator)
    │       ├── Level.tsx (World Environment)
    │       ├── Player.tsx (Player Controller + Physics)
    │       │   └── Character.tsx (Visual Representation)
    │       ├── NPC.tsx (AI-Driven Characters)
    │       │   └── Character.tsx (Shared Visual)
    │       └── Collectibles (Coins, Items)
    └── Interface.tsx (UI Overlay)
        ├── Health/Stamina Bars
        ├── Inventory Display
        ├── Character Customization Panel
        └── Chat System
```

### Key Systems

#### 1. Player Physics & Movement (Player.tsx)
- **Collision Detection**: AABB collision against obstacles defined in `worldData.ts`
- **Movement**: Keyboard (WASD/Arrows) + mobile joystick support
- **Stamina System**: Running drains stamina (25/s), regenerates when idle (15/s)
- **Gravity & Jumping**: Custom gravity (35) with jump force (12)
- **Camera**: Third-person orbital camera with collision-aware positioning

#### 2. World Generation (worldData.ts)
- **Grid Layout**: 5×5 grid of city blocks (26 units each) with 8-unit streets
- **Central Park**: 0,0,0 position with fountain, trees, benches
- **Buildings**: Procedurally generated heights using deterministic pseudo-random (seed based on grid position)
- **Obstacles Array**: All collidable objects exported as `OBSTACLES` for physics calculations

#### 3. Character System (Character.tsx)
- **Modular Customization**: Separate meshes for body parts (head, torso, legs, shoes)
- **Accessories**: Hats, glasses, hand items (each with specific 3D geometry)
- **Animations**: Action-based poses (wave, punch, selfie, jump, dance, etc.) + idle states
- **Shared Component**: Used by both Player and NPCs with different prop inputs

#### 4. AI Integration (NPC.tsx + Interface.tsx)
- **Gemini API**: NPCs respond contextually using Google's Generative AI
- **Dialogue System**: NPCs have preset dialogues + AI-generated responses
- **Personality**: Each NPC has mood (happy/chill/hyper) affecting behavior
- **Boundary Roaming**: NPCs wander within defined radius using random waypoints

#### 5. Inventory & Collectibles (Experience.tsx)
- **Coin System**: 30 randomly placed coins with animated hover effects
- **Proximity Collection**: Auto-collect within 1 unit radius
- **Inventory UI**: Galaxy-style 3D orbital inventory display (KeyI toggles)
- **Item Types**: Mate, Alfajor, Camiseta (culturally themed items)

### Type System (types.ts)
- **PlayerState**: Central state interface for all player data
- **Controls Enum**: Keyboard/gamepad control mapping
- **Component Props**: Strong typing for Character, NPC, ChatBubble, etc.
- **Customization Types**: Union types for HandItem, Hat, Glasses (ensures valid combinations)

### Mobile Support
- **Virtual Joystick**: Custom event system (`JoystickEvent` interface) for touch controls
- **Responsive UI**: Interface.tsx adapts to mobile viewports
- **Performance**: Uses `dpr={[1, 2]}` for device pixel ratio optimization

## Code Patterns

### Adding New Obstacles
1. Add to `OBSTACLES` array in `worldData.ts` with position, size, color
2. Collision detection is automatic (AABB algorithm in Player.tsx)
3. Visual representation must be added separately in `Level.tsx`

### Adding Character Accessories
1. Define new type in `types.ts` (e.g., extend `HatType` union)
2. Add geometry in `Character.tsx` `renderAccessory()` function
3. Update `Interface.tsx` customization panel with new option
4. Ensure proper positioning relative to head/hand attachment points

### AI NPC Dialogue
- NPC dialogue uses `@google/genai` package
- API key loaded via `process.env.GEMINI_API_KEY`
- Prompts include NPC personality and world context
- Responses rendered in `ChatBubble.tsx` with typewriter effect

### Performance Optimization
- Use `useMemo` for expensive geometry calculations
- `Suspense` boundaries for async 3D asset loading
- `useFrame` callbacks should check refs before accessing (null safety)
- Disable animations/effects when player is far from objects

## Important Constants

### Movement (App.tsx)
```typescript
MOVEMENT_SETTINGS = {
  speed: 8,           // Base walking speed
  runSpeed: 14,       // Sprint speed (when Shift held)
  jumpForce: 12       // Vertical impulse
}
```

### Physics (Player.tsx)
```typescript
PLAYER_RADIUS = 0.4      // Collision sphere radius
GRAVITY = 35             // Downward acceleration
MAX_STAMINA = 100        // Full stamina bar
STAMINA_DRAIN = 25       // Units per second when running
STAMINA_REGEN = 15       // Units per second when idle
```

### World (worldData.ts)
```typescript
BLOCK_SIZE = 26          // Building footprint
STREET_WIDTH = 8         // Space between buildings
GRID_SIZE = 5            // 5×5 city grid
WORLD_LIMITS = 100       // Boundary for collision detection
```

## Common Pitfalls

1. **State Mutations**: Always use `setPlayerState` with spread operator - never mutate state directly
2. **Three.js Refs**: Check `ref.current` exists before accessing in `useFrame` callbacks
3. **Collision Detection**: Obstacles must be in `worldData.ts` - visual-only meshes in Level.tsx don't block movement
4. **Camera Bounds**: Camera follows player but has its own collision system - ensure sync with player position
5. **API Key**: Gemini API calls fail silently if `GEMINI_API_KEY` is not set - check console for errors

## Testing Locally

- Player should spawn at `[0, 0, 5]` (south of central fountain)
- Press `I` to verify inventory system works
- Press `C` to open character customization
- Walk near NPCs to trigger AI dialogue
- Jump near edges to verify collision boundaries
- Run (Shift) until stamina depletes to test regeneration

## View in AI Studio
https://ai.studio/apps/drive/1c9Sahmp8rs-b55nTH8MS5X68PuoEV_Jb
