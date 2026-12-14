import { COMPETITION as C } from '@/lib/config';
const items: [string, string[]][] = [
  ['Eligibility', ['Open to students. Enter with your department, batch and roll number.', 'Members of the organising team may not enter.']],
  ['Photograph requirements', [`Up to ${C.maxPhotosPerParticipant} photographs per participant.`, 'Photographs must be taken by you.', 'Subtle editing is fine: exposure, colour, contrast, cropping and sharpening.']],
  ['File format and size', ['JPG, JPEG or PNG only.', `Each file must be ${C.maxFileSizeMB} MB or smaller.`, 'Submit the full image with no borders, frames or watermarks.']],
  ['Submission rules', ['Each photograph is submitted separately through the form.', 'Every entry needs a title and a category.', 'Your details must be accurate. Use an email address you check.']],
  ['Copyright and ownership', ['You keep the copyright to your photographs.', `By entering, you let ${C.short} display your entries in connection with the competition, with credit to you.`]],
  ['Disqualification', ['Photographs taken by someone else, or copied from any source.', 'AI-generated images, or heavy manipulation that adds or removes major elements.', 'Entries with false details, or that break these rules.']],
];
export default function Guidelines() {
  return (
    <section id="guidelines" className="border-b border-line">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <h2 className="font-display text-4xl font-normal tracking-wide tracking-tight md:text-6xl">Guidelines</h2>
        <div className="mt-14">
          {items.map(([t, list]) => (
            <div key={t} className="grid gap-4 border-t border-line py-8 md:grid-cols-12">
              <h3 className="font-display text-2xl font-normal tracking-wide md:col-span-4">{t}</h3>
              <ul className="space-y-2 leading-relaxed text-mist md:col-span-8">{list.map((x) => (<li key={x}>{x}</li>))}</ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
