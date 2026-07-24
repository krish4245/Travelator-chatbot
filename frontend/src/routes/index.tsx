import React, { useEffect } from 'react';
import SidebarRail from '../components/cockpit/SidebarRail';
import GlobeStage from '../components/cockpit/GlobeStage';
import CommandConsole from '../components/CommandConsole/CommandConsole';
import Telemetry from '../components/cockpit/Telemetry';
import PhotoCanvas from '../components/PhotoCanvas/PhotoCanvas';
import { useStore } from '../store/useStore';
import { fetchDestinations } from '../lib/api';
import '../animations/gsapConfig'; // Register GSAP plugins on boot
import StarsBackground from '../components/StarsBackground';

export default function CockpitIndexRoute() {
  const { setDestinations } = useStore();

  useEffect(() => {
    const loadData = async () => {
      const data = await fetchDestinations();
      if (data && data.length > 0) {
        setDestinations(data);
      } else {
        setDestinations([
          { lat: 35.6762, lng: 139.6503, name: 'Tokyo', country: 'Japan' },
          { lat: 12.2958, lng: 76.6394, name: 'Mysore', country: 'India' },
          { lat: 48.8566, lng: 2.3522, name: 'Paris', country: 'France' },
          { lat: 40.7128, lng: -74.0060, name: 'New York', country: 'USA' },
          { lat: 15.2993, lng: 74.1240, name: 'Goa', country: 'India' },
          { lat: -8.3405, lng: 115.0920, name: 'Bali', country: 'Indonesia' },
        ]);
      }
    };
    loadData();
  }, [setDestinations]);

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      overflow: 'hidden',
      position: 'relative',
      background: '#09090b',
      display: 'flex',
    }}>
      {/* 1. Left Sidebar Rail */}
      <SidebarRail />

      {/* 2. Main Stage — everything stacks here */}
      <div style={{ flex: 1, height: '100%', position: 'relative', overflow: 'hidden' }}>

        <StarsBackground pointerEvents={false} speed={25} factor={0.08} />

        {/* Layer 1: 3D Globe (base) */}
        <GlobeStage />

        {/* Layer 2: Ken Burns destination photography (sits above globe, blends into it) */}
        <PhotoCanvas />

        {/* Layer 3: Right-edge HUD telemetry */}
        <Telemetry />

        {/* Layer 4: Draggable Command Console */}
        <CommandConsole />
      </div>
    </div>
  );
}
