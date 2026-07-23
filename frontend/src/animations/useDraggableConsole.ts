// useDraggableConsole.ts — GSAP Draggable hook for the floating Command Console
import { useRef, useEffect } from 'react';
import { gsap, Draggable, useGSAP } from '../animations/gsapConfig';

const STORAGE_KEY = 'travelmate_console_pos';

function snapToNearestEdge(draggable: any, element: HTMLElement) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const rect = element.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const distLeft = cx;
  const distRight = vw - cx;
  const distTop = cy;
  const distBottom = vh - cy;
  const minDist = Math.min(distLeft, distRight, distTop, distBottom);
  const SNAP_THRESHOLD = 80;

  if (minDist > SNAP_THRESHOLD) return;

  let targetX = parseFloat(element.style.left || '0') || gsap.getProperty(element, 'x') as number;
  let targetY = parseFloat(element.style.top || '0') || gsap.getProperty(element, 'y') as number;

  if (minDist === distLeft) targetX = 10;
  else if (minDist === distRight) targetX = vw - rect.width - 10;
  else if (minDist === distTop) targetY = 10;
  else if (minDist === distBottom) targetY = vh - rect.height - 10;

  gsap.to(element, { x: targetX - rect.left + (gsap.getProperty(element, 'x') as number), duration: 0.35, ease: 'power3.out' });
}

export function useDraggableConsole() {
  const panelRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);

  // Restore last position on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && panelRef.current) {
      try {
        const { x, y } = JSON.parse(saved);
        gsap.set(panelRef.current, { x, y });
      } catch {}
    }
  }, []);

  useGSAP(() => {
    if (!panelRef.current || !handleRef.current) return;

    Draggable.create(panelRef.current, {
      trigger: handleRef.current,
      type: 'x,y',
      bounds: { minX: 0, minY: 0, maxX: window.innerWidth - 480, maxY: window.innerHeight - 400 },
      edgeResistance: 0.65,
      onDragEnd: function () {
        snapToNearestEdge(this, panelRef.current!);
        // Persist position
        const x = gsap.getProperty(panelRef.current!, 'x') as number;
        const y = gsap.getProperty(panelRef.current!, 'y') as number;
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ x, y }));
      },
    });
  }, { scope: panelRef });

  return { panelRef, handleRef };
}
