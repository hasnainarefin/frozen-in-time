'use client';
import { useState } from 'react';
const links = [['Home', '#home'], ['About', '#about'], ['Guidelines', '#guidelines'], ['Submit', '#submit']];
export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/70 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-1">
        <a href="#home" aria-label="KUET Photographic Society home" className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo/kuetps-logo.png" alt="KUET Photographic Society logo" className="h-20 w-auto md:h-24" />
          <span className="font-display text-xl leading-tight tracking-wide md:text-3xl">KUET Photographic Society</span>
        </a>
        <ul className="hidden items-center gap-8 text-sm font-medium md:flex">
          {links.slice(0, 3).map(([l, h]) => (<li key={h}><a href={h} className="text-mist transition hover:text-bone">{l}</a></li>))}
          <li><a href="#submit" className="bg-ice px-5 py-2.5 text-ink transition hover:bg-bone">Submit</a></li>
        </ul>
        <button className="p-2 md:hidden" aria-expanded={open} aria-label="Toggle menu" onClick={() => setOpen(!open)}>
          <span className="block h-0.5 w-6 bg-bone" /><span className="mt-1.5 block h-0.5 w-6 bg-bone" /><span className="mt-1.5 block h-0.5 w-6 bg-bone" />
        </button>
      </nav>
      {open && (
        <ul className="border-t border-line px-6 py-3 md:hidden">
          {links.map(([l, h]) => (<li key={h}><a href={h} onClick={() => setOpen(false)} className="block py-3 font-medium">{l}</a></li>))}
        </ul>
      )}
    </header>
  );
}