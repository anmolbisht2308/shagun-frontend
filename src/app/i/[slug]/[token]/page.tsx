import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GuestInvite } from "@/components/invite/GuestInvite";
import { InviteSkeleton } from "@/components/invite/InviteStates";
import { getPublicWedding, inviteMetadata } from "../../data";

/* The preview and theme come from the public wedding; the guest's own card (name, events, reply) is fetched on the
   phone, so WhatsApp's link-preview bot never marks the invitation as opened. */
export async function generateMetadata({ params }: PageProps<"/i/[slug]/[token]">): Promise<Metadata> {
  const { slug } = await params;
  return inviteMetadata(slug, true);
}

export default function GuestInvitePage({ params }: PageProps<"/i/[slug]/[token]">) {
  return (
    <Suspense fallback={<InviteSkeleton />}>
      <Card params={params} />
    </Suspense>
  );
}

async function Card({ params }: { params: PageProps<"/i/[slug]/[token]">["params"] }) {
  const { slug, token } = await params;
  const { wedding, down } = await getPublicWedding(slug);
  if (!wedding && !down) notFound();
  return <GuestInvite slug={slug} token={token} theme={wedding?.theme ?? "genda"} />;
}
