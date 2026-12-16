import { createContext, type ComponentType } from 'react';
import type { Drawing } from '../chapter3/drawing';
import type { Foundation } from './types';

// A route can load a separate set of lessons and figures with the same guided reading controls.
export const LessonKit = createContext<{
  lessons: Record<string, Foundation>;
  transfers?: Partial<Record<string, ComponentType>>;
  draw: (code:string, value:number, variant:boolean, show:boolean)=>Drawing;
} | null>(null);
