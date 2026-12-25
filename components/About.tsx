export default function About() {
  return (
    <section id="about" className="border-b border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-24 md:grid-cols-12">
        <h2 className="font-display text-4xl font-normal leading-tight tracking-wide uppercase md:col-span-7 md:text-7xl">
          A photograph transforms a fraction of a second and makes it last forever. It captures a moment, a feeling, a story, and preserves it for generations to come.
        </h2>
        <div className="space-y-5 text-lg leading-relaxed text-mist md:col-span-5">
          <p>Frozen in Time is the annual photography competition of the KUET Photographic Society. We are looking for creativity, storytelling and visual expression: a frame that makes a stranger feel what you felt standing there.</p>
          <p>Enter up to ten photographs. Each one should be your own work, and each should say something.</p>
        </div>
      </div>
    </section>
  );
}
