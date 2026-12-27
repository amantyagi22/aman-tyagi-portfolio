/* The site's three sounds, all CC0, taken from ncdai/chanhdai.com:
   click-soft and metal-click by Kenney, pen-scratch by ncdai.
   Nothing plays until the visitor has pressed something, because browsers
   keep sound off until then, and nothing plays under reduced motion. */

export type Sound = "click-soft" | "metal-click" | "pen-scratch";

let audio: AudioContext | undefined;
const loaded = new Map<Sound, Promise<AudioBuffer>>();

// in the capture phase, so the press that unlocks sound can also be heard
if (typeof window !== "undefined") {
  const unlock = () => {
    audio ??= new AudioContext();
    void audio.resume();
  };
  addEventListener("pointerdown", unlock, { capture: true, passive: true });
  addEventListener("keydown", unlock, { capture: true, passive: true });
}

export function play(name: Sound, volume: number, rate = 1) {
  if (!audio || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = audio;
  if (!loaded.has(name)) {
    loaded.set(
      name,
      fetch(`/sounds/${name}.mp3`)
        .then((r) => r.arrayBuffer())
        .then((bytes) => ctx.decodeAudioData(bytes)),
    );
  }
  const asked = ctx.currentTime;
  loaded.get(name)!.then(
    (buffer) => {
      // a sound that took too long to load would land after the thing it belongs to
      if (ctx.state !== "running" || ctx.currentTime - asked > 0.3) return;
      const [source, gain] = [ctx.createBufferSource(), ctx.createGain()];
      source.buffer = buffer;
      source.playbackRate.value = rate;
      gain.gain.value = volume;
      source.connect(gain).connect(ctx.destination);
      source.start();
    },
    () => loaded.delete(name),
  );
}
