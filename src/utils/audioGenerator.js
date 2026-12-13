const cachedUrls = new Map();

/**
 * Generates a gentle, warm ambient chord WAV Blob URL in-memory so built-in
 * catalog tracks play smoothly in HTML5 <audio> with real duration, seek, and volume.
 */
export function getAmbientAudioUrl(seedKey, rootFreq = 220, durationSec = 24) {
  if (cachedUrls.has(seedKey)) {
    return cachedUrls.get(seedKey);
  }

  const sampleRate = 16000;
  const numSamples = sampleRate * durationSec;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeString = (offset, str) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  // Lush warm major-9th / minor-7th pad harmonics
  const freqs = [rootFreq, rootFreq * 1.25, rootFreq * 1.5, rootFreq * 1.875];

  for (let i = 0; i < numSamples; i += 1) {
    const t = i / sampleRate;
    const fadeIn = Math.min(1, t / 1.5);
    const fadeOut = Math.min(1, (durationSec - t) / 1.5);
    const lfo = 0.72 + 0.28 * Math.sin(2 * Math.PI * 0.25 * t);

    let sample = 0;
    for (let f = 0; f < freqs.length; f += 1) {
      const detune = 1 + 0.002 * Math.sin(2 * Math.PI * (0.1 + f * 0.05) * t);
      sample += Math.sin(2 * Math.PI * freqs[f] * detune * t) / freqs.length;
    }

    const pcm = Math.max(-1, Math.min(1, sample * 0.24 * fadeIn * fadeOut * lfo));
    view.setInt16(44 + i * 2, pcm * 0x7fff, true);
  }

  const blob = new Blob([buffer], { type: 'audio/wav' });
  const url = URL.createObjectURL(blob);
  cachedUrls.set(seedKey, url);
  return url;
}
