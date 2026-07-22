import React, { useState } from 'react';
import HTMLFlipBookRaw from 'react-pageflip';
import { useStore } from '../store/useStore';
import { Compass, BookOpen, X, Library, Trash2, Sun, MapPin, Clock } from 'lucide-react';

const HTMLFlipBook: any = (HTMLFlipBookRaw as any).default || HTMLFlipBookRaw;

// VINTAGE PAPER NOISE OVERLAY SVG
const PaperNoiseOverlay = () => (
  <svg 
    style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      opacity: 0.05,
      mixBlendMode: 'multiply',
      zIndex: 2
    }}
  >
    <filter id="paperNoise">
      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
    </filter>
    <rect width="100%" height="100%" filter="url(#paperNoise)" />
  </svg>
);

// PAGE COMPONENT
const Page = React.forwardRef<HTMLDivElement, { children: React.ReactNode; pageNum: number; isCover?: boolean; density?: string }>((props, ref) => {
  if (props.isCover) {
    return (
      <div 
        ref={ref} 
        data-density={props.density || "hard"}
        className="field-journal-cover"
        style={{
          background: 'linear-gradient(135deg, #4a1d13 0%, #2b110b 50%, #170905 100%)',
          color: '#f4ecd8',
          padding: '24px',
          border: '4px solid #a8823a',
          borderRadius: '6px',
          boxShadow: 'inset 0 0 60px rgba(0,0,0,0.9), 0 20px 40px rgba(0,0,0,0.8)',
          height: '100%',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <PaperNoiseOverlay />
        
        {/* Spine Stitching Effect */}
        <div style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: '14px',
          borderRight: '2px dashed #8b7355',
          background: 'rgba(0,0,0,0.2)'
        }} />

        <div style={{
          border: '1px solid #a8823a',
          padding: '28px 16px',
          borderRadius: '4px',
          width: '90%',
          background: 'rgba(0,0,0,0.3)',
          position: 'relative',
          zIndex: 5
        }}>
          {props.children}
        </div>
      </div>
    );
  }

  // PARCHMENT VINTAGE FIELD JOURNAL PAGE
  return (
    <div 
      ref={ref} 
      className="field-journal-page" 
      style={{
        background: '#f4ecd8',
        color: '#3a2e1f',
        padding: '22px',
        border: '1px solid #e8dcc0',
        boxShadow: 'inset 0 0 30px rgba(184, 160, 120, 0.25)',
        height: '100%',
        boxSizing: 'border-box',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        fontFamily: "'Lora', serif"
      }}
    >
      <PaperNoiseOverlay />
      
      {/* Center Spine Stitch Pattern */}
      <div style={{
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: '8px',
        borderRight: '1px dashed #8b7355',
        opacity: 0.4
      }} />

      <div style={{ position: 'relative', zIndex: 5 }}>
        {props.children}
      </div>

      {/* Page Number (Special Elite Typewriter) */}
      <div style={{
        textAlign: 'right',
        fontSize: '11px',
        fontFamily: "'Special Elite', monospace",
        color: '#a8823a',
        marginTop: '12px',
        borderTop: '1px solid #e8dcc0',
        paddingTop: '6px',
        position: 'relative',
        zIndex: 5
      }}>
        p. {props.pageNum}
      </div>
    </div>
  );
});

Page.displayName = 'Page';

export default function FlipBookItinerary() {
  const { itinerary, knowledge, weather, budget, searchQuery, isFlipbookOpen, setFlipbookOpen, savedTrips, openSavedTrip, deleteSavedTrip } = useStore();
  const [showBookshelf, setShowBookshelf] = useState<boolean>(false);

  const days = itinerary?.days || [];
  const wikiText = knowledge?.cultural_historical_context || "Traveler's personal notes and field discoveries.";
  const destName = knowledge?.destination || searchQuery || "Destination";

  return (
    <>
      {/* BOTTOM-LEFT SAVED BOOKSHELF DRAWER */}
      <div style={{
        position: 'fixed',
        bottom: '24px',
        left: '24px',
        zIndex: 150,
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        alignItems: 'flex-start'
      }}>
        {/* Expanded Drawer Items with Deletion Button */}
        {showBookshelf && savedTrips.length > 0 && (
          <div className="glass" style={{
            background: 'rgba(10, 10, 26, 0.95)',
            padding: '12px',
            borderRadius: '16px',
            border: '1px solid rgba(0, 212, 255, 0.3)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            maxHeight: '260px',
            overflowY: 'auto',
            minWidth: '250px',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.6)'
          }}>
            <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--accent-cyan)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Library size={14} /> MY FIELD JOURNALS
            </div>
            {savedTrips.map((trip) => (
              <div 
                key={trip.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                  padding: '6px 10px'
                }}
              >
                <button
                  onClick={() => {
                    openSavedTrip(trip.payload);
                    setShowBookshelf(false);
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#fff',
                    fontSize: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    flex: 1
                  }}
                >
                  <BookOpen size={14} color="#ff00d4" />
                  <span style={{ fontWeight: 600 }}>{trip.title.toUpperCase()} JOURNAL</span>
                </button>

                {/* Delete Book Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteSavedTrip(trip.id);
                  }}
                  style={{
                    background: 'rgba(239, 68, 68, 0.2)',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    borderRadius: '4px',
                    padding: '4px',
                    color: '#ef4444',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  title="Delete journal"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Main Bookshelf Toggle Button */}
        <button
          onClick={() => {
            if (savedTrips.length > 0) {
              setShowBookshelf(!showBookshelf);
            } else if (itinerary) {
              setFlipbookOpen(true);
            }
          }}
          className="glass animate-glow"
          style={{
            padding: '12px 20px',
            borderRadius: '30px',
            border: '1px solid rgba(255, 0, 212, 0.5)',
            background: 'rgba(10, 10, 26, 0.85)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 600,
            boxShadow: '0 8px 32px rgba(255, 0, 212, 0.3)',
            backdropFilter: 'blur(12px)'
          }}
        >
          <BookOpen size={18} color="#ff00d4" />
          <span>
            {savedTrips.length > 0 
              ? `📚 FIELD JOURNALS (${savedTrips.length})` 
              : itinerary 
              ? `${destName.toUpperCase()} JOURNAL` 
              : 'BOOKSHELF'}
          </span>
        </button>
      </div>

      {/* 3D FIELD JOURNAL SPREAD MODAL */}
      {isFlipbookOpen && itinerary && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(2, 2, 8, 0.94)',
            backdropFilter: 'blur(20px)',
            zIndex: 200,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
        >
          {/* Close Modal Button */}
          <button
            onClick={() => setFlipbookOpen(false)}
            style={{
              position: 'absolute',
              top: '24px',
              right: '30px',
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              cursor: 'pointer',
              zIndex: 210
            }}
          >
            <X size={20} />
          </button>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
            <h3 style={{ color: '#a8823a', fontFamily: "'Playfair Display', serif", fontSize: '24px', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Compass size={24} color="#b5502d" /> Traveler's Field Journal: {destName.toUpperCase()}
            </h3>

            {/* REALISTIC 2-PAGE VINTAGE SPREAD */}
            {/* @ts-ignore */}
            <HTMLFlipBook 
              width={350} 
              height={510} 
              showCover={true}
              usePortrait={false} 
              maxShadowOpacity={0.6}
              flippingTime={700}
              className="travel-field-journal-spread"
              style={{
                boxShadow: '0 30px 70px rgba(0,0,0,0.95)'
              }}
            >
              {/* PAGE 1: HARD COVER (LINEN & GOLD FOIL) */}
              <Page pageNum={1} isCover={true} density="hard">
                {/* Wax Seal Emblem */}
                <div style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, #b5502d 0%, #7c2d12 100%)',
                  border: '2px solid #a8823a',
                  boxShadow: 'inset 0 0 6px rgba(0,0,0,0.6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#f4ecd8'
                }}>
                  <Compass size={18} />
                </div>

                <div style={{
                  fontFamily: "'Special Elite', monospace",
                  fontSize: '11px',
                  color: '#a8823a',
                  letterSpacing: '2px',
                  marginBottom: '14px'
                }}>
                  TRAVELER'S LOG & ITINERARY
                </div>

                <h1 style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: '30px',
                  color: '#a8823a',
                  margin: '0 0 8px 0',
                  letterSpacing: '1px',
                  fontWeight: 800
                }}>
                  {destName.toUpperCase()}
                </h1>

                <div style={{ width: '50px', height: '2px', background: '#a8823a', margin: '0 auto 14px auto' }} />

                <div style={{
                  fontFamily: "'Special Elite', monospace",
                  fontSize: '12px',
                  color: '#f4ecd8',
                  background: 'rgba(181, 80, 45, 0.4)',
                  padding: '6px 12px',
                  borderRadius: '4px',
                  display: 'inline-block'
                }}>
                  {days.length} Days · {destName.toUpperCase()}
                </div>
              </Page>

              {/* PAGE 2: FIELD NOTES & WEATHER (PARCHMENT) */}
              <Page pageNum={2}>
                <div style={{
                  display: 'flex',
                  justify: 'space-between',
                  alignItems: 'center',
                  borderBottom: '2px solid #b5502d',
                  paddingBottom: '6px',
                  marginBottom: '12px'
                }}>
                  <h3 style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: '17px',
                    color: '#1c1a15',
                    margin: 0
                  }}>
                    Field Notes & Overview
                  </h3>
                  {/* Visited Passport Rubber Stamp */}
                  <span style={{
                    fontFamily: "'Special Elite', monospace",
                    fontSize: '10px',
                    color: '#b5502d',
                    border: '2px solid #b5502d',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    transform: 'rotate(-6deg)',
                    display: 'inline-block',
                    fontWeight: 700
                  }}>
                    PASSPORT VERIFIED
                  </span>
                </div>

                {/* Handwritten Casual Weather Note */}
                {weather && (
                  <div style={{
                    fontFamily: "'Caveat', cursive",
                    fontSize: '17px',
                    color: '#b5502d',
                    marginBottom: '12px',
                    background: '#e8dcc0',
                    padding: '8px 12px',
                    borderRadius: '4px',
                    transform: 'rotate(1deg)'
                  }}>
                    <Sun size={16} style={{ display: 'inline', marginRight: '6px' }} />
                    {weather.condition || 'Pleasant weather'} ({weather.temp_high || 27}°C) — Perfect for exploring outdoor sights!
                  </div>
                )}

                <div style={{ fontSize: '12px', color: '#3a2e1f', lineHeight: 1.5, marginBottom: '12px' }}>
                  <h4 style={{ fontFamily: "'Playfair Display', serif", color: '#1c1a15', margin: '0 0 4px 0', fontSize: '13px' }}>
                    Historical Context:
                  </h4>
                  <p style={{ margin: 0, fontStyle: 'italic' }}>
                    {wikiText.slice(0, 300)}...
                  </p>
                </div>

                {/* Handwritten Margins Tip */}
                <div style={{
                  fontFamily: "'Caveat', cursive",
                  fontSize: '16px',
                  color: '#3f6b5e',
                  borderLeft: '3px solid #3f6b5e',
                  paddingLeft: '10px',
                  marginTop: '10px'
                }}>
                  Tip: Don't miss sampling the local dishes in the historic town center!
                </div>
              </Page>

              {/* PAGES 3+: DAY-BY-DAY ITINERARY JOURNALS */}
              {days.map((day: any, idx: number) => (
                <Page key={idx} pageNum={idx + 3}>
                  <div style={{
                    display: 'flex',
                    justify: 'space-between',
                    alignItems: 'center',
                    borderBottom: '2px solid #b5502d',
                    paddingBottom: '6px',
                    marginBottom: '12px'
                  }}>
                    <span style={{
                      fontFamily: "'Special Elite', monospace",
                      background: '#b5502d',
                      color: '#f4ecd8',
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      fontWeight: 700
                    }}>
                      {day.day}
                    </span>
                    <h3 style={{
                      fontFamily: "'Playfair Display', serif",
                      fontSize: '16px',
                      color: '#1c1a15',
                      margin: 0
                    }}>
                      {day.theme}
                    </h3>
                  </div>

                  {/* Journal Schedule Timeline */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {day.activities?.map((activity: any, actIdx: number) => (
                      <div key={actIdx} style={{
                        background: '#e8dcc0',
                        padding: '10px',
                        borderRadius: '4px',
                        borderLeft: '3px solid #3f6b5e'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                          <span style={{ fontFamily: "'Lora', serif", fontWeight: 700, fontSize: '12px', color: '#1c1a15' }}>
                            {activity.name}
                          </span>
                          <span style={{ fontFamily: "'Special Elite', monospace", fontSize: '10px', color: '#b5502d' }}>
                            <Clock size={10} style={{ display: 'inline', marginRight: '2px' }} />
                            {activity.time}
                          </span>
                        </div>
                        <p style={{ margin: '0 0 4px 0', fontSize: '11px', color: '#3a2e1f', lineHeight: 1.3 }}>
                          {activity.description}
                        </p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#3f6b5e' }}>
                          <span><MapPin size={9} style={{ display: 'inline' }} /> {activity.location}</span>
                          <span style={{ fontWeight: 700 }}>{activity.cost}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Handwritten Casual Comment */}
                  <div style={{
                    fontFamily: "'Caveat', cursive",
                    fontSize: '15px',
                    color: '#b5502d',
                    marginTop: '10px',
                    textAlign: 'right'
                  }}>
                    ~ Remember to pack water & camera!
                  </div>
                </Page>
              ))}

              {/* POLAROID POSTCARD & MEMORIES PAGE */}
              <Page pageNum={days.length + 3}>
                <h3 style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: '17px',
                  color: '#1c1a15',
                  borderBottom: '2px solid #b5502d',
                  paddingBottom: '6px',
                  marginBottom: '16px'
                }}>
                  Postcards & Snapshots
                </h3>

                {/* Polaroid Frame with Washi Tape */}
                <div style={{
                  background: '#ffffff',
                  padding: '10px 10px 24px 10px',
                  borderRadius: '2px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                  transform: 'rotate(-2deg)',
                  position: 'relative',
                  marginBottom: '16px'
                }}>
                  {/* Washi Tape */}
                  <div style={{
                    position: 'absolute',
                    top: '-8px',
                    left: '20px',
                    width: '60px',
                    height: '16px',
                    background: 'rgba(181, 80, 45, 0.4)',
                    transform: 'rotate(-5deg)'
                  }} />

                  <img 
                    src={`https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80`}
                    alt="Travel Polaroid"
                    style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '2px' }}
                  />
                  <div style={{
                    fontFamily: "'Caveat', cursive",
                    fontSize: '16px',
                    color: '#3a2e1f',
                    textAlign: 'center',
                    marginTop: '8px'
                  }}>
                    Greetings from {destName.toUpperCase()}! 📸
                  </div>
                </div>
              </Page>

              {/* BUDGET RECEIPT LEDGER PAGE */}
              <Page pageNum={days.length + 4}>
                <h3 style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: '17px',
                  color: '#1c1a15',
                  borderBottom: '2px solid #b5502d',
                  paddingBottom: '6px',
                  marginBottom: '12px'
                }}>
                  Expense Ledger & Receipt
                </h3>

                {budget?.totals ? (
                  <div style={{
                    fontFamily: "'Special Elite', monospace",
                    fontSize: '11px',
                    color: '#1c1a15',
                    background: '#e8dcc0',
                    padding: '14px',
                    borderRadius: '4px',
                    border: '1px dashed #3a2e1f'
                  }}>
                    <div style={{ textAlign: 'center', marginBottom: '8px', borderBottom: '1px dashed #3a2e1f', paddingBottom: '6px' }}>
                      *** TRIP LEDGER SUMMARY ***
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span>HOTEL STAY ...................</span>
                      <span>{budget.currency} {budget.totals.hotel_total}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span>FOOD & DINING ...............</span>
                      <span>{budget.currency} {budget.totals.food_total}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span>TRANSPORTATION ..............</span>
                      <span>{budget.currency} {budget.totals.transport_total}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <span>ACTIVITIES ..................</span>
                      <span>{budget.currency} {budget.totals.activities_estimate}</span>
                    </div>

                    {/* Rust-Red Rubber Stamp */}
                    <div style={{
                      marginTop: '14px',
                      padding: '8px',
                      border: '2px dashed #b5502d',
                      color: '#b5502d',
                      textAlign: 'center',
                      fontWeight: 700,
                      fontSize: '13px',
                      transform: 'rotate(-2deg)'
                    }}>
                      TOTAL PAID: {budget.currency} {budget.totals.grand_total}
                    </div>
                  </div>
                ) : (
                  <p style={{ fontSize: '11px', color: '#64748b' }}>Ledger calculation complete.</p>
                )}
              </Page>

              {/* PAGE BACK COVER (HARD DENSITY) */}
              <Page pageNum={days.length + 5} isCover={true} density="hard">
                <h2 style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: '24px',
                  color: '#a8823a',
                  margin: '0 0 12px 0'
                }}>
                  BON VOYAGE!
                </h2>
                <p style={{
                  fontFamily: "'Special Elite', monospace",
                  fontSize: '12px',
                  color: '#f4ecd8'
                }}>
                  Journal compiled by TravelMate Agentic AI
                </p>
              </Page>
            </HTMLFlipBook>
          </div>
        </div>
      )}
    </>
  );
}
