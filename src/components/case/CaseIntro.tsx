"use client";

import { useState } from "react";
import { ParticleIntro } from "@/components/intro/ParticleIntro";
import { useReducedMotion } from "@/lib/useReducedMotion";

/** The particle intro over a case study, until it ends or the visitor skips it. A client island (ADR 0002). */
export function CaseIntro({ word, bg, color }: { word: string; bg: string; color: string }) {
  const reduced = useReducedMotion();
  const [done, setDone] = useState(false);
  if (reduced || done) return null;
  return <ParticleIntro word={word} bg={bg} color={color} onDone={() => setDone(true)} />;
}
