"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setPlaced } from "@/lib/api";

export function PlacedToggle({ betId, placed }: { betId: number; placed: boolean }) {
  const [on, setOn] = useState(placed);
  const [pending, start] = useTransition();
  const router = useRouter();

  const toggle = () => {
    const next = !on;
    setOn(next); // optimistic
    start(async () => {
      try {
        await setPlaced(betId, next);
        router.refresh();
      } catch {
        setOn(!next); // revert on failure
      }
    });
  };

  return (
    <button
      onClick={toggle}
      disabled={pending}
      className={`rounded px-2 py-0.5 text-xs transition ${
        on
          ? "bg-green-600 text-white"
          : "border bg-white text-neutral-500 dark:bg-neutral-900"
      } ${pending ? "opacity-50" : ""}`}
    >
      {on ? "✓ Placed" : "Track"}
    </button>
  );
}
