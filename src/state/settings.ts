import { create } from 'zustand';
import type { Difficulty } from '../domain/difficulty';
export const useSettings = create<{difficulty:Difficulty;setDifficulty:(difficulty:Difficulty)=>void}>(set=>({difficulty:'normal',setDifficulty:difficulty=>set({difficulty})}));
