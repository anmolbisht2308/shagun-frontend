import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GeneralInvite } from "@/components/invite/GeneralInvite";
import { InviteSkeleton } from "@/components/invite/InviteStates";
import { getPublicWedding, inviteMetadata } from "../data";

export async function generateMetadata({ params }: PageProps<"/i/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return inviteMetadata(slug, false);
}

export default function GeneralInvitePage({ params }: PageProps<"/i/[slug]">) {
  return (
    <Suspense fallback={<InviteSkeleton />}>
      <Card params={params} />
    </Suspense>
  );
}

async function Card({ params }: { params: PageProps<"/i/[slug]">["params"] }) {
  const { slug } = await params;
  const { wedding, down } = await getPublicWedding(slug);
  if (!wedding && !down) notFound();
  return <GeneralInvite slug={slug} initial={wedding} />;
}
