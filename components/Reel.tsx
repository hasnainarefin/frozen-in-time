import { EXHIBITIONS } from '@/lib/config';
export default function Reel() {
  const list = [...EXHIBITIONS, ...EXHIBITIONS]; // doubled for a seamless loop
  return (
    <section className="border-b border-line py-16">
      <h2 className="mx-auto max-w-6xl px-6 font-display text-5xl tracking-wide">From past exhibitions</h2>
      <div className="reel-wrap mt-8 overflow-hidden bg-black py-3">
        <div className="spr h-2" aria-hidden />
        <div className="reel flex w-max py-3">
          {list.map((e, n) => (
            <figure key={n} aria-hidden={n >= EXHIBITIONS.length} className="mr-3">
              <div role="img" aria-label={`${e.caption}, ${e.year}`} className="aspect-[3/2] h-44 bg-panel bg-cover bg-center md:h-64" style={{ backgroundImage: `url(${e.src})` }} />
              <figcaption className="mt-1.5 text-[11px] text-mist">{e.caption}, {e.year}</figcaption>
            </figure>
          ))}
        </div>
        <div className="spr h-2" aria-hidden />
      </div>
    </section>
  );
}
