
export interface Obstacle {
  id: string;
  position: [number, number, number];
  size: [number, number, number]; // Width, Height, Depth
  color?: string;
  rotation?: [number, number, number];
  shape?: 'box' | 'cylinder'; 
}

export const BLOCK_SIZE = 26;
export const STREET_WIDTH = 8;
export const GRID_SIZE = 5; // 5x5 grid
export const GRID_STEP = BLOCK_SIZE + STREET_WIDTH; // 34 units between block centers
export const PARK_SIZE = BLOCK_SIZE; // Park occupies one block

// Generate Obstacles
const obstacles: Obstacle[] = [];

// Central Fountain Collision
obstacles.push({
    id: 'fountain_base',
    position: [0, 0.6, 0],
    size: [4, 1.2, 4],
    color: '#4cc9f0',
    shape: 'cylinder'
});

// Park Trees (Relative to 0,0,0)
const parkTreeOffsets = [
    [-8, -8], [8, 8], [-8, 8], [8, -8]
];
parkTreeOffsets.forEach((off, i) => {
    obstacles.push({
        id: `park_tree_${i}`,
        position: [off[0], 0, off[1]],
        size: [1, 10, 1], // Tree trunk collision
        color: '#2d6a4f'
    });
});

// Park Benches
const benchOffsets = [
    { pos: [0, -5], rot: 0, size: [2, 2, 0.6] },
    { pos: [0, 5], rot: Math.PI, size: [2, 2, 0.6] },
    { pos: [-5, 0], rot: Math.PI/2, size: [0.6, 2, 2] }, // Rotated 90 deg means width/depth swap relative to axis
    { pos: [5, 0], rot: -Math.PI/2, size: [0.6, 2, 2] }
];
benchOffsets.forEach((b, i) => {
    obstacles.push({
        id: `park_bench_${i}`,
        position: [b.pos[0], 0.5, b.pos[1]],
        size: [b.size[0], 1, b.size[2]] as [number, number, number],
        color: '#8d5524'
    });
});

// Specific Props Collision
obstacles.push({
    id: 'chori_stand',
    position: [5, 1.5, 5],
    size: [2, 3, 1.5],
    color: '#e63946'
});

// Generate 5x5 Grid Blocks
const offset = Math.floor(GRID_SIZE / 2); // 2

for (let x = -offset; x <= offset; x++) {
    for (let z = -offset; z <= offset; z++) {
        // Skip Center (Plaza)
        if (x === 0 && z === 0) continue;

        const posX = x * GRID_STEP;
        const posZ = z * GRID_STEP;

        // Deterministic pseudo-random for height
        const seed = Math.abs(x * 7 + z * 13);
        const isTall = seed % 3 === 0;
        const height = isTall ? 20 : 8 + (seed % 5); 

        // Building Collision
        obstacles.push({
            id: `bldg_${x}_${z}`,
            position: [posX, height / 2, posZ],
            size: [BLOCK_SIZE - 6, height, BLOCK_SIZE - 6], 
            color: '#999'
        });

        // Street Lamps (Corners of the block)
        // Visuals are at: posX - 13, posZ - 13 (rotated) etc.
        // Lamp post is thin, but let's give it a small box
        obstacles.push({
            id: `lamp_${x}_${z}_1`,
            position: [posX - 13, 0, posZ - 13],
            size: [0.5, 4, 0.5],
            color: '#222'
        });
        obstacles.push({
            id: `lamp_${x}_${z}_2`,
            position: [posX + 13, 0, posZ + 13],
            size: [0.5, 4, 0.5],
            color: '#222'
        });
    }
}

export const OBSTACLES = obstacles;
export const WORLD_LIMITS = 100;
