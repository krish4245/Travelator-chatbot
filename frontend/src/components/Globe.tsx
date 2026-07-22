import { useEffect, useRef, useState } from 'react';
import Globe from 'react-globe.gl';
import { useStore } from '../store/useStore';
import { RotateCcw } from 'lucide-react';

const CITIES = [
  { lat: 12.2958, lng: 76.6394, name: 'Mysore', country: 'India' },
  { lat: 48.8566, lng: 2.3522, name: 'Paris', country: 'France' },
  { lat: 35.6762, lng: 139.6503, name: 'Tokyo', country: 'Japan' },
  { lat: 40.7128, lng: -74.0060, name: 'New York', country: 'USA' },
  { lat: 15.2993, lng: 74.1240, name: 'Goa', country: 'India' },
  { lat: -8.3405, lng: 115.0920, name: 'Bali', country: 'Indonesia' },
  { lat: 25.2048, lng: 55.2708, name: 'Dubai', country: 'UAE' },
  { lat: 26.9124, lng: 75.7873, name: 'Jaipur', country: 'India' },
  { lat: 51.5074, lng: -0.1278, name: 'London', country: 'UK' },
  { lat: -33.8688, lng: 151.2093, name: 'Sydney', country: 'Australia' },
  { lat: 1.3521, lng: 103.8198, name: 'Singapore', country: 'Singapore' },
  { lat: 30.0444, lng: 31.2357, name: 'Cairo', country: 'Egypt' }
];

export default function InteractiveGlobe() {
  const globeEl = useRef<any>();
  const { 
    destinations, 
    selectedDestination, 
    setSearchQuery, 
    setSelectedDestination,
    flightArcs,
    activeOverlays,
    currentPlan
  } = useStore();

  const [countries, setCountries] = useState<any>({ features: [] });
  const [worldCities, setWorldCities] = useState<any[]>([]);

  useEffect(() => {
    // Load world GeoJSON for country borders
    fetch('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson')
      .then(res => res.json())
      .then(setCountries)
      .catch(err => console.warn("Failed fetching country borders GeoJSON", err));

    // Load 500+ global cities & state capitals
    fetch('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_populated_places_simple.geojson')
      .then(res => res.json())
      .then(data => {
        if (data && data.features) {
          const parsedCities = data.features
            .filter((f: any) => f.properties && f.properties.NAME && typeof f.properties.NAME === 'string' && f.properties.NAME.trim().length > 0)
            .map((f: any) => ({
              name: f.properties.NAME.trim(),
              country: f.properties.SOV0NAME || f.properties.ADM0NAME || 'Country',
              lat: f.geometry.coordinates[1],
              lng: f.geometry.coordinates[0],
              pop: f.properties.POP_MAX || 0
            }));
          setWorldCities(parsedCities);
        }
      })
      .catch(err => console.warn("Failed loading cities GeoJSON", err));
  }, []);

  // Smooth Camera Panning & Auto-Zoom when selectedDestination changes
  useEffect(() => {
    if (selectedDestination && globeEl.current) {
      globeEl.current.controls().autoRotate = false;
      globeEl.current.pointOfView(
        {
          lat: selectedDestination.lat,
          lng: selectedDestination.lng,
          altitude: 1.4
        },
        2000
      );
    }
  }, [selectedDestination]);

  const resetView = () => {
    setSelectedDestination(null);
    if (globeEl.current) {
      globeEl.current.controls().autoRotate = true;
      globeEl.current.controls().autoRotateSpeed = 0.5;
      globeEl.current.pointOfView({ lat: 20, lng: 0, altitude: 2.5 }, 1500);
    }
  };

  // Pin Markers for attractions & spots
  const attractions = activeOverlays.spots && currentPlan?.places?.attractions 
    ? currentPlan.places.attractions.map((a: any) => ({
        lat: a.lat || selectedDestination?.lat || 0,
        lng: a.lng || selectedDestination?.lng || 0,
        name: a.name,
        type: a.type || 'Attraction',
        cost: a.avg_cost ? `$${a.avg_cost}` : 'Free'
      })) 
    : [];

  const pointsData = [
    ...(destinations.length > 0 ? destinations : CITIES),
    ...attractions
  ].map((d: any) => ({
    lat: d.lat,
    lng: d.lng,
    name: d.name,
    type: d.type || 'City',
    cost: d.cost || '',
    color: selectedDestination?.name.toLowerCase() === d.name.toLowerCase() ? '#ff00d4' : '#00d4ff',
  }));

  // Dynamic City & Landmark Labels
  const allCities = worldCities.length > 0 ? worldCities : CITIES;
  const labelsData = allCities.map(c => ({
    lat: c.lat,
    lng: c.lng,
    text: c.name,
    color: '#00d4ff',
    size: 0.95
  }));

  // Glowing Pulsing Rings on Selected Target
  const ringsData = selectedDestination ? [{
    lat: selectedDestination.lat,
    lng: selectedDestination.lng,
    maxR: 8,
    propagationSpeed: 4,
    repeatPeriod: 800
  }] : [];

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      {/* Floating Reset View Button */}
      <button
        onClick={resetView}
        className="glass"
        style={{
          position: 'absolute',
          top: '24px',
          right: '24px',
          zIndex: 50,
          padding: '10px 18px',
          borderRadius: '24px',
          border: '1px solid rgba(0, 212, 255, 0.4)',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          cursor: 'pointer',
          fontSize: '13px',
          fontWeight: 600,
          backdropFilter: 'blur(12px)',
          background: 'rgba(10, 10, 26, 0.8)',
          boxShadow: '0 4px 20px rgba(0, 212, 255, 0.2)'
        }}
      >
        <RotateCcw size={15} color="#00d4ff" /> Reset View
      </button>

      {/* 3D GLOBE CANVAS WITH NIGHT CITY LIGHTS */}
      <Globe
        ref={globeEl}
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        backgroundColor="rgba(0,0,0,0)"
        showAtmosphere={true}
        atmosphereColor="#00d4ff"
        atmosphereAltitude={0.18}
        
        // Subdued Country Polygons with Magenta Highlight
        polygonsData={countries.features}
        polygonAltitude={(d: any) => (selectedDestination && d.properties.NAME.toLowerCase() === selectedDestination.country.toLowerCase() ? 0.015 : 0.002)}
        polygonCapColor={(d: any) => {
          if (selectedDestination && d.properties.NAME.toLowerCase() === selectedDestination.country.toLowerCase()) {
            return 'rgba(255, 0, 212, 0.7)'; // Neon magenta for selected country
          }
          return 'rgba(15, 23, 42, 0.4)'; // Subdued dark vector map
        }}
        polygonSideColor={() => 'rgba(0, 212, 255, 0.1)'}
        polygonStrokeColor={() => 'rgba(0, 212, 255, 0.4)'}
        onPolygonClick={(polygon: any) => {
          const name = polygon.properties.NAME;
          setSearchQuery(`Plan a 5-day itinerary for ${name}`);
        }}

        // Glowing 3D Trajectory Flight Arcs
        arcsData={activeOverlays.routes ? flightArcs : []}
        arcStartLat={(d: any) => d.startLat}
        arcStartLng={(d: any) => d.startLng}
        arcEndLat={(d: any) => d.endLat}
        arcEndLng={(d: any) => d.endLng}
        arcColor={(d: any) => d.color || ['#00d4ff', '#ff00d4']}
        arcDashLength={0.4}
        arcDashGap={0.2}
        arcDashAnimateTime={1500}
        arcStroke={0.8}

        // 3D Pins & Landmarks
        pointsData={pointsData}
        pointColor={(d: any) => d.color}
        pointAltitude={0.06}
        pointRadius={0.45}
        pointLabel={(d: any) => `
          <div style="background: rgba(10, 10, 26, 0.95); padding: 8px 12px; border-radius: 8px; border: 1px solid rgba(0,212,255,0.5); color: white; font-family: Inter, sans-serif;">
            <b>${d.name}</b> <br/>
            <span style="color: #00d4ff; font-size: 11px;">${d.type} ${d.cost ? '· ' + d.cost : ''}</span>
          </div>
        `}
        onPointClick={(pt: any) => {
          setSelectedDestination({ lat: pt.lat, lng: pt.lng, name: pt.name, country: pt.name });
          setSearchQuery(`Plan a trip to ${pt.name}`);
        }}

        // Dynamic City Labels
        labelsData={labelsData}
        labelLat={(d: any) => d.lat}
        labelLng={(d: any) => d.lng}
        labelText={(d: any) => d.text || 'City'}
        labelSize={(d: any) => d.size}
        labelColor={() => '#00d4ff'}
        labelDotRadius={0.3}
        onLabelClick={(l: any) => {
          setSelectedDestination({ lat: l.lat, lng: l.lng, name: l.text, country: l.text });
          setSearchQuery(`Plan a trip to ${l.text}`);
        }}

        // Pulsing Target Rings
        ringsData={ringsData}
        ringColor={() => (t: number) => `rgba(255, 0, 212, ${1 - t})`}
        ringMaxRadius="maxR"
        ringPropagationSpeed="propagationSpeed"
        ringRepeatPeriod="repeatPeriod"
      />
    </div>
  );
}
