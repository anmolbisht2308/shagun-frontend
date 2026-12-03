"use client";

import { useEffect } from "react";
import { InviteMissing } from "@/components/invite/InviteStates";

export default function InviteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return <InviteMissing kind="down" onRetry={retry} />;
}
