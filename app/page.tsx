import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Reel from '@/components/Reel';
import Guidelines from '@/components/Guidelines';
import SubmissionForm from '@/components/SubmissionForm';
import SubmissionClosed from '@/components/SubmissionClosed';
import Footer from '@/components/Footer';
import { getStatus, getWindow, formatDhaka } from '@/lib/submission-window';

export const dynamic = 'force-dynamic'; // status is evaluated on every request

export default function Home() {
  const status = getStatus();
  const { opens, closes } = getWindow();
  return (
    <>
      <Navbar />
      <main>
        <Hero status={status} opens={formatDhaka(opens)} closes={formatDhaka(closes)} />
        <Reel />
        <About />
        <Guidelines />
        <section id="submit" className="border-t border-line bg-ink text-bone">
          <div className="mx-auto max-w-3xl px-6 py-24">
          {status === 'open' ? <SubmissionForm /> : <SubmissionClosed status={status} opens={formatDhaka(opens)} closes={formatDhaka(closes)} />}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
