"use client";

import Link from "next/link";
import { useDesk } from "./useDesk";

export function Header({ home = true }: { home?: boolean }) {
  const { setOpen } = useDesk();
  const to = (id: string) => (home ? `#${id}` : `/#${id}`);
  return (
    <header className="top">
      <Link href="/" className="mark" aria-label="Vouchfolio home"><b>Vouch</b>folio</Link>
      <nav aria-label="Main">
        <a href={to("experience")}>Experience</a><a href={to("work")}>Projects</a><Link href="/resume">Résumé</Link><Link href="/about">How it works</Link><a href={to("contact")}>Contact</a>
      </nav>
      <button className="button" onClick={() => setOpen(true)}>Ask <kbd>⌘K</kbd></button>
    </header>
  );
}
