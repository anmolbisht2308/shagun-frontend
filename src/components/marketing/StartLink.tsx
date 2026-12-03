"use client";

import Link from "next/link";
import { useAuth } from "@/components/Auth";

/** "Start free" for visitors, "Open my weddings" for a family that is already signed in. */
export function StartLink({ className = "btn-kumkum", label = "Start free" }: { className?: string; label?: string }) {
  const { user } = useAuth();
  return (
    <Link href={user ? "/app" : "/signup"} className={className}>
      {user ? "Open my weddings" : label}
    </Link>
  );
}
