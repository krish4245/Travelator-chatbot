// GSAP Configuration — single plugin registration point for TravelMate v3
import { gsap } from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { Flip } from 'gsap/Flip';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(Draggable, MotionPathPlugin, Flip, useGSAP);

export { gsap, Draggable, MotionPathPlugin, Flip, useGSAP };

// Shared easing constants — use these everywhere for consistency
export const EASE = {
  smooth: 'power3.out',
  in: 'power2.in',
  bounce: 'elastic.out(1, 0.3)',
  spring: 'back.out(1.4)',
  linear: 'none',
  reveal: 'power4.out',
} as const;

// Shared duration constants
export const DUR = {
  fast: 0.2,
  normal: 0.45,
  slow: 0.75,
  reveal: 1.2,
  kenBurns: 8,
} as const;
