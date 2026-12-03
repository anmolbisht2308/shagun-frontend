const IST = "Asia/Kolkata";
export const inr = (n?: number | null) => (n == null ? "—" : `₹${Math.round(n).toLocaleString("en-IN")}`);
export const dateLong = (d: string | Date, lang: "en" | "hi" = "en") =>
  new Date(d).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: IST });
export const dateShort = (d: string | Date, lang: "en" | "hi" = "en") => new Date(d).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: IST });
export const time = (d: string | Date, lang: "en" | "hi" = "en") => new Date(d).toLocaleTimeString(lang === "hi" ? "hi-IN" : "en-IN", { hour: "numeric", minute: "2-digit", timeZone: IST });
export const when = (d: string | Date, lang: "en" | "hi" = "en") => `${dateShort(d, lang)}, ${time(d, lang)}`;
/** yyyy-mm-ddThh:mm in IST, for <input type="datetime-local"> */
export const toLocalInput = (d: string | Date) => new Date(new Date(d).getTime() + 330 * 60_000).toISOString().slice(0, 16);
export const fromLocalInput = (v: string) => new Date(`${v}:00+05:30`).toISOString();
export const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-IN")} ${n === 1 ? one : many}`;
/** wa.me link with a ready message (no number = the person picks a chat). */
export const whatsapp = (text: string, phone?: string) => `https://wa.me/${phone ? `91${phone.replace(/\D/g, "").slice(-10)}` : ""}?text=${encodeURIComponent(text)}`;
export const coupleName = (w: { bride?: { name?: string }; groom?: { name?: string } }) => `${w.bride?.name || "Bride"} & ${w.groom?.name || "Groom"}`;
