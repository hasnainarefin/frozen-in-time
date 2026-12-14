'use client';
import { useEffect, useState } from 'react';
import type { WindowStatus } from '@/lib/submission-window';
import { EXHIBITIONS } from '@/lib/config';
const label: Record<WindowStatus, string> = { open: 'Submissions are open', upcoming: 'Submissions open soon', closed: 'Submissions are closed', unconfigured: 'Dates to be announced' };
const d = (s: number) => ({ animationDelay: `${s}s` });
export default function Hero({ status, opens, closes }: { status: WindowStatus; opens: string; closes: string }) {
  const shots = EXHIBITIONS.slice(0, 5);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % shots.length), 6000);
    return () => clearInterval(t);
  }, [shots.length]);
  return (
    <section id="home" className="relative h-[100svh] min-h-[620px] overflow-hidden bg-black">
      {shots.map((s, n) => (
        <div key={s.src} aria-hidden className={`absolute inset-0 bg-cover bg-center transition-opacity duration-[1800ms] ${n === i ? 'kenburns opacity-100' : 'opacity-0'}`} style={{ backgroundImage: `url(${s.src})` }} />
      ))}
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,.2),rgba(0,0,0,.88))]" />
      <div aria-hidden className="grain absolute -inset-[10%]" />
      <div aria-hidden className="absolute inset-x-0 top-0 h-[6svh] bg-black" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[8svh] bg-black" />
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <p className="fadein text-sm tracking-[0.35em] text-mist" style={d(0.3)}>KUET Photographic Society presents</p>
        <h1 className="titlein mt-5 font-display text-[clamp(3.6rem,15vw,13rem)] uppercase leading-[0.95]" style={d(0.9)}>Frozen in Time 4.0</h1>
        <p className="fadein mt-6 max-w-md text-lg leading-relaxed text-bone/80" style={d(2.8)}>Stop a moment, keep it, and show us what it meant.</p>
        <div className="fadein mt-10 flex flex-col items-center gap-3" style={d(3.3)}>
          <a href="#submit" className="bg-ice px-9 py-4 font-semibold text-ink transition hover:bg-bone">Submit your photograph</a>
          <p className="text-sm text-mist"><span className="text-bone">{label[status]}.</span> {status === 'upcoming' ? `Opens ${opens}` : `Deadline: ${closes}`}</p>
        </div>
      </div>
      <p className="absolute bottom-[9.5svh] left-6 text-xs text-mist" aria-live="off">
        {String(i + 1).padStart(2, '0')} / {String(shots.length).padStart(2, '0')}&nbsp;&nbsp;{shots[i].caption}, {shots[i].year}
      </p>
    </section>
  );
}
