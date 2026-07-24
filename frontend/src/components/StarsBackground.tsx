import React, { useEffect, useRef } from 'react';

interface StarsBgProps extends React.HTMLAttributes<HTMLDivElement> {
  pointerEvents?: boolean;
}

interface Star {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  alphaDir: number;  // twinkle direction
  twinkleSpeed: number;
  layer: number; // 0=far, 1=mid, 2=near
}

export default function StarsBackground({ pointerEvents = false, style, ...props }: StarsBgProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let stars: Star[] = [];
    let w = 0, h = 0;

    const resize = () => {
      w = canvas.offsetWidth;
      h = canvas.offsetHeight;
      canvas.width = w;
      canvas.height = h;
      buildStars();
    };

    const buildStars = () => {
      stars = [];
      // Layer breakdown: lots of tiny far stars, fewer big bright ones
      const counts = [Math.floor(w * h / 1200), Math.floor(w * h / 4000), Math.floor(w * h / 9000)];
      const radii   = [[0.2, 0.7], [0.6, 1.1], [0.9, 1.8]];
      const alphas  = [[0.2, 0.55], [0.4, 0.75], [0.6, 1.0]];

      for (let layer = 0; layer < 3; layer++) {
        for (let i = 0; i < counts[layer]; i++) {
          const [rMin, rMax] = radii[layer];
          const [aMin, aMax] = alphas[layer];
          const alpha = aMin + Math.random() * (aMax - aMin);
          stars.push({
            x: Math.random() * w,
            y: Math.random() * h,
            radius: rMin + Math.random() * (rMax - rMin),
            alpha,
            alphaDir: Math.random() > 0.5 ? 1 : -1,
            twinkleSpeed: 0.003 + Math.random() * 0.009,
            layer,
          });
        }
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      // Deep-space gradient: very dark at center, slightly lighter edges (like Google Earth)
      const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.7);
      grad.addColorStop(0, 'rgba(4, 4, 10, 0)');
      grad.addColorStop(1, 'rgba(2, 2, 6, 0.3)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      for (const star of stars) {
        // Twinkle
        star.alpha += star.alphaDir * star.twinkleSpeed;
        const [aMin, aMax] = [[0.15, 0.55], [0.35, 0.75], [0.5, 1.0]][star.layer];
        if (star.alpha >= aMax) { star.alpha = aMax; star.alphaDir = -1; }
        if (star.alpha <= aMin) { star.alpha = aMin; star.alphaDir = 1; }

        // Draw star — slightly blue-white like real stars
        ctx.beginPath();
        const hue = 200 + Math.random() * 60; // slight color drift per frame for ultra-realism
        ctx.fillStyle = `hsla(${hue}, 20%, 98%, ${star.alpha})`;
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fill();

        // Add a soft glow for the brightest near-layer stars
        if (star.layer === 2 && star.alpha > 0.75) {
          ctx.beginPath();
          const glow = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, star.radius * 4);
          glow.addColorStop(0, `rgba(180, 220, 255, ${star.alpha * 0.35})`);
          glow.addColorStop(1, `rgba(180, 220, 255, 0)`);
          ctx.fillStyle = glow;
          ctx.arc(star.x, star.y, star.radius * 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(draw);
    };

    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas.parentElement!);
    resize();
    draw();

    return () => {
      ro.disconnect();
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 0,
        pointerEvents: pointerEvents ? 'auto' : 'none',
        background: '#04040a', // near-black deep space base
        ...style,
      }}
      {...props}
    >
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
    </div>
  );
}
