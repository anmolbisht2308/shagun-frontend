import { EVENT_KINDS, type EventKind, type Theme } from "@/lib/api";

/** Friendly names for each kind of function, in the words families use. */
export const KIND_LABEL: Record<EventKind, string> = {
  ganesh: "Ganesh puja",
  puja: "Puja",
  suwal: "Suwal pathai",
  tilak: "Tilak",
  roka: "Roka",
  mehendi: "Mehendi",
  haldi: "Haldi",
  sangeet: "Sangeet",
  cocktail: "Cocktail",
  dinner: "Dinner",
  baraat: "Baraat",
  wedding: "Wedding",
  pheras: "Pheras",
  vidaai: "Vidaai",
  reception: "Reception",
  other: "Something else",
};

export const KINDS = EVENT_KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] }));

/** Quick-add presets: the title and Hindi title most cards use, and a usual start time (IST). */
export const PRESETS: { kind: EventKind; title: string; titleHi: string; hour: string }[] = [
  { kind: "ganesh", title: "Ganesh puja", titleHi: "गणेश पूजन", hour: "10:00" },
  { kind: "suwal", title: "Suwal pathai", titleHi: "सुवाल पथाई", hour: "11:00" },
  { kind: "tilak", title: "Tilak", titleHi: "तिलक", hour: "18:00" },
  { kind: "mehendi", title: "Mehendi", titleHi: "मेहंदी", hour: "16:00" },
  { kind: "haldi", title: "Haldi", titleHi: "हल्दी", hour: "10:00" },
  { kind: "sangeet", title: "Sangeet", titleHi: "संगीत संध्या", hour: "19:00" },
  { kind: "baraat", title: "Baraat", titleHi: "बारात", hour: "19:00" },
  { kind: "wedding", title: "Wedding", titleHi: "शुभ विवाह", hour: "20:00" },
  { kind: "vidaai", title: "Vidaai", titleHi: "विदाई", hour: "06:00" },
  { kind: "reception", title: "Reception", titleHi: "प्रीतिभोज", hour: "19:30" },
];

export const THEME_INFO: { value: Theme; name: string; note: string }[] = [
  { value: "genda", name: "Genda", note: "Marigold on ivory" },
  { value: "rani", name: "Rani", note: "Rani pink and gold" },
  { value: "neel", name: "Neel", note: "Indigo night and gold" },
  { value: "mehendi", name: "Mehendi", note: "Henna green and haldi" },
];

/** "98765 43210", "+91 98765-43210" or "098765 43210" → "9876543210", or null if it isn't an Indian mobile. */
export function cleanPhone(raw: string) {
  const d = raw.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

/** Only follow ?next= to our own pages. */
export function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : null;
}
