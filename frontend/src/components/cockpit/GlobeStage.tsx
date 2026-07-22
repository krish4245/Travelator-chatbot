import React, { useEffect, useRef, useState } from 'react';
import Globe from 'react-globe.gl';
import { useStore } from '../../store/useStore';

const CITY_TO_COUNTRY: Record<string, string> = {
  tokyo: 'japan',
  japan: 'japan',
  goa: 'india',
  mysore: 'india',
  manali: 'india',
  jaipur: 'india',
  kerala: 'india',
  delhi: 'india',
  mumbai: 'india',
  paris: 'france',
  france: 'france',
  'new york': 'united states of america',
  usa: 'united states of america',
  bali: 'indonesia',
  indonesia: 'indonesia',
  dubai: 'united arab emirates',
  uae: 'united arab emirates',
  sydney: 'australia',
  australia: 'australia',
  singapore: 'singapore',
  cairo: 'egypt',
  egypt: 'egypt'
};

const DEFAULT_CITIES = [
  { lat: 35.6762, lng: 139.6503, name: 'Tokyo', country: 'Japan' },
  { lat: 12.2958, lng: 76.6394, name: 'Mysore', country: 'India' },
  { lat: 48.8566, lng: 2.3522, name: 'Paris', country: 'France' },
  { lat: 40.7128, lng: -74.0060, name: 'New York', country: 'USA' },
  { lat: 15.2993, lng: 74.1240, name: 'Goa', country: 'India' },
  { lat: -8.3405, lng: 115.0920, name: 'Bali', country: 'Indonesia' }
];

export default function GlobeStage() {
  const globeEl = useRef<any>();
  const { 
    destinations, 
    selectedDestination, 
    setSearchQuery, 
    setSelectedDestination,
    flightArcs,
    currentPlan
  } = useStore();

  const [countries, setCountries] = useState<any>({ features: [] });

  useEffect(() => {
    // Fetch world GeoJSON for country border polygon highlighting
    fetch('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson')
      .then(res => res.json())
      .then(setCountries)
      .catch(err => console.warn("Failed fetching country borders GeoJSON", err));
  }, []);

  // Smooth Camera Rotation & Auto-Zoom to typed destination
  useEffect(() => {
    if (selectedDestination && globeEl.current) {
      globeEl.current.controls().autoRotate = false;
      globeEl.current.pointOfView(
        {
          lat: selectedDestination.lat,
          lng: selectedDestination.lng,
          altitude: 1.35
        },
        1800
      );
    }
  }, [selectedDestination]);

  // Target Pins for attractions & highlights
  const attractions = currentPlan?.places?.attractions 
    ? currentPlan.places.attractions.map((a: any) => ({
        lat: a.lat || selectedDestination?.lat || 0,
        lng: a.lng || selectedDestination?.lng || 0,
        name: a.name,
        type: a.type || 'Spot',
        cost: a.avg_cost ? `$${a.avg_cost}` : 'Free'
      })) 
    : [];

  const pointsData = [
    ...(destinations.length > 0 ? destinations : DEFAULT_CITIES),
    ...attractions
  ].map((d: any) => ({
    lat: d.lat,
    lng: d.lng,
    name: d.name,
    type: d.type || 'City',
    cost: d.cost || '',
    color: selectedDestination?.name.toLowerCase() === d.name.toLowerCase() ? '#34d399' : '#059669'
  }));

  // Emerald Flight Arcs connecting Origin -> Target Destination
  const targetLat = selectedDestination?.lat || 35.6762;
  const targetLng = selectedDestination?.lng || 139.6503;
  
  const arcsData = flightArcs.length > 0 ? flightArcs : [
    { startLat: 28.6139, startLng: 77.2090, endLat: targetLat, endLng: targetLng, color: ['#34d399', '#10b981'] }
  ];

  // Pulsing Target Rings over selected destination
  const ringsData = selectedDestination ? [{
    lat: selectedDestination.lat,
    lng: selectedDestination.lng,
    maxR: 9,
    propagationSpeed: 4,
    repeatPeriod: 800
  }] : [];

  // Match Target Country for Glowing Polygon Highlight
  const targetName = selectedDestination?.name?.toLowerCase() || selectedDestination?.country?.toLowerCase() || '';
  const mappedCountry = CITY_TO_COUNTRY[targetName] || targetName;

  const isTargetCountry = (properties: any) => {
    if (!selectedDestination) return false;
    const cName = (properties.NAME || properties.ADMIN || properties.SOV0NAME || '').toLowerCase();
    return cName.includes(mappedCountry) || mappedCountry.includes(cName);
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden', background: '#09090b' }}>
      {/* 3D REAL-TIME SATELLITE GLOBE */}
      <Globe
        ref={globeEl}
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        backgroundColor="rgba(9, 9, 11, 1)"
        showAtmosphere={true}
        atmosphereColor="#34d399"
        atmosphereAltitude={0.16}

        // Country Polygon Highlight in Glowing Emerald
        polygonsData={countries.features}
        polygonAltitude={(d: any) => isTargetCountry(d.properties) ? 0.025 : 0.002}
        polygonCapColor={(d: any) => isTargetCountry(d.properties) ? 'rgba(52, 211, 153, 0.75)' : 'rgba(24, 24, 27, 0.5)'}
        polygonSideColor={(d: any) => isTargetCountry(d.properties) ? 'rgba(52, 211, 153, 0.4)' : 'rgba(52, 211, 153, 0.1)'}
        polygonStrokeColor={(d: any) => isTargetCountry(d.properties) ? '#34d399' : 'rgba(52, 211, 153, 0.3)'}
        onPolygonClick={(polygon: any) => {
          const name = polygon.properties.NAME;
          setSearchQuery(`Plan a trip to ${name}`);
        }}

        // Glowing 3D Trajectory Flight Arcs
        arcsData={arcsData}
        arcStartLat={(d: any) => d.startLat}
        arcStartLng={(d: any) => d.startLng}
        arcEndLat={(d: any) => d.endLat}
        arcEndLng={(d: any) => d.endLng}
        arcColor={() => ['#34d399', '#059669']}
        arcDashLength={0.4}
        arcDashGap={0.2}
        arcDashAnimateTime={1400}
        arcStroke={0.75}

        // Tactical Target Pins
        pointsData={pointsData}
        pointColor={(d: any) => d.color}
        pointAltitude={0.05}
        pointRadius={0.45}
        pointLabel={(d: any) => `
          <div style="background: #18181b; padding: 6px 10px; border-radius: 6px; border: 1px solid #34d399; color: white; font-family: Geist Mono, monospace; font-size: 11px;">
            <span style="color: #34d399;">●</span> <b>${d.name}</b> (${d.type})
          </div>
        `}
        onPointClick={(pt: any) => {
          setSelectedDestination({ lat: pt.lat, lng: pt.lng, name: pt.name, country: pt.name });
          setSearchQuery(`Plan a trip to ${pt.name}`);
        }}

        // Pulsing Target Ring
        ringsData={ringsData}
        ringColor={() => (t: number) => `rgba(52, 211, 153, ${1 - t})`}
        ringMaxRadius="maxR"
        ringPropagationSpeed="propagationSpeed"
        ringRepeatPeriod="repeatPeriod"
      />

      {/* Radial Vignette Overlay for Depth */}
      <div 
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: 'none',
          background: 'radial-gradient(circle at center, transparent 35%, rgba(9, 9, 11, 0.85) 90%)',
          zIndex: 10
        }}
      />
    </div>
  );
}
