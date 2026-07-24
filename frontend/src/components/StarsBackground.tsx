import React, { useEffect, useRef } from 'react';

interface StarsBackgroundProps extends React.HTMLAttributes<HTMLDivElement> {
  factor?: number;
  speed?: number;
  starColor?: string;
  pointerEvents?: boolean;
}

export default function StarsBackground({
  factor = 0.05,
  speed = 50,
  starColor = '#ffffff',
  pointerEvents = true,
  style,
  ...props
}: StarsBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let stars: { x: number; y: number; radius: number; vx: number; vy: number; alpha: number }[] = [];
    let width = 0;
    let height = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      initStars();
    };

    const initStars = () => {
      stars = [];
      const numStars = Math.floor((width * height) * factor * 0.003);
      for (let i = 0; i < numStars; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 1.2 + 0.3,
          vx: (Math.random() - 0.5) * speed * 0.005,
          vy: (Math.random() - 0.5) * speed * 0.005,
          alpha: Math.random() * 0.8 + 0.2
        });
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      
      stars.forEach((star) => {
        ctx.beginPath();
        ctx.fillStyle = `${starColor}${Math.floor(star.alpha * 255).toString(16).padStart(2, '0')}`;
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fill();

        star.x += star.vx;
        star.y += star.vy;

        // Wrap around smoothly
        if (star.x < 0) star.x = width;
        if (star.x > width) star.x = 0;
        if (star.y < 0) star.y = height;
        if (star.y > height) star.y = 0;
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    window.addEventListener('resize', resize);
    resize();
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [factor, speed, starColor]);

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: pointerEvents ? 'auto' : 'none',
        zIndex: 0,
        background: 'transparent',
        ...style
      }}
      {...props}
    >
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
}
