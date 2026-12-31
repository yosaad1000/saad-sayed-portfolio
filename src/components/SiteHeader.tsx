"use client";

import { useState } from "react";
import Link from "next/link";
import { navigation, person } from "@/data/site";
import { Monogram } from "@/components/Monogram";

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="top">
      <Link className="brand" href="/#home" onClick={() => setOpen(false)}>
        <Monogram />
        saad
      </Link>
      <nav className="index" aria-label="Page">
        {navigation.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="nav-end">
        <button
          className="cmd-hint"
          type="button"
          onClick={() => window.dispatchEvent(new Event("open-command"))}
        >
          Search
          <kbd>⌘K</kbd>
        </button>
        <a className="nav-cta" href={`mailto:${person.email}`}>
          Email Me
          <span className="dot" aria-hidden="true" />
        </a>
        <button
          className="menu-btn"
          type="button"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          Menu
          <span className="menu-icon" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </div>
      {open ? (
        <nav className="mobile-nav" id="mobile-nav" aria-label="Mobile">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
          <a
            className="nav-cta"
            href={`mailto:${person.email}`}
            onClick={() => setOpen(false)}
          >
            Email Me
            <span className="dot" aria-hidden="true" />
          </a>
        </nav>
      ) : null}
    </header>
  );
}
