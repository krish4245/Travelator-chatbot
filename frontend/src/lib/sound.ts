// ASMR Mechanical Keyboard Click Sound Engine (Thocky Tactile Switch)

let audioCtx: AudioContext | null = null;
let clickBuffer: AudioBuffer | null = null;

// Pre-synthesize high-quality ASMR Thocky Mechanical Switch Buffer
function createASMRThockBuffer(ctx: AudioContext): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const duration = 0.045; // 45ms crisp tactile switch click
  const buffer = ctx.createBuffer(1, sampleRate * duration, sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < buffer.length; i++) {
    const t = i / sampleRate;
    
    // 1. ASMR High Tactile Snap (2.8 kHz noise click)
    const snapNoise = (Math.random() * 2 - 1) * Math.exp(-t * 180);

    // 2. Low-Mid Mechanical Thock Body (220 Hz warm bump)
    const thockTone = Math.sin(2 * Math.PI * 220 * t) * Math.exp(-t * 90);

    // 3. Housing Resonance (650 Hz subtle thump)
    const housingTone = Math.sin(2 * Math.PI * 650 * t) * Math.exp(-t * 140);

    data[i] = (snapNoise * 0.4) + (thockTone * 0.45) + (housingTone * 0.25);
  }

  return buffer;
}

export function playKeyClickSound() {
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }

    if (!audioCtx) return;

    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    if (!clickBuffer) {
      clickBuffer = createASMRThockBuffer(audioCtx);
    }

    const source = audioCtx.createBufferSource();
    const gainNode = audioCtx.createGain();

    // Subtle pitch variation (+/- 5%) for natural ASMR typing sound
    source.playbackRate.value = 0.95 + Math.random() * 0.1;
    source.buffer = clickBuffer;

    gainNode.gain.setValueAtTime(0.35, audioCtx.currentTime);

    source.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    source.start(0);
  } catch (e) {
    // Ignore audio policy errors
  }
}
