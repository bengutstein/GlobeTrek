"use client";

import dynamic from "next/dynamic";
import { Globe2 } from "lucide-react";

const GamePage = dynamic(() => import("@/components/GamePage"), {
  ssr: false,
  loading: () => <main className="app-shell"><div className="map-loading"><Globe2 size={28} /><span>Unfolding the atlas…</span></div></main>,
});

export default function GameLoader() {
  return <GamePage />;
}