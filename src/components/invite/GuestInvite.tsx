"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api, ApiError, type Invite, type Rsvp, type Theme } from "@/lib/api";
import { COPY, replied, sortEvents, type Lang } from "./copy";
import { visibleReply } from "./hooks";
import { InviteCard } from "./InviteCard";
import { InviteShell } from "./InviteShell";
import { InviteMissing, InviteSkeleton } from "./InviteStates";
import { ReplySection, ReplySummary, ThankYou } from "./ReplyViews";
import { RsvpFlow, type RsvpPayload } from "./RsvpFlow";

type Load = { status: "loading" } | { status: "ok"; data: Invite } | { status: "missing" } | { status: "down" };
type View = "form" | "summary" | "thanks";

/** A guest's own invitation, fetched on the phone (a link preview bot never counts as the guest opening it). */
export function GuestInvite({ slug, token, theme }: { slug: string; token: string; theme: Theme }) {
  const [state, setState] = useState<Load>({ status: "loading" });
  const load = useCallback(
    () =>
      api<Invite>(`/api/i/${encodeURIComponent(slug)}/g/${encodeURIComponent(token)}`, { auth: false })
        .then((data) => setState({ status: "ok", data }))
        .catch((e) => setState({ status: e instanceof ApiError && e.status === 404 ? "missing" : "down" })),
    [slug, token]
  );
  useEffect(() => {
    load();
  }, [load]);

  if (state.status === "loading") return <InviteSkeleton theme={theme} />;
  if (state.status !== "ok")
    return (
      <InviteMissing
        theme={theme}
        kind={state.status}
        onRetry={
          state.status === "down"
            ? () => {
                setState({ status: "loading" });
                load();
              }
            : undefined
        }
      />
    );
  return <Loaded data={state.data} slug={slug} token={token} />;
}

function Loaded({ data, slug, token }: { data: Invite; slug: string; token: string }) {
  const { wedding, guest } = data;
  const sent = useSearchParams().get("sent") === "1";
  const [lang, setLang] = useState<Lang>(wedding.language === "hi" ? "hi" : "en");
  const [rsvp, setRsvp] = useState<Rsvp | undefined>(replied(guest?.rsvp) ? guest?.rsvp : undefined);
  const [view, setView] = useState<View>(rsvp ? (sent ? "thanks" : "summary") : "form");
  const t = COPY[lang];
  const events = sortEvents(wedding.events);
  const name = guest?.name ?? "";

  const submit = async (p: RsvpPayload) => {
    const res = await api<{ rsvp: Rsvp }>(`/api/i/${encodeURIComponent(slug)}/g/${encodeURIComponent(token)}/rsvp`, { method: "POST", body: p, auth: false });
    setRsvp(res.rsvp);
    setView("thanks");
    requestAnimationFrame(() => visibleReply()?.scrollIntoView({ block: "start" }));
  };

  return (
    <InviteShell theme={wedding.theme} lang={lang} onLang={setLang} reply={{ label: rsvp ? t.changeReply : t.reply, onClick: rsvp && view !== "form" ? () => setView("form") : undefined }}>
      <InviteCard wedding={wedding} lang={lang} guestName={name} rsvp={rsvp}>
        {view === "thanks" && rsvp ? (
          <ReplySection>
            <ThankYou name={name} rsvp={rsvp} events={events} wedding={wedding} token={token} lang={lang} onChange={() => setView("form")} />
          </ReplySection>
        ) : view === "summary" && rsvp ? (
          <ReplySection title={t.yourReply}>
            <ReplySummary rsvp={rsvp} events={events} lang={lang} onChange={() => setView("form")} />
          </ReplySection>
        ) : (
          <ReplySection title={rsvp ? t.changeReply : t.replyTitle} sub={t.replySubNoDate}>
            <RsvpFlow
              key={rsvp?.at ?? "new"}
              mode="guest"
              wedding={wedding}
              events={events}
              maxPeople={guest?.maxPeople ?? 1}
              initial={rsvp}
              lang={lang}
              onSubmit={submit}
              onCancel={rsvp ? () => setView("summary") : undefined}
            />
          </ReplySection>
        )}
      </InviteCard>
    </InviteShell>
  );
}
