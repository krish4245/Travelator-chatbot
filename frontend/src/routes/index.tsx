import React, { useEffect } from 'react';
import SidebarRail from '../components/cockpit/SidebarRail';
import TopToolbar from '../components/cockpit/TopToolbar';
import GlobeStage from '../components/cockpit/GlobeStage';
import ChatHUD from '../components/cockpit/ChatHUD';
import Telemetry from '../components/cockpit/Telemetry';
import { useStore } from '../store/useStore';
import { fetchDestinations } from '../lib/api';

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
          { lat: 40.7128, lng: -74.0060, name: 'New York', country: 'USA' }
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
      display: 'flex'
    }}>
      {/* 1. Left Sidebar Rail */}
      <SidebarRail />

      {/* 2. Main Cockpit Stage Container */}
      <div style={{ flex: 1, height: '100%', position: 'relative', overflow: 'hidden' }}>
        {/* Right Edge Telemetry Readout */}
        <Telemetry />

        {/* Full-Bleed 3D Globe Stage */}
        <GlobeStage />

        {/* Docked Flight Computer Chat HUD */}
        <ChatHUD />
      </div>
    </div>
  );
}
