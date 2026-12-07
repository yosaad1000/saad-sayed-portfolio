"use client";

import { person } from "@/data/site";
import { Magnetic } from "@/components/Magnetic";

export function Contact() {
  return (
    <section className="contact" id="contact" data-surface="night">
      <div>
        <p className="kicker">Contact</p>
        <h2>Say hello.</h2>
        <Magnetic className="mail" href={`mailto:${person.email}`} data-cursor="mail">
          {person.email}
        </Magnetic>
        <div className="contact-links">
          <a href={person.github}>GitHub</a>
          <a href={person.linkedin}>LinkedIn</a>
          <a href={person.leetcode}>LeetCode</a>
        </div>
        <p className="where">
          {person.location}. {person.company}, {person.workLocation}.
        </p>
      </div>
      <footer className="colophon">
        <span>© {new Date().getFullYear()} {person.name}</span>
        <span>{person.role}</span>
      </footer>
    </section>
  );
}
