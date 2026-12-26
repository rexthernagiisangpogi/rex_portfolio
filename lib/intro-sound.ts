/**
 * The sounds of the opening (components/experience/Gate.tsx). Where they come from is written
 * in public/sounds/README.md.
 *
 * Sound is on from the start. Many browsers keep a page silent until the visitor clicks, taps
 * or presses a key, and no page can switch that off; the opening then starts without it, and
 * the sound joins in at that moment, in step with the animation.
 */
const names = ["step", "bite", "snap", "roar", "shatter"] as const;
type SoundName = (typeof names)[number];

export function createIntroSound() {
  let context: AudioContext | null = null;
  let master: GainNode | null = null;
  let missed: { name: SoundName; volume: number; rate: number; at: number } | null = null;
  const buffers = new Map<SoundName, AudioBuffer>();

  try {
    context = new AudioContext();
    master = context.createGain();
    master.connect(context.destination);
  } catch {
    // No audio here: every call below does nothing, and the opening plays silently.
  }

  const loading = Promise.all(
    names.map(async (name) => {
      if (!context) return;
      try {
        const data = await fetch(`/sounds/${name}.mp3`).then((r) => r.arrayBuffer());
        buffers.set(name, await context.decodeAudioData(data));
      } catch {
        // A missing sound is skipped.
      }
    }),
  );

  /** Plays a sound from where it would be by now, if it should still be sounding. */
  const begin = ({ name, volume, rate, at }: NonNullable<typeof missed>) => {
    const buffer = buffers.get(name);
    if (!context || !master || !buffer) return;
    const offset = ((performance.now() - at) / 1000) * rate;
    if (offset >= buffer.duration) return;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    const gain = context.createGain();
    gain.gain.value = volume;
    source.connect(gain).connect(master);
    source.start(0, offset < 0.05 ? 0 : offset);
  };

  return {
    /** Waits for the files, but never for more than 1.5 seconds. */
    async load() {
      void context?.resume().catch(() => {});
      await Promise.race([loading, new Promise((done) => setTimeout(done, 1500))]);
    },
    /** True while the browser is holding the sound back. */
    isHeld: () => context !== null && context.state !== "running",
    /** Call from a click, tap or key press: lets the sound through, mid-roar if need be. */
    async release() {
      if (!context || context.state === "running") return;
      await context.resume().catch(() => {});
      if (missed) begin(missed);
      missed = null;
    },
    play(name: SoundName, { volume = 1, rate = 1 } = {}) {
      const sound = { name, volume, rate, at: performance.now() };
      if (context?.state === "running") begin(sound);
      else missed = sound;
    },
    setMuted(next: boolean) {
      if (context && master) master.gain.setTargetAtTime(next ? 0 : 1, context.currentTime, 0.03);
    },
    /** Lets the last sound ring out (or cuts it short), then frees the audio device. */
    close(after = 0) {
      const ending = context;
      if (!ending || !master) return;
      if (!after) master.gain.setTargetAtTime(0, ending.currentTime, 0.06);
      context = null;
      setTimeout(() => void ending.close().catch(() => {}), after || 400);
    },
  };
}

export type IntroSound = ReturnType<typeof createIntroSound>;
