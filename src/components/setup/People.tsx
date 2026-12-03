"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/Auth";
import { useToast } from "@/components/Toast";
import { api, ApiError, type Wedding } from "@/lib/api";
import { coupleName } from "@/lib/format";
import { FieldError, PhoneInput } from "./Fields";
import { cleanPhone } from "./kinds";

type Host = { _id: string; name?: string | null; phone: string };
export type Hosts = { owner: Host | null; coHosts: Host[]; isOwner: boolean };

const fmt = (p: string) => `+91 ${p.replace(/(\d{5})(\d{5})/, "$1 $2")}`;

/** Owner + co-hosts of a wedding (the wedding context doesn't carry names, so this fetches its own). */
export function useHosts(id: string) {
  const [hosts, setHosts] = useState<Hosts | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    api<{ owner: Host | null; coHosts: Host[]; isOwner: boolean }>(`/api/weddings/${id}`).then(
      (r) => live && setHosts({ owner: r.owner, coHosts: r.coHosts, isOwner: r.isOwner }),
      (e: ApiError) => live && setError(e.message)
    );
    return () => {
      live = false;
    };
  }, [id]);
  return { hosts, setHosts, error };
}

function Row({ h, badge, onRemove, me }: { h: Host; badge?: string; onRemove?: () => Promise<void>; me: boolean }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-sunk font-semibold text-ink-2">
        {(h.name || "?").slice(0, 1).toUpperCase()}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-ink">
          {h.name || "No name"}
          {me && <span className="font-normal text-ink-3"> (you)</span>}
        </span>
        <span className="num block text-sm text-ink-2">{fmt(h.phone)}</span>
      </span>
      {badge && <span className="badge">{badge}</span>}
      {onRemove &&
        (confirming ? (
          <span className="flex w-full items-center justify-end gap-2 sm:w-auto">
            <span className="mr-auto text-sm text-no sm:mr-1">{me ? "Leave this wedding?" : "Remove?"}</span>
            <button type="button" className="btn-ghost" onClick={() => setConfirming(false)}>
              Keep
            </button>
            <button
              type="button"
              disabled={busy}
              className="btn bg-no text-white hover:bg-[#8f1e18]"
              onClick={async () => {
                setBusy(true);
                await onRemove().finally(() => setBusy(false));
                setConfirming(false);
              }}
            >
              {me ? "Leave" : "Remove"}
            </button>
          </span>
        ) : (
          <button type="button" className="btn-quiet text-no hover:bg-no-soft" onClick={() => setConfirming(true)}>
            {me ? "Leave" : "Remove"}
          </button>
        ))}
    </li>
  );
}

export function CoHosts({ weddingId, hosts, setHosts, loadError }: { weddingId: string; hosts: Hosts | null; setHosts: (h: Hosts) => void; loadError: string | null }) {
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (loadError) return <p className="text-sm text-no">{loadError}</p>;
  if (!hosts)
    return (
      <div aria-busy="true">
        <div className="skeleton h-14" />
        <div className="skeleton mt-3 h-11 max-w-md" />
      </div>
    );

  const add = async (e: FormEvent) => {
    e.preventDefault();
    const p = cleanPhone(phone);
    if (!p) {
      setError("Enter their 10-digit mobile number");
      return;
    }
    if (hosts.coHosts.some((c) => c.phone === p)) {
      setError("They're already a co-host");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ coHost: Host }>(`/api/weddings/${weddingId}/cohosts`, { body: { phone: p } });
      setHosts({ ...hosts, coHosts: [...hosts.coHosts, r.coHost] });
      setPhone("");
      toast(`${r.coHost.name || "They"} can now help with this wedding`);
    } catch (err) {
      setError((err as ApiError).message);
    } finally {
      setBusy(false);
    }
  };

  const remove = (h: Host) => async () => {
    try {
      await api(`/api/weddings/${weddingId}/cohosts/${h._id}`, { method: "DELETE" });
      if (h._id === user?.id) {
        toast("You've left this wedding");
        router.replace("/app");
        return;
      }
      setHosts({ ...hosts, coHosts: hosts.coHosts.filter((c) => c._id !== h._id) });
      toast(`${h.name || "Co-host"} removed`);
    } catch (err) {
      toast((err as ApiError).message, "error");
    }
  };

  return (
    <div>
      <ul className="divide-y divide-line rounded-lg border border-line bg-card px-4">
        {hosts.owner && <Row h={hosts.owner} badge="Created the wedding" me={hosts.owner._id === user?.id} />}
        {hosts.coHosts.map((c) => (
          <Row key={c._id} h={c} badge="Co-host" me={c._id === user?.id} onRemove={remove(c)} />
        ))}
      </ul>
      {hosts.coHosts.length === 0 && <p className="mt-3 text-sm text-ink-2">No co-hosts yet. A brother, a cousin or Mama ji can share the work of the guest list.</p>}
      <form onSubmit={add} noValidate className="mt-5 max-w-lg">
        <label htmlFor="cohost-phone" className="label">
          Add a co-host by mobile number
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <PhoneInput id="cohost-phone" autoComplete="off" value={phone} onChange={setPhone} invalid={!!error} aria-describedby="cohost-hint" />
          <button type="submit" disabled={busy} className="btn-primary min-h-11 shrink-0">
            {busy ? "Adding…" : "Add co-host"}
          </button>
        </div>
        <div aria-live="polite">
          <FieldError>{error}</FieldError>
        </div>
        <p id="cohost-hint" className="hint">
          They need a Shagun account with this number first. Co-hosts can see and change everything here: guests, replies, rooms and shagun.
        </p>
      </form>
    </div>
  );
}

const squash = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

export function DangerZone({ wedding, hosts }: { wedding: Wedding; hosts: Hosts | null }) {
  const toast = useToast();
  const router = useRouter();
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const names = coupleName(wedding);

  if (!hosts) return <div className="skeleton h-24" aria-busy="true" />;
  if (!hosts.isOwner)
    return <p className="text-sm text-ink-2">Only {hosts.owner?.name || "the person who created this wedding"} can delete it.</p>;

  const ok = squash(typed) === squash(names);
  const del = async (e: FormEvent) => {
    e.preventDefault();
    if (!ok) return;
    setBusy(true);
    setError(null);
    try {
      await api(`/api/weddings/${wedding._id}`, { method: "DELETE" });
      toast(`${names} deleted`);
      router.replace("/app");
    } catch (err) {
      setError((err as ApiError).message);
      setBusy(false);
    }
  };
  return (
    <form onSubmit={del} className="rounded-lg border border-no/40 bg-no-soft/40 p-4 sm:p-5">
      <h3 className="font-semibold text-no">Delete this wedding</h3>
      <p className="mt-1 text-sm text-ink-2">
        This removes the invitation, every guest, their replies, rooms and the shagun register. Guests&apos; links stop working. It can&apos;t be undone.
      </p>
      <label htmlFor="confirm-delete" className="label mt-4">
        Type <strong className="font-semibold">{names}</strong> to confirm
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input id="confirm-delete" className="field sm:max-w-xs" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} />
        <button type="submit" disabled={!ok || busy} className="btn min-h-11 shrink-0 bg-no text-white hover:bg-[#8f1e18]">
          {busy ? "Deleting…" : "Delete wedding"}
        </button>
      </div>
      <div aria-live="polite">
        <FieldError>{error}</FieldError>
      </div>
    </form>
  );
}
