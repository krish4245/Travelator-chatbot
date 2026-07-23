// GalleryGrid.tsx — Staggered photo card cascade using GSAP
import React, { useRef, useEffect, useState } from 'react';
import { gsap, EASE } from '../../animations/gsapConfig';

interface GalleryGridProps {
  images: string[];
  visible: boolean;
}

export default function GalleryGrid({ images, visible }: GalleryGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!gridRef.current) return;
    const cards = gridRef.current.querySelectorAll('.photo-card');

    if (visible && cards.length > 0) {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 28, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, stagger: 0.08, duration: 0.55, ease: EASE.smooth, delay: 0.4 }
      );
    } else {
      gsap.set(cards, { opacity: 0 });
    }
  }, [visible, images]);

  const openLightbox = (src: string, e: React.MouseEvent<HTMLDivElement>) => {
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    setLightboxSrc(src);
    requestAnimationFrame(() => {
      if (lightboxRef.current) {
        gsap.fromTo(
          lightboxRef.current,
          {
            x: rect.left - window.innerWidth / 2 + rect.width / 2,
            y: rect.top - window.innerHeight / 2 + rect.height / 2,
            scale: rect.width / window.innerWidth,
            opacity: 0,
          },
          { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.5, ease: EASE.smooth }
        );
      }
    });
  };

  const closeLightbox = () => {
    if (lightboxRef.current) {
      gsap.to(lightboxRef.current, {
        scale: 0.85, opacity: 0, duration: 0.3, ease: EASE.smooth,
        onComplete: () => setLightboxSrc(null),
      });
    }
  };

  if (!visible || images.length === 0) return null;

  return (
    <>
      <div ref={gridRef} style={{ display: 'flex', gap: '6px', padding: '0 16px 16px', flexWrap: 'wrap' }}>
        {images.map((src, i) => (
          <div
            key={i}
            className="photo-card"
            onClick={(e) => openLightbox(src, e)}
            style={{
              width: i === 0 ? '100%' : 'calc(50% - 3px)',
              height: i === 0 ? '180px' : '100px',
              borderRadius: '8px',
              overflow: 'hidden',
              cursor: 'pointer',
              opacity: 0,
              flexShrink: 0,
              border: '1px solid #27272a',
            }}
          >
            <img
              src={src}
              alt={`Gallery ${i + 1}`}
              style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease', display: 'block' }}
              onMouseEnter={e => { (e.currentTarget as HTMLImageElement).style.transform = 'scale(1.06)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLImageElement).style.transform = 'scale(1)'; }}
            />
          </div>
        ))}
      </div>

      {/* Lightbox */}
      {lightboxSrc && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(0,0,0,0.92)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer',
          }}
          onClick={closeLightbox}
        >
          <div ref={lightboxRef} style={{ maxWidth: '90vw', maxHeight: '90vh' }}>
            <img src={lightboxSrc} alt="Lightbox" style={{ maxWidth: '100%', maxHeight: '90vh', borderRadius: '10px', boxShadow: '0 0 80px rgba(52,211,153,0.2)' }} />
          </div>
        </div>
      )}
    </>
  );
}
