"use client";

import { useState } from "react";
import Link from "next/link";
import { navigation, person } from "@/data/site";

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="top">
      <Link className="brand" href="/#home" onClick={() => setOpen(false)}>
        <svg className="mark" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 2.4v19.2M3.6 7.2l16.8 9.6M20.4 7.2 3.6 16.8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
        saad
      </Link>
      <nav className="index" aria-label="Page">
        {navigation.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>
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
