"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useToast } from "@/components/Toast";
import { OrnamentDefs } from "@/components/ui/Ornaments";
import { api, ApiError, type Side, type Theme, type Wedding } from "@/lib/api";
import { dateLong } from "@/lib/format";
import { FieldError } from "./Fields";
import { ThemePicker } from "./ThemePicker";

const STEPS = ["side", "names", "date", "theme", "language"] as const;
type Step = (typeof STEPS)[number];

const SIDES: { value: Side; title: string; note: string }[] = [
  { value: "bride", title: "The bride's family", note: "Ladkiwale. Your guests, your functions." },
  { value: "groom", title: "The groom's family", note: "Ladkewale. Your guests, your functions." },
  { value: "both", title: "Both families together", note: "One guest list for both sides, marked bride's or groom's." },
];

function Choice({ name, checked, onChange, title, note, lang }: { name: string; checked: boolean; onChange: () => void; title: string; note: string; lang?: string }) {
  return (
    <label className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-lg border-2 bg-card px-4 py-3 transition-colors ${checked ? "border-kumkum" : "border-line hover:border-line-strong"}`}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="size-5 shrink-0 accent-kumkum" />
      <span>
        <span lang={lang} className={`block font-semibold text-ink ${lang === "hi" ? "font-serif text-lg" : ""}`}>
          {title}
        </span>
        <span className="block text-sm text-ink-2">{note}</span>
      </span>
    </label>
  );
}

export function NewWedding() {
  const router = useRouter();
  const toast = useToast();
  const [i, setI] = useState(0);
  const [side, setSide] = useState<Side | null>(null);
  const [bride, setBride] = useState("");
  const [groom, setGroom] = useState("");
  const [date, setDate] = useState("");
  const [noDate, setNoDate] = useState(false);
  const [theme, setTheme] = useState<Theme>("genda");
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [today] = useState(() => new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10));
  const headRef = useRef<HTMLHeadingElement>(null);

  const step: Step = STEPS[i];
  const go = (n: number) => {
    setErr(null);
    setI(n);
    if (STEPS[n] !== "names" && STEPS[n] !== "date") requestAnimationFrame(() => headRef.current?.focus());
  };

  const check = (): string | null => {
    if (step === "side" && !side) return "Pick one to go on";
    if (step === "names" && !bride.trim()) return "Enter the bride's name";
    if (step === "names" && !groom.trim()) return "Enter the groom's name";
    if (step === "date" && !noDate && !date) return "Pick the wedding date, or tick that it isn't fixed yet";
    return null;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const problem = check();
    if (problem) {
      setErr(problem);
      return;
    }
    if (i < STEPS.length - 1) return go(i + 1);
    setBusy(true);
    setErr(null);
    try {
      const r = await api<{ wedding: Wedding }>("/api/weddings", { body: { side, bride: bride.trim(), groom: groom.trim(), date: noDate || !date ? undefined : date, theme, language } });
      toast("Now add your functions");
      router.push(`/app/w/${r.wedding._id}/invite`);
    } catch (e2) {
      setErr((e2 as ApiError).message);
      setBusy(false);
    }
  };

  const titles: Record<Step, { q: string; lead?: string }> = {
    side: { q: "Whose side are you from?", lead: "So the guest list starts on the right side. You can still add guests from both." },
    names: { q: "Who is getting married?", lead: "First names are enough. Hindi names and the parents' names can be added later." },
    date: { q: "When is the wedding?", lead: "The main day, the pheras. The other functions come next." },
    theme: { q: "Pick the look of the card", lead: "Every guest's invitation opens in this. You can change it any time." },
    language: { q: "Which language should the card open in?", lead: "You can fill in the card's lines in both languages later." },
  };

  let body: ReactNode;
  if (step === "side")
    body = (
      <div role="radiogroup" aria-label="Whose side" className="grid gap-3">
        {SIDES.map((s) => (
          <Choice key={s.value} name="side" checked={side === s.value} onChange={() => setSide(s.value)} title={s.title} note={s.note} />
        ))}
      </div>
    );
  else if (step === "names")
    body = (
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="bride" className="label">
            Bride&apos;s name
          </label>
          <input id="bride" className="field" autoComplete="off" placeholder="Aditi" maxLength={60} value={bride} onChange={(e) => setBride(e.target.value)} autoFocus />
        </div>
        <div>
          <label htmlFor="groom" className="label">
            Groom&apos;s name
          </label>
          <input id="groom" className="field" autoComplete="off" placeholder="Rohan" maxLength={60} value={groom} onChange={(e) => setGroom(e.target.value)} />
        </div>
      </div>
    );
  else if (step === "date")
    body = (
      <div>
        <label htmlFor="date" className="label">
          Wedding date
        </label>
        <input id="date" type="date" className="field max-w-xs" min={today} value={date} disabled={noDate} onChange={(e) => setDate(e.target.value)} autoFocus />
        {date && !noDate && <p className="mt-2 text-sm font-medium text-ink-2">{dateLong(`${date}T12:00:00+05:30`)}</p>}
        <label className="mt-5 flex min-h-11 cursor-pointer items-center gap-3">
          <input type="checkbox" checked={noDate} onChange={(e) => setNoDate(e.target.checked)} className="size-5 accent-kumkum" />
          <span>The date isn&apos;t fixed yet</span>
        </label>
      </div>
    );
  else if (step === "theme")
    body = <ThemePicker value={theme} onChange={setTheme} bride={bride.trim()} groom={groom.trim()} line={date && !noDate ? dateLong(`${date}T12:00:00+05:30`) : undefined} />;
  else
    body = (
      <div role="radiogroup" aria-label="Language" className="grid gap-3 sm:grid-cols-2">
        <Choice name="lang" checked={language === "en"} onChange={() => setLanguage("en")} title="English" note="Guests see the English lines first" />
        <Choice name="lang" lang="hi" checked={language === "hi"} onChange={() => setLanguage("hi")} title="हिंदी" note="Guests see the Hindi lines first" />
      </div>
    );

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-28 pt-6 sm:px-6 sm:pt-10">
      <OrnamentDefs />
      <div className="flex items-center justify-between gap-3">
        <Link href="/app" className="text-sm font-semibold text-ink-2 hover:text-ink">
          ← My weddings
        </Link>
        <p className="text-sm text-ink-3 num" aria-live="polite">
          Step {i + 1} of {STEPS.length}
        </p>
      </div>
      <ol className="mt-4 flex items-center gap-2" aria-label="Progress">
        {STEPS.map((s, n) => (
          <li key={s} aria-current={n === i ? "step" : undefined} className={`h-2 rounded-full transition-all duration-300 ${n === i ? "w-8 bg-kumkum" : n < i ? "w-2 bg-kumkum/60" : "w-2 bg-line-strong"}`}>
            <span className="sr-only">
              {s} {n < i ? "(done)" : ""}
            </span>
          </li>
        ))}
      </ol>

      <form onSubmit={submit} noValidate className="mt-6">
        <div key={step} className="rise">
          <h1 ref={headRef} tabIndex={-1} className="page-title outline-none">
            {titles[step].q}
          </h1>
          {titles[step].lead && <p className="mt-1.5 text-ink-2">{titles[step].lead}</p>}
          <div className="mt-6">{body}</div>
        </div>
        <div aria-live="polite">
          <FieldError>{err}</FieldError>
        </div>

        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur-md sm:static sm:mt-8 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
            {i > 0 ? (
              <button type="button" onClick={() => go(i - 1)} className="btn-ghost min-h-12">
                Back
              </button>
            ) : (
              <span />
            )}
            <button type="submit" disabled={busy} className="btn-kumkum min-h-12 flex-1 text-base sm:flex-none sm:px-8">
              {i < STEPS.length - 1 ? "Next" : busy ? "Creating…" : "Create wedding"}
            </button>
          </div>
        </div>
      </form>
    </main>
  );
}
