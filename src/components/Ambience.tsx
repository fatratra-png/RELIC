"use client";
import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

/** Room tone for the vault: filtered brown noise and a low hum. Off until the visitor asks. */
export function Ambience() {
  const [on, setOn] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  const gain = useRef<GainNode | null>(null);

  useEffect(() => () => void ctx.current?.close(), []);

  const toggle = async () => {
    if (!ctx.current) {
      const ac = new AudioContext();
      const buffer = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < data.length; i++) {
        last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
        data[i] = last * 3.5;
      }
      const noise = ac.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      const lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 380;
      const hum = ac.createOscillator();
      hum.frequency.value = 55;
      const humGain = ac.createGain();
      humGain.gain.value = 0.04;
      const out = ac.createGain();
      out.gain.value = 0;
      noise.connect(lp).connect(out);
      hum.connect(humGain).connect(out);
      out.connect(ac.destination);
      noise.start();
      hum.start();
      ctx.current = ac;
      gain.current = out;
    }
    const ac = ctx.current;
    await ac.resume();
    const next = !on;
    gain.current!.gain.setTargetAtTime(next ? 0.5 : 0, ac.currentTime, 0.8);
    setOn(next);
  };

  return (
    <button
      onClick={toggle}
      aria-pressed={on}
      className="fixed bottom-6 right-5 z-20 flex items-center gap-2 border border-sodium/40 bg-void/70 px-3 py-2 font-display text-sm text-sodium sm:right-10"
    >
      {on ? <Volume2 size={16} aria-hidden /> : <VolumeX size={16} aria-hidden />}
      {on ? "Room sound on" : "Room sound off"}
    </button>
  );
}
