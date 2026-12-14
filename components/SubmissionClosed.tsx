import type { WindowStatus } from '@/lib/submission-window';
export default function SubmissionClosed({ status, opens, closes }: { status: WindowStatus; opens: string; closes: string }) {
  const m = {
    closed: ['Submissions closed', `The submission deadline passed on ${closes}. We are no longer accepting photographs. Thank you to everyone who entered.`],
    upcoming: ['Submissions open soon', `You can submit from ${opens}. Come back then.`],
    unconfigured: ['Submissions not open yet', 'The submission dates have not been announced. Check back soon.'],
  } as Record<string, string[]>;
  const [title, body] = m[status] ?? m.closed;
  return (
    <div className="border border-line p-10 text-center" role="status">
      <h2 className="font-display text-4xl font-normal tracking-wide">{title}</h2>
      <p className="mx-auto mt-4 max-w-md leading-relaxed text-mist">{body}</p>
    </div>
  );
}
