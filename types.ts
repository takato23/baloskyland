
import React from 'react';

export enum Controls {
  forward = 'forward',
  backward = 'backward',
  left = 'left',
  right = 'right',
  jump = 'jump',
  run = 'run',
  inventory = 'inventory',
  toggleCustomization = 'toggleCustomization',
  emote1 = 'emote1',
  emote2 = 'emote2',
  emote3 = 'emote3',
  emote4 = 'emote4',
}

export type HandItemType = 'none' | 'mate' | 'fernet' | 'phone' | 'pizza' | 'camera' | 'sword' | 'balloon';
export type HatType = 'none' | 'piluso' | 'cap' | 'ears' | 'tophat' | 'cowboy' | 'crown' | 'party';
export type GlassesType = 'none' | 'shades' | 'nerd' | 'cyber' | 'cyclops' | '3d';

export type ActionType = 'wave' | 'punch' | 'selfie' | 'idle' | 'spin' | 'jump' | 'dance' | 'shrug' | 'check_watch';
export type Mood = 'happy' | 'chill' | 'hyper';

export interface NeonSignProps {
  text: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  size?: number;
}

export interface PlayerState {
  name: string;
  health: number; // Added health
  skinColor: string;
  shirtColor: string;
  pantsColor: string;
  shoesColor: string;
  hat: HatType;
  handItem: HandItemType;
  glasses: GlassesType;
  inventory: string[];
  coins: number;
}

export interface CharacterProps {
  skinColor: string;
  shirtColor: string;
  pantsColor: string;
  shoesColor: string;
  hat: HatType;
  handItem: HandItemType;
  glasses: GlassesType;
  isMoving: boolean;
  isJumping: boolean;
  action?: ActionType;
  mood?: Mood;
}

export interface NPCProps {
  name: string;
  position: [number, number, number];
  boundaryRadius: number;
  skinColor: string;
  shirtColor: string;
  pantsColor: string;
  shoesColor: string;
  hat: HatType;
  handItem: HandItemType;
  glasses: GlassesType;
  dialogues: string[];
  idleAction?: ActionType;
  moveSpeed?: number;
  mood?: Mood;
}

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: number;
}

export interface JoystickDetail {
    x: number; // -1 to 1
    y: number; // -1 to 1
}

export interface JoystickEvent extends CustomEvent {
    detail: JoystickDetail;
}
