// Comprehensive Sound & Web Audio Notification System
// Supports custom MP3 files from /public/sounds/ with crisp Web Audio Synthesizer fallback!

export const playSound = (type = 'notification') => {
  // 1. Try playing custom MP3 file if provided in /public/sounds/
  const mp3Map = {
    message: '/sounds/message.mp3',
    otp: '/sounds/otp.mp3',
    booking: '/sounds/booking.mp3',
    accepted: '/sounds/accepted.mp3',
    completed: '/sounds/completed.mp3',
    notification: '/sounds/notification.mp3'
  };

  const mp3Path = mp3Map[type] || mp3Map.notification;
  
  if (mp3Path) {
    const audio = new Audio(mp3Path);
    audio.play().then(() => {
      return; // Played MP3 successfully!
    }).catch(() => {
      // Fallback to Web Audio Synthesizer if MP3 file is not in public/sounds/ or autoplay blocked
      playWebAudioSynth(type);
    });
  } else {
    playWebAudioSynth(type);
  }
};

const playWebAudioSynth = (type) => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    if (type === 'message') {
      // Gentle two-tone chat chime (G5 -> C6)
      playTone(ctx, 783.99, 0, 0.12, 'sine', 0.2);
      playTone(ctx, 1046.50, 0.1, 0.2, 'sine', 0.25);
    } else if (type === 'otp') {
      // High-priority triple alert beep (A5 -> C6 -> E6)
      playTone(ctx, 880.00, 0, 0.08, 'triangle', 0.25);
      playTone(ctx, 1046.50, 0.1, 0.08, 'triangle', 0.25);
      playTone(ctx, 1318.51, 0.2, 0.15, 'triangle', 0.3);
    } else if (type === 'booking') {
      // Uplifting booking confirmation chord (C5 -> E5 -> G5 -> C6)
      playTone(ctx, 523.25, 0, 0.12, 'sine', 0.2);
      playTone(ctx, 659.25, 0.08, 0.12, 'sine', 0.25);
      playTone(ctx, 783.99, 0.16, 0.12, 'sine', 0.25);
      playTone(ctx, 1046.50, 0.24, 0.3, 'sine', 0.3);
    } else if (type === 'accepted') {
      // Success ascending chime (E5 -> G5 -> B5 -> E6)
      playTone(ctx, 659.25, 0, 0.1, 'sine', 0.2);
      playTone(ctx, 783.99, 0.08, 0.1, 'sine', 0.25);
      playTone(ctx, 987.77, 0.16, 0.1, 'sine', 0.25);
      playTone(ctx, 1318.51, 0.24, 0.3, 'sine', 0.3);
    } else if (type === 'completed') {
      // Celebration fanfare (C5 -> E5 -> G5 -> C6 -> E6)
      playTone(ctx, 523.25, 0, 0.1, 'sine', 0.25);
      playTone(ctx, 659.25, 0.1, 0.1, 'sine', 0.25);
      playTone(ctx, 783.99, 0.2, 0.1, 'sine', 0.25);
      playTone(ctx, 1046.50, 0.3, 0.15, 'sine', 0.3);
      playTone(ctx, 1318.51, 0.45, 0.4, 'sine', 0.35);
    } else {
      // Standard notification sound
      playTone(ctx, 587.33, 0, 0.12, 'sine', 0.2);
      playTone(ctx, 880.00, 0.1, 0.25, 'sine', 0.25);
    }
  } catch (e) {
    console.warn("Web Audio API error:", e);
  }
};

const playTone = (ctx, freq, startTime, duration, type = 'sine', maxGain = 0.2) => {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startTime);
  
  gain.gain.setValueAtTime(0.001, ctx.currentTime + startTime);
  gain.gain.exponentialRampToValueAtTime(maxGain, ctx.currentTime + startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  
  osc.start(ctx.currentTime + startTime);
  osc.stop(ctx.currentTime + startTime + duration + 0.05);
};
