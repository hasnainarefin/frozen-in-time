import { COMPETITION as C } from '@/lib/config';
export default function Footer() {
  return (
    <footer className="bg-black text-bone">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-12 text-sm text-mist md:flex-row md:justify-between">
        <div><p className="font-display text-2xl font-normal tracking-wide text-bone">{C.organizer}</p><p className="mt-1">{C.name}</p></div>
        <div className="space-y-1">
          <p>Phone: <a className="hover:text-bone" href={`tel:${C.contact.phone.replace(/[^+\d]/g, '')}`}>{C.contact.phone}</a></p>
          <p>Email: <a className="hover:text-bone" href={`mailto:${C.contact.email}`}>{C.contact.email}</a></p>
        </div>
      </div>
    </footer>
  );
}
