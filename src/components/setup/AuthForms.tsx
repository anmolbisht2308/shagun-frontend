"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/components/Auth";
import { api, ApiError, type User } from "@/lib/api";
import { AuthShell } from "./AuthShell";
import { FieldError, PasswordInput, PhoneInput } from "./Fields";
import { cleanPhone, safeNext } from "./kinds";
import { RecoveryCode } from "./RecoveryCode";

type Session = { token: string; user: User };
type WithCode = Session & { recoveryCode: string };

/** Signed-in people don't need these screens: send them to their weddings (unless we're mid-flow). */
function useSignedInAway(hold: boolean, to = "/app") {
  const { user, ready } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (ready && user && !hold) router.replace(to);
  }, [ready, user, hold, router, to]);
  return ready && !!user && !hold;
}

function Busy({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none" aria-hidden />
      {children}
    </span>
  );
}

function Leaving() {
  return (
    <main className="mx-auto max-w-[30rem] px-4 pt-12" aria-busy="true">
      <div className="skeleton h-72 rounded-xl" />
    </main>
  );
}

const phoneError = (raw: string) => (raw.trim() ? (cleanPhone(raw) ? null : "Enter a 10-digit mobile number, like 98765 43210") : "Enter your mobile number");

/* ---------------- /login ---------------- */
export function LoginForm() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const ended = params.get("ended") === "1";
  const { setSession } = useAuth();
  const router = useRouter();
  const [done, setDone] = useState(false);
  const leaving = useSignedInAway(done, next ?? "/app");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pErr = tried ? phoneError(phone) : null;
  const wErr = tried && !password ? "Enter your password" : null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (phoneError(phone) || !password) return;
    setBusy(true);
    setError(null);
    try {
      const r = await api<Session>("/api/auth/login", { body: { phone: cleanPhone(phone), password }, auth: false });
      setDone(true);
      setSession(r.token, r.user);
      router.replace(next ?? "/app");
    } catch (err) {
      setError((err as ApiError).message);
      setBusy(false);
    }
  };

  if (leaving) return <Leaving />;
  return (
    <AuthShell
      title="Welcome back"
      lead="Log in with your mobile number to see your guest list, replies and headcounts."
      footer={
        <>
          New to Shagun?{" "}
          <Link href="/signup" className="font-semibold text-kumkum underline-offset-4 hover:underline">
            Create a free account
          </Link>
        </>
      }
    >
      {ended && (
        <p role="status" className="mb-5 rounded-md border border-maybe/30 bg-maybe-soft px-3 py-2.5 text-sm font-medium text-maybe">
          You were signed out, please log in again.
        </p>
      )}
      <form onSubmit={submit} noValidate className="space-y-5">
        <div>
          <label htmlFor="phone" className="label">
            Mobile number
          </label>
          <PhoneInput id="phone" value={phone} onChange={setPhone} invalid={!!pErr} aria-describedby={pErr ? "phone-err" : undefined} autoFocus />
          <FieldError id="phone-err">{pErr}</FieldError>
        </div>
        <div>
          <div className="mb-1.5 flex items-baseline justify-between gap-3">
            <label htmlFor="password" className="text-sm font-medium text-ink">
              Password
            </label>
            <Link href="/recover" className="text-sm font-semibold text-ink-2 underline underline-offset-4 hover:text-ink">
              Forgot password?
            </Link>
          </div>
          <PasswordInput id="password" value={password} onChange={setPassword} invalid={!!wErr} aria-describedby={wErr ? "password-err" : undefined} />
          <FieldError id="password-err">{wErr}</FieldError>
        </div>
        <div aria-live="polite">
          {error && (
            <p role="alert" className="rounded-md bg-no-soft px-3 py-2.5 text-sm font-medium text-no">
              {error}
            </p>
          )}
        </div>
        <button type="submit" disabled={busy} className="btn-kumkum min-h-12 w-full text-base">
          {busy ? <Busy>Logging in…</Busy> : "Log in"}
        </button>
      </form>
    </AuthShell>
  );
}

/* ---------------- /signup ---------------- */
export function SignupForm() {
  const { setSession } = useAuth();
  const router = useRouter();
  const [code, setCode] = useState<string | null>(null);
  const leaving = useSignedInAway(!!code);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nErr = tried && !name.trim() ? "Enter your name" : null;
  const pErr = tried ? phoneError(phone) : null;
  const wErr = tried && password.length < 8 ? "Use at least 8 characters for the password" : null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!name.trim() || phoneError(phone) || password.length < 8) return;
    setBusy(true);
    setError(null);
    try {
      const r = await api<WithCode>("/api/auth/signup", { body: { name: name.trim(), phone: cleanPhone(phone), password }, auth: false });
      setCode(r.recoveryCode);
      setSession(r.token, r.user);
    } catch (err) {
      setError((err as ApiError).message);
    } finally {
      setBusy(false);
    }
  };

  if (leaving) return <Leaving />;
  if (code)
    return (
      <AuthShell title="One last thing" lead={`Welcome to Shagun, ${name.trim().split(" ")[0]}. Your account is ready.`}>
        <RecoveryCode code={code} cta="Set up your wedding" onContinue={() => router.push("/app/new")} />
      </AuthShell>
    );
  const exists = error?.includes("already exists");
  return (
    <AuthShell
      title="Start your wedding"
      lead="Free to start. Just your name, mobile number and a password."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-kumkum underline-offset-4 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        <div>
          <label htmlFor="name" className="label">
            Your name
          </label>
          <input id="name" className={`field ${nErr ? "border-no" : ""}`} autoComplete="name" placeholder="Sunita Sharma" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} aria-invalid={!!nErr || undefined} aria-describedby={nErr ? "name-err" : undefined} autoFocus />
          <FieldError id="name-err">{nErr}</FieldError>
        </div>
        <div>
          <label htmlFor="phone" className="label">
            Mobile number
          </label>
          <PhoneInput id="phone" value={phone} onChange={setPhone} invalid={!!pErr} aria-describedby={pErr ? "phone-err" : "phone-hint"} />
          {pErr ? <FieldError id="phone-err">{pErr}</FieldError> : <p id="phone-hint" className="hint">You log in with this number. We don&apos;t send OTPs or messages.</p>}
        </div>
        <div>
          <label htmlFor="password" className="label">
            Password
          </label>
          <PasswordInput id="password" autoComplete="new-password" value={password} onChange={setPassword} invalid={!!wErr} aria-describedby={wErr ? "password-err" : "password-hint"} />
          {wErr ? <FieldError id="password-err">{wErr}</FieldError> : <p id="password-hint" className="hint">At least 8 characters.</p>}
        </div>
        <div aria-live="polite">
          {error && (
            <p role="alert" className="rounded-md bg-no-soft px-3 py-2.5 text-sm font-medium text-no">
              {error}{" "}
              {exists && (
                <Link href="/login" className="font-semibold underline underline-offset-4">
                  Go to log in
                </Link>
              )}
            </p>
          )}
        </div>
        <button type="submit" disabled={busy} className="btn-kumkum min-h-12 w-full text-base">
          {busy ? <Busy>Creating your account…</Busy> : "Create account"}
        </button>
      </form>
    </AuthShell>
  );
}

/* ---------------- /recover ---------------- */
export function RecoverForm() {
  const { setSession } = useAuth();
  const router = useRouter();
  const [code, setCode] = useState<string | null>(null);
  const leaving = useSignedInAway(!!code);
  const [phone, setPhone] = useState("");
  const [old, setOld] = useState("");
  const [password, setPassword] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cleanCode = old.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const pErr = tried ? phoneError(phone) : null;
  const cErr = tried ? (!cleanCode ? "Enter the recovery code you saved" : cleanCode.length !== 12 ? "The code has 12 letters and numbers, like ABCD-EFGH-JKLM" : null) : null;
  const wErr = tried && password.length < 8 ? "Use at least 8 characters for the new password" : null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (phoneError(phone) || cleanCode.length !== 12 || password.length < 8) return;
    setBusy(true);
    setError(null);
    try {
      const r = await api<WithCode>("/api/auth/recover", { body: { phone: cleanPhone(phone), code: old, password }, auth: false });
      setCode(r.recoveryCode);
      setSession(r.token, r.user);
    } catch (err) {
      setError((err as ApiError).message);
    } finally {
      setBusy(false);
    }
  };

  if (leaving) return <Leaving />;
  if (code)
    return (
      <AuthShell title="New password set" lead="You're logged in. Your old recovery code has stopped working, so here is a new one.">
        <RecoveryCode code={code} cta="Go to my weddings" onContinue={() => router.push("/app")} />
      </AuthShell>
    );
  return (
    <AuthShell
      title="Forgot your password?"
      lead="Use the recovery code you saved when you signed up to set a new password."
      footer={
        <>
          Remembered it?{" "}
          <Link href="/login" className="font-semibold text-kumkum underline-offset-4 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        <div>
          <label htmlFor="phone" className="label">
            Mobile number
          </label>
          <PhoneInput id="phone" value={phone} onChange={setPhone} invalid={!!pErr} aria-describedby={pErr ? "phone-err" : undefined} autoFocus />
          <FieldError id="phone-err">{pErr}</FieldError>
        </div>
        <div>
          <label htmlFor="code" className="label">
            Recovery code
          </label>
          <input
            id="code"
            className={`field num font-mono uppercase tracking-[0.08em] ${cErr ? "border-no" : ""}`}
            autoComplete="one-time-code"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="ABCD-EFGH-JKLM"
            maxLength={20}
            value={old}
            onChange={(e) => setOld(e.target.value)}
            aria-invalid={!!cErr || undefined}
            aria-describedby={cErr ? "code-err" : undefined}
          />
          <FieldError id="code-err">{cErr}</FieldError>
        </div>
        <div>
          <label htmlFor="password" className="label">
            New password
          </label>
          <PasswordInput id="password" autoComplete="new-password" value={password} onChange={setPassword} invalid={!!wErr} aria-describedby={wErr ? "password-err" : "password-hint"} />
          {wErr ? <FieldError id="password-err">{wErr}</FieldError> : <p id="password-hint" className="hint">At least 8 characters. Other phones logged in to this account will be logged out.</p>}
        </div>
        <div aria-live="polite">
          {error && (
            <p role="alert" className="rounded-md bg-no-soft px-3 py-2.5 text-sm font-medium text-no">
              {error}
            </p>
          )}
        </div>
        <button type="submit" disabled={busy} className="btn-kumkum min-h-12 w-full text-base">
          {busy ? <Busy>Checking…</Busy> : "Set new password"}
        </button>
      </form>
      <p className="mt-6 border-t border-line pt-4 text-sm text-ink-2">
        Lost the code as well? Without it the password can&apos;t be reset. If someone else co-hosts your wedding on Shagun, they can still manage the guest list.
      </p>
    </AuthShell>
  );
}
