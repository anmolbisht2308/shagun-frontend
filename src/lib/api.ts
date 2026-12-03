export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4100";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const TOKEN_KEY = "shagun.token";
export const getToken = () => {
  try {
    return typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};
export const setToken = (t: string | null) => {
  try {
    if (t) localStorage.setItem(TOKEN_KEY, t);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {}
};
export const SESSION_ENDED = "shagun:session-ended";

export async function api<T>(path: string, opts: { method?: string; body?: unknown; auth?: boolean } = {}): Promise<T> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  const token = opts.auth === false ? null : getToken();
  if (token) headers.authorization = `Bearer ${token}`;
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { method: opts.method ?? (opts.body ? "POST" : "GET"), headers, body: opts.body ? JSON.stringify(opts.body) : undefined });
  } catch {
    throw new ApiError(0, "Can't reach Shagun right now. Check your connection and try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token && typeof window !== "undefined") window.dispatchEvent(new Event(SESSION_ENDED));
    const first = data.issues?.[0]?.message;
    throw new ApiError(res.status, first ?? data.error ?? "Something went wrong");
  }
  return data as T;
}

/** Downloads a CSV export with the auth header (a plain link can't send it). */
export async function downloadCsv(path: string, filename: string) {
  const res = await fetch(`${API_URL}${path}`, { headers: { authorization: `Bearer ${getToken() ?? ""}` } });
  if (!res.ok) throw new ApiError(res.status, "Couldn't download the file");
  const url = URL.createObjectURL(await res.blob());
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}

/* ---------------- types mirrored from the API ---------------- */
export type User = { id: string; phone: string; name: string | null };
export type Side = "bride" | "groom" | "both";
export type Theme = "genda" | "rani" | "neel" | "mehendi";
export const EVENT_KINDS = ["ganesh", "puja", "suwal", "tilak", "roka", "mehendi", "haldi", "sangeet", "cocktail", "dinner", "baraat", "wedding", "pheras", "vidaai", "reception", "other"] as const;
export type EventKind = (typeof EVENT_KINDS)[number];

export type WEvent = { key: string; kind: EventKind; title: string; titleHi?: string; startsAt: string; venue?: string; address?: string; mapUrl?: string; dress?: string; note?: string };
export type Person = { name?: string; nameHi?: string; parents?: string; parentsHi?: string };
export type Settings = { askArrival: boolean; askStay: boolean; askDiet: boolean; openRsvp: boolean; showGuestCount: boolean };

export type Wedding = {
  _id: string;
  slug: string;
  owner: string;
  coHosts: string[];
  side: Side;
  bride: Person;
  groom: Person;
  invocation: boolean;
  blessing?: string;
  blessingHi?: string;
  hosts?: string;
  hostsHi?: string;
  language: "en" | "hi";
  theme: Theme;
  hashtag?: string;
  contacts: { name: string; phone: string }[];
  events: WEvent[];
  announcements: { _id: string; text: string; at: string }[];
  settings: Settings;
  plan: "free" | "plus";
  createdAt: string;
};

export type WeddingListItem = Pick<Wedding, "_id" | "slug" | "bride" | "groom" | "theme" | "plan" | "createdAt"> & { events: Pick<WEvent, "startsAt" | "title">[]; guests: number; replied: number };

export type RsvpEvent = { key: string; status: "yes" | "no" | "maybe"; count: number };
export type Diet = "veg" | "jain" | "nonveg" | "vegan" | "none";
export type Rsvp = {
  events: RsvpEvent[];
  diet?: Diet;
  message?: string;
  arrival?: { mode?: "car" | "train" | "flight" | "bus" | "local"; at?: string; from?: string; detail?: string; pickup?: boolean };
  stay?: { need: boolean; rooms?: number; nights?: number };
  at?: string;
};

export type Guest = {
  _id: string;
  token: string;
  name: string;
  phone?: string;
  side: Side;
  group?: string;
  events: string[];
  maxPeople: number;
  note?: string;
  sentAt?: string;
  openedAt?: string;
  opens: number;
  selfAdded?: boolean;
  rsvp?: Rsvp;
  room?: string;
  shagun?: { amount?: number; gift?: string; note?: string; at?: string };
  createdAt: string;
};

export type Room = { _id: string; place: string; label: string; beds: number; note?: string; guests: { _id: string; name: string }[] };

export type Summary = {
  invitations: number;
  invitedPeople: number;
  sent: number;
  opened: number;
  replied: number;
  pending: number;
  selfAdded: number;
  comingPeople: number;
  sides: Record<Side, { invitations: number; coming: number }>;
  events: { key: string; title: string; startsAt: string; venue?: string; invited: number; invitedPeople: number; yes: number; yesPeople: number; maybe: number; maybePeople: number; no: number; pending: number }[];
  diet: Record<string, number>;
  arrivals: { _id: string; name: string; phone?: string; people: number; mode?: string; at?: string; from?: string; detail?: string; pickup?: boolean }[];
  pickups: number;
  stay: { requests: number; roomsAsked: number; rooms: number; beds: number; assignedGuests: number; unassigned: { _id: string; name: string; rooms: number; nights: number }[] };
  shagun: { total: number; entries: number; gifts: number };
  blessings: { name: string; message: string; at: string }[];
};

/** What a guest's link returns (public: no phone numbers or other guests). */
export type Invite = {
  wedding: Pick<Wedding, "slug" | "bride" | "groom" | "side" | "invocation" | "blessing" | "blessingHi" | "hosts" | "hostsHi" | "language" | "theme" | "hashtag" | "contacts" | "events" | "announcements"> & {
    settings: Pick<Settings, "askArrival" | "askStay" | "askDiet" | "openRsvp">;
    /** people coming so far (largest "yes" count per family); only sent when the family turns it on */
    coming?: number;
  };
  guest?: { name: string; side: Side; events: string[]; maxPeople: number; rsvp?: Rsvp };
};
