"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { BuildingId } from "@/content/projects";
import { BASE_PATH } from "@/content/site";
import { useFirstInteraction } from "@/lib/useFirstInteraction";
import { useReducedMotion } from "@/lib/useReducedMotion";
import s from "./ShowcaseCase.module.css";

const BuildingShowcase = dynamic(() => import("./three/BuildingShowcase"), { ssr: false });
const LiquidMetal = dynamic(() => import("./three/LiquidMetal"), { ssr: false });

// The case study's 3D, as client islands: the text around them is server-rendered and ships no
// JavaScript (ADR 0002). Each waits for the visitor's first move behind a still of itself.

/** The project's building from the island, enlarged and turning. */
export function ShowcaseModel({ id, ground }: { id: BuildingId; ground: string }) {
  const awake = useFirstInteraction();
  const reduced = useReducedMotion();
  const [live, setLive] = useState(false);
  return (
    <div className={s.model} aria-hidden="true">
      {/* Photographed at the phone's box shape; it fills the box's height, as the live camera does. */}
      <div className={live ? `${s.still} ${s.gone}` : s.still}>
        {/* A plain <img> (static export): it doesn't get the base path added automatically. */}
        <img className={s.stillContain} src={`${BASE_PATH}/case/${id}-building.webp`} alt="" />
      </div>
      {awake && <BuildingShowcase id={id} reduced={reduced} ground={ground} onReady={() => setLive(true)} />}
    </div>
  );
}

/** The patent's liquid-metal shader, a Rune-inspired effect. */
export function PatentShader() {
  const awake = useFirstInteraction();
  const reduced = useReducedMotion();
  const [live, setLive] = useState(false);
  return (
    <div className={s.shader} aria-hidden="true">
      <picture className={live ? `${s.still} ${s.gone}` : s.still}>
        <source media="(max-aspect-ratio: 1/1)" srcSet={`${BASE_PATH}/case/patent-shader-phone.webp`} />
        <img className={s.stillCover} src={`${BASE_PATH}/case/patent-shader-desktop.webp`} alt="" />
      </picture>
      {awake && <LiquidMetal reduced={reduced} onReady={() => setLive(true)} />}
    </div>
  );
}
