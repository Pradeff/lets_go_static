"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const check = () => setShow(window.scrollY > 600);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);
  const top = () => {
    window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    document.getElementById("main")?.focus({ preventScroll: true });
  };
  return (
    <button type="button" onClick={top} aria-label="Back to top" tabIndex={show ? 0 : -1} aria-hidden={!show}
      className={`fixed right-4 bottom-20 z-30 grid size-11 place-items-center rounded-full bg-lake-950 text-white shadow-lg transition hover:bg-lake-800 ${show ? "" : "pointer-events-none translate-y-2 opacity-0"}`}>
      <ArrowUp aria-hidden className="size-5" />
    </button>
  );
}
