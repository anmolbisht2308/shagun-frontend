"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/Auth";
import { useToast } from "@/components/Toast";
import { api, ApiError, getToken } from "@/lib/api";
import { FieldError, PasswordInput } from "./Fields";

export function Account() {
  const { user, setSession, logout } = useAuth();
  const toast = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) return null;
  const cErr = tried && !current ? "Enter your current password" : null;
  const nErr = tried && next.length < 8 ? "Use at least 8 characters for the new password" : null;
  const aErr = tried && !nErr && again !== next ? "The two new passwords don't match" : null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!current || next.length < 8 || again !== next) return;
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ token: string }>("/api/auth/password", { body: { current, password: next } });
      setSession(r.token, user);
      setCurrent("");
      setNext("");
      setAgain("");
      setTried(false);
      toast("Password changed");
    } catch (err) {
      setError((err as ApiError).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-24 pt-6 sm:px-6 sm:pt-10">
      <Link href="/app" className="text-sm font-semibold text-ink-2 hover:text-ink">
        ← My weddings
      </Link>
      <h1 className="page-title mt-3">Account</h1>

      <section aria-labelledby="you" className="panel mt-6 p-5 sm:p-6">
        <h2 id="you" className="section-title">
          You
        </h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm font-medium text-ink-2">Name</dt>
            <dd className="mt-1">
              <NameEditor />
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-ink-2">Mobile number</dt>
            <dd className="num mt-1 text-lg font-semibold text-ink">+91 {user.phone.replace(/(\d{5})(\d{5})/, "$1 $2")}</dd>
          </div>
        </dl>
        <p className="hint mt-4">Your mobile number is how you log in, so it can&apos;t be changed here.</p>
      </section>

      <section aria-labelledby="pw" className="panel mt-4 p-5 sm:p-6">
        <h2 id="pw" className="section-title">
          Change password
        </h2>
        <p className="mt-1 text-sm text-ink-2">Other phones and computers logged in to this account will be logged out. This one stays logged in.</p>
        <form onSubmit={submit} noValidate className="mt-5 grid gap-5">
          <div>
            <label htmlFor="current" className="label">
              Current password
            </label>
            <PasswordInput id="current" value={current} onChange={setCurrent} invalid={!!cErr} aria-describedby={cErr ? "current-err" : undefined} />
            <FieldError id="current-err">{cErr}</FieldError>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="new" className="label">
                New password
              </label>
              <PasswordInput id="new" autoComplete="new-password" value={next} onChange={setNext} invalid={!!nErr} aria-describedby={nErr ? "new-err" : "new-hint"} />
              {nErr ? <FieldError id="new-err">{nErr}</FieldError> : <p id="new-hint" className="hint">At least 8 characters.</p>}
            </div>
            <div>
              <label htmlFor="again" className="label">
                New password again
              </label>
              <PasswordInput id="again" autoComplete="new-password" value={again} onChange={setAgain} invalid={!!aErr} aria-describedby={aErr ? "again-err" : undefined} />
              <FieldError id="again-err">{aErr}</FieldError>
            </div>
          </div>
          <div aria-live="polite">
            {error && (
              <p role="alert" className="rounded-md bg-no-soft px-3 py-2.5 text-sm font-medium text-no">
                {error}
              </p>
            )}
          </div>
          <div>
            <button type="submit" disabled={busy} className="btn-primary min-h-11 w-full sm:w-auto">
              {busy ? "Saving…" : "Change password"}
            </button>
          </div>
        </form>
      </section>

      <section aria-labelledby="out" className="panel mt-4 flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
        <div>
          <h2 id="out" className="section-title">
            Log out
          </h2>
          <p className="mt-1 text-sm text-ink-2">Using a shared or borrowed phone? Log out when you&apos;re done.</p>
        </div>
        <button onClick={() => logout("/login")} className="btn-ghost text-no">
          Log out
        </button>
      </section>
    </main>
  );
}

function NameEditor() {
  const { user, setSession } = useAuth();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? "");
  const [busy, setBusy] = useState(false);
  if (!user) return null;
  if (!editing)
    return (
      <span className="flex flex-wrap items-center gap-x-3">
        <span className="text-lg font-semibold text-ink">{user.name || "Not set"}</span>
        <button type="button" onClick={() => setEditing(true)} className="text-sm font-semibold text-kumkum hover:underline">
          Change
        </button>
      </span>
    );
  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await api<{ user: typeof user }>("/api/auth/me", { method: "PATCH", body: { name } });
      const token = getToken();
      if (token) setSession(token, r.user);
      setEditing(false);
      toast("Name saved");
    } catch (err) {
      toast((err as ApiError).message, "error");
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={save} className="flex flex-wrap gap-2">
      <label htmlFor="acct-name" className="sr-only">
        Your name
      </label>
      <input id="acct-name" className="field max-w-60" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoFocus />
      <button className="btn-primary" disabled={busy || !name.trim()}>
        {busy ? "Saving…" : "Save"}
      </button>
      <button type="button" className="btn-quiet" onClick={() => setEditing(false)}>
        Cancel
      </button>
    </form>
  );
}
