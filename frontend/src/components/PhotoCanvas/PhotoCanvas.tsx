// PhotoCanvas.tsx — Full-screen destination backdrop (globe stays on z=1, this on z=2)
import React from 'react';
import HeroKenBurns from './HeroKenBurns';
import { useStore } from '../../store/useStore';

export default function PhotoCanvas() {
  const { tripData } = useStore();
  const visible = !!tripData?.hero_image;

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none' }}>
      <HeroKenBurns
        imageUrl={tripData?.hero_image || ''}
        visible={visible}
      />
    </div>
  );
}
