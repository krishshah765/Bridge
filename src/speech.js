import * as Speech from 'expo-speech';
export function speak(text, rate = 0.9) {
  try { Speech.stop(); Speech.speak(text, { language: 'es-ES', rate }); } catch (e) { /* speech unavailable: ignore */ }
}
