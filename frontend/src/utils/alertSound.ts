let context: AudioContext | null = null;

/**
 * Two short rising tones for a new booking. Browsers only allow sound after the
 * user has clicked or typed on the page, so this stays silent until then.
 */
export async function playAlertSound(): Promise<void> {
  try {
    if (!navigator.userActivation?.hasBeenActive) return;
    context ??= new AudioContext();
    await context.resume();

    [880, 1175].forEach((frequency, i) => {
      const start = context!.currentTime + i * 0.25;
      const oscillator = context!.createOscillator();
      const gain = context!.createGain();
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.3, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.4);
      oscillator.connect(gain).connect(context!.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.4);
    });
  } catch (err) {
    console.warn('Could not play the new booking sound:', err);
  }
}
