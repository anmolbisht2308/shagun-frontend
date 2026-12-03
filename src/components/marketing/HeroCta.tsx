"use client";

import Link from "next/link";
import { useAuth } from "@/components/Auth";

/** The hero's two actions. A signed-in family is sent to their weddings instead of the sign-up form. */
export function HeroCta({ center = false }: { center?: boolean }) {
  const { user } = useAuth();
  return (
    <div className={`flex flex-col gap-2.5 xs:flex-row xs:flex-wrap ${center ? "w-full xs:w-auto xs:justify-center" : ""}`}>
      {user ? (
        <Link href="/app" className="btn-kumkum min-h-12 px-6 text-base">
          Open my weddings
        </Link>
      ) : (
        <Link href="/signup" className="btn-kumkum min-h-12 px-6 text-base">
          Make your invitation — free
        </Link>
      )}
      <Link href="/i/aditi-weds-rohan" className="btn-ghost min-h-12 px-5 text-base">
        See a sample invitation
      </Link>
    </div>
  );
}
