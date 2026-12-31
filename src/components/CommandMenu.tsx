"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { navigation, person, projects } from "@/data/site";

type Item = { id: string; label: string; hint: string; href: string; external?: boolean };

const ITEMS: Item[] = [
  ...navigation.map((item) => ({
    id: item.href,
    label: item.label,
    hint: "Section",
    href: item.href,
  })),
  ...projects.map((project) => ({
    id: project.slug,
    label: project.name,
    hint: "Project",
    href: `/work/${project.slug}/`,
  })),
  { id: "email", label: "Email Saad", hint: "Contact", href: `mailto:${person.email}`, external: true },
  { id: "github", label: "GitHub", hint: "Profile", href: person.github, external: true },
];

export function CommandMenu() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const labelId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return ITEMS;
    return ITEMS.filter((item) => item.label.toLowerCase().includes(needle));
  }, [query]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-command", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-command", onOpen);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      setQuery("");
      setActive(0);
      inputRef.current?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function go(item: Item) {
    setOpen(false);
    if (item.external) {
      window.location.href = item.href;
      return;
    }
    router.push(item.href);
  }

  return (
    <dialog
      ref={dialogRef}
      className="command"
      aria-labelledby={labelId}
      onClose={() => setOpen(false)}
      onClick={(event) => {
        if (event.target === dialogRef.current) setOpen(false);
      }}
    >
      <div className="command-panel">
        <p id={labelId} className="eyebrow">
          Jump to
        </p>
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActive((value) => Math.min(value + 1, Math.max(results.length - 1, 0)));
            }
            if (event.key === "ArrowUp") {
              event.preventDefault();
              setActive((value) => Math.max(value - 1, 0));
            }
            if (event.key === "Enter" && results[active]) {
              event.preventDefault();
              go(results[active]);
            }
          }}
          placeholder="Search sections and projects"
          aria-autocomplete="list"
          aria-controls="command-results"
        />
        <ul id="command-results" role="listbox">
          {results.map((item, index) => (
            <li key={item.id} role="option" aria-selected={index === active}>
              <button type="button" onClick={() => go(item)} onMouseEnter={() => setActive(index)}>
                <span>{item.label}</span>
                <span>{item.hint}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="command-help">Ctrl or ⌘ K to open · Esc to close</p>
      </div>
    </dialog>
  );
}
