"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError, type Invite, type Rsvp } from "@/lib/api";
import { COPY, sortEvents, type Lang, type PublicWedding } from "./copy";
import { InviteCard } from "./InviteCard";
import { InviteShell } from "./InviteShell";
import { InviteMissing, InviteSkeleton } from "./InviteStates";
import { ReplySection } from "./ReplyViews";
import { RsvpFlow, type OpenPayload } from "./RsvpFlow";

/** The general invitation, for a family WhatsApp group. Replies only when the family has turned on open RSVP. */
export function GeneralInvite({ slug, initial }: { slug: string; initial: PublicWedding | null }) {
  const [wedding, setWedding] = useState<PublicWedding | null>(initial);
  const [failed, setFailed] = useState<"missing" | "down" | null>(null);
  const load = useCallback(
    () =>
      api<Invite>(`/api/i/${encodeURIComponent(slug)}`, { auth: false })
        .then((d) => {
          setWedding(d.wedding);
          setFailed(null);
        })
        .catch((e) => setFailed(e instanceof ApiError && e.status === 404 ? "missing" : "down")),
    [slug]
  );
  // The server's copy can be a minute old; refresh quietly so a new notice from the family shows up.
  useEffect(() => {
    load();
  }, [load]);

  if (!wedding) {
    if (failed) return <InviteMissing kind={failed} onRetry={failed === "down" ? () => load() : undefined} />;
    return <InviteSkeleton />;
  }
  return <Loaded wedding={wedding} slug={slug} />;
}

function Loaded({ wedding, slug }: { wedding: PublicWedding; slug: string }) {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>(wedding.language === "hi" ? "hi" : "en");
  const t = COPY[lang];
  const events = sortEvents(wedding.events);
  const open = !!wedding.settings?.openRsvp;

  const submit = async (p: OpenPayload) => {
    const res = await api<{ token: string; rsvp: Rsvp }>(`/api/i/${encodeURIComponent(slug)}/rsvp`, { method: "POST", body: p, auth: false });
    router.replace(`/i/${slug}/${res.token}?sent=1`);
  };

  return (
    <InviteShell theme={wedding.theme} lang={lang} onLang={setLang} reply={open ? { label: t.reply } : undefined}>
      <InviteCard wedding={wedding} lang={lang}>
        {open ? (
          <ReplySection title={t.replyTitle} sub={t.replySubNoDate}>
            <RsvpFlow mode="open" wedding={wedding} events={events} maxPeople={20} lang={lang} onSubmit={(p) => submit(p as OpenPayload)} />
          </ReplySection>
        ) : (
          <ReplySection title={t.personalLinksTitle} ornament>
            <p className="mx-auto max-w-md text-center text-[1.05rem] leading-relaxed text-(--c-ink-2)">{t.personalLinks}</p>
          </ReplySection>
        )}
      </InviteCard>
    </InviteShell>
  );
}
