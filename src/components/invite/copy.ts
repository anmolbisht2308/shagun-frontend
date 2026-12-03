/* Every fixed line on the invitation, in English and Hindi. Wedding data (names, titles, blessing, hosts)
   comes from the family; these are the words around it. */
import type { CSSProperties } from "react";
import type { Diet, Invite, Rsvp, Theme, WEvent } from "@/lib/api";

export type Lang = "en" | "hi";
export type PublicWedding = Invite["wedding"];
export type Status = "yes" | "maybe" | "no";
export type Mode = NonNullable<NonNullable<Rsvp["arrival"]>["mode"]>;

const en = {
  invocation: "॥ श्री गणेशाय नमः ॥",
  dear: (n: string) => `Dear ${n},`,
  blessing: "With the blessings of the Almighty and our elders, we joyfully invite you to celebrate the wedding of",
  joiner: "&",
  inviteLine: "Kindly grace the occasion and bless the couple",
  notice: "From the family",
  countdownTo: (t: string) => `until the ${t}`,
  days: "days",
  hours: "hours",
  minutes: "minutes",
  begun: "The celebrations have begun",
  functions: "The functions",
  functionsFor: (n: number) => (n === 1 ? "You are invited to this function" : `You are invited to these ${n} functions`),
  functionsAll: (n: number) => `${n} ${n === 1 ? "function" : "functions"} over the wedding days`,
  maps: "Open in Maps",
  dress: "Dress",
  hostsLabel: "With love from",
  awaiting: "Awaiting your gracious presence",
  help: "For anything at all, call",
  call: "Call",
  reply: "Reply",
  changeReply: "Change reply",
  replyTitle: "Will you join us?",
  eventsQ: "Which functions can you come to?",
  replySubNoDate: "Please reply soon, so the family can plan the food, rooms and pickups.",
  // statuses
  yes: "Coming",
  maybe: "Maybe",
  no: "Can't come",
  youYes: "You're coming",
  youMaybe: "You might come",
  youNo: "You can't come",
  people: "How many people?",
  upTo: (n: number) => `Up to ${n} on this invitation`,
  peopleCount: (n: number) => `${n} ${n === 1 ? "person" : "people"}`,
  less: "One less",
  more: "One more",
  comingAll: "Coming to all",
  // steps
  steps: { you: "You", events: "Functions", details: "Details", blessing: "Blessing", review: "Review" },
  stepOf: (a: number, b: number) => `Step ${a} of ${b}`,
  next: "Next",
  back: "Back",
  edit: "Change",
  send: "Send my reply",
  sending: "Sending…",
  pickAll: "Choose Coming, Maybe or Can't come for each function",
  pickOne: "Choose Coming, Maybe or Can't come",
  // open RSVP
  aboutYou: "Tell us who you are",
  name: "Your name",
  namePh: "e.g. Sharma family",
  phone: "Mobile number",
  phoneHint: "The family may call to help with travel",
  howMany: "How many of you?",
  nameNeeded: "Enter your name",
  phoneNeeded: "Enter a 10-digit mobile number",
  personalLinks: "The family is sending each guest a personal invitation link on WhatsApp. Please reply from the link they sent you.",
  personalLinksTitle: "Reply from your own link",
  // details
  detailsTitle: "A few details for the family",
  food: "Food",
  diets: { veg: "Veg", jain: "Jain", nonveg: "Non-veg", vegan: "Vegan", none: "No preference" } as Record<Diet, string>,
  travel: (city?: string) => (city ? `How are you coming to ${city}?` : "How are you coming?"),
  modes: { car: "Car", train: "Train", flight: "Flight", bus: "Bus", local: "We live here" } as Record<Mode, string>,
  arriveAt: "When do you arrive?",
  arriveHint: "Date and time, Indian time",
  fromCity: "From which city?",
  fromPh: "e.g. Lucknow",
  trainNo: "Train name or number",
  trainPh: "e.g. 14235 Bareilly Express",
  flightNo: "Flight number",
  flightPh: "e.g. 6E 2134",
  pickup: (m?: Mode): string => (m === "flight" ? "Need a pickup from the airport?" : m === "bus" ? "Need a pickup from the bus stand?" : "Need a pickup from the station?"),
  pickupYes: "Yes, please",
  pickupNo: "No, we're fine",
  stay: "Do you need a room to stay?",
  stayYes: "Yes, we need a room",
  stayNo: "No, we have a place",
  rooms: "How many rooms?",
  nights: "How many nights?",
  // message
  blessingTitle: (couple: string) => `A blessing for ${couple}`,
  blessingPh: "A few words for the couple (you can skip this)",
  optional: "Optional",
  // review
  reviewTitle: "Check your reply",
  notSaid: "Not said",
  arrival: "Arrival",
  room: "Room",
  noRoom: "No room needed",
  roomsNights: (r: number, n: number) => `${r} ${r === 1 ? "room" : "rooms"}, ${n} ${n === 1 ? "night" : "nights"}`,
  withPickup: "pickup needed",
  message: "Your blessing",
  // after
  thanks: (n: string) => `Thank you, ${n}!`,
  thanksAnon: "Thank you!",
  seeYou: (t: string) => `See you at the ${t}!`,
  missYou: "You will be missed. Thank you for your blessings.",
  saved: "Your reply has reached the family.",
  calendar: "Add to calendar",
  share: "Share the celebration",
  copy: "Copy",
  copied: "Copied",
  yourReply: "Your reply",
  repliedOn: (d: string) => `You replied on ${d}`,
  // states
  loading: "Opening your invitation…",
  missingTitle: "This invitation link isn't working",
  missingBody: "It may have been typed wrongly or changed. Ask the family to send the link again on WhatsApp.",
  downTitle: "We couldn't open the invitation",
  downBody: "Check your internet and try again. If it still doesn't open, ask the family to send the link again.",
  tryAgain: "Try again",
  madeWith: "Invitation made with Shagun",
  langLabel: "Language",
};

export type Copy = typeof en;

const hi: Copy = {
  ...en,
  dear: (n: string) => `आदरणीय ${n},`,
  blessing: "ईश्वर की असीम कृपा और बड़ों के आशीर्वाद से, शुभ विवाह के मंगल अवसर पर आप सपरिवार सादर आमंत्रित हैं",
  joiner: "संग",
  inviteLine: "पधारकर वर-वधू को अपना आशीर्वाद दें",
  notice: "परिवार की ओर से सूचना",
  countdownTo: (t: string) => `${t} में शेष`,
  days: "दिन",
  hours: "घंटे",
  minutes: "मिनट",
  begun: "उत्सव आरंभ हो चुका है",
  functions: "मांगलिक कार्यक्रम",
  functionsFor: (n: number) => (n === 1 ? "आप इस कार्यक्रम में आमंत्रित हैं" : `आप इन ${n} कार्यक्रमों में आमंत्रित हैं`),
  functionsAll: (n: number) => `विवाह के ${n} कार्यक्रम`,
  maps: "नक्शे में देखें",
  dress: "पहनावा",
  hostsLabel: "निवेदक",
  awaiting: "आपके आगमन की प्रतीक्षा में",
  help: "किसी भी सहायता के लिए फ़ोन करें",
  call: "फ़ोन करें",
  reply: "जवाब दें",
  changeReply: "जवाब बदलें",
  replyTitle: "क्या आप पधारेंगे?",
  eventsQ: "आप किन कार्यक्रमों में आ पाएँगे?",
  replySubNoDate: "कृपया जल्दी जवाब दें, ताकि परिवार खाने, कमरों और स्टेशन से लाने की तैयारी कर सके।",
  yes: "आएँगे",
  maybe: "शायद",
  no: "नहीं आ पाएँगे",
  youYes: "आप आ रहे हैं",
  youMaybe: "शायद आएँगे",
  youNo: "नहीं आ पाएँगे",
  people: "कितने लोग?",
  upTo: (n: number) => `इस निमंत्रण पर अधिकतम ${n}`,
  peopleCount: (n: number) => `${n} लोग`,
  less: "एक कम",
  more: "एक और",
  comingAll: "सभी में आएँगे",
  steps: { you: "आप", events: "कार्यक्रम", details: "जानकारी", blessing: "आशीर्वाद", review: "पुष्टि" },
  stepOf: (a: number, b: number) => `चरण ${a} / ${b}`,
  next: "आगे",
  back: "पीछे",
  edit: "बदलें",
  send: "जवाब भेजें",
  sending: "भेज रहे हैं…",
  pickAll: "हर कार्यक्रम के लिए आएँगे, शायद या नहीं चुनें",
  pickOne: "आएँगे, शायद या नहीं चुनें",
  aboutYou: "अपने बारे में बताइए",
  name: "आपका नाम",
  namePh: "जैसे शर्मा परिवार",
  phone: "मोबाइल नंबर",
  phoneHint: "यात्रा में मदद के लिए परिवार फ़ोन कर सकता है",
  howMany: "आप कितने लोग हैं?",
  nameNeeded: "अपना नाम लिखें",
  phoneNeeded: "10 अंकों का मोबाइल नंबर लिखें",
  personalLinks: "परिवार हर मेहमान को व्हाट्सऐप पर अलग निमंत्रण लिंक भेज रहा है। कृपया उसी लिंक से जवाब दें।",
  personalLinksTitle: "अपने लिंक से जवाब दें",
  detailsTitle: "परिवार के लिए कुछ जानकारी",
  food: "भोजन",
  diets: { veg: "शाकाहारी", jain: "जैन", nonveg: "मांसाहारी", vegan: "वीगन", none: "कुछ भी चलेगा" },
  travel: (city?: string) => (city ? `${city} कैसे आएँगे?` : "कैसे आएँगे?"),
  modes: { car: "कार", train: "ट्रेन", flight: "हवाई जहाज़", bus: "बस", local: "यहीं रहते हैं" },
  arriveAt: "कब पहुँचेंगे?",
  arriveHint: "तारीख और समय (भारतीय समय)",
  fromCity: "किस शहर से?",
  fromPh: "जैसे लखनऊ",
  trainNo: "ट्रेन का नाम या नंबर",
  trainPh: "जैसे 14235 बरेली एक्सप्रेस",
  flightNo: "फ़्लाइट नंबर",
  flightPh: "जैसे 6E 2134",
  pickup: (m?: Mode) => (m === "flight" ? "हवाई अड्डे से लेने आएँ?" : m === "bus" ? "बस अड्डे से लेने आएँ?" : "स्टेशन से लेने आएँ?"),
  pickupYes: "हाँ, कृपया",
  pickupNo: "नहीं, ज़रूरत नहीं",
  stay: "क्या रुकने के लिए कमरा चाहिए?",
  stayYes: "हाँ, कमरा चाहिए",
  stayNo: "नहीं, व्यवस्था है",
  rooms: "कितने कमरे?",
  nights: "कितनी रातें?",
  blessingTitle: (couple: string) => `${couple} के लिए आशीर्वाद`,
  blessingPh: "दो शब्द दूल्हा-दुल्हन के लिए (चाहें तो छोड़ दें)",
  optional: "वैकल्पिक",
  reviewTitle: "अपना जवाब देख लें",
  notSaid: "नहीं बताया",
  arrival: "आगमन",
  room: "कमरा",
  noRoom: "कमरा नहीं चाहिए",
  roomsNights: (r: number, n: number) => `${r} कमरे, ${n} रातें`,
  withPickup: "लेने आना है",
  message: "आपका आशीर्वाद",
  thanks: (n: string) => `धन्यवाद, ${n}!`,
  thanksAnon: "धन्यवाद!",
  seeYou: (t: string) => `${t} में मिलते हैं!`,
  missYou: "आपकी कमी खलेगी। आशीर्वाद के लिए धन्यवाद।",
  saved: "आपका जवाब परिवार तक पहुँच गया है।",
  calendar: "कैलेंडर में जोड़ें",
  share: "उत्सव साझा करें",
  copy: "कॉपी करें",
  copied: "कॉपी हो गया",
  yourReply: "आपका जवाब",
  repliedOn: (d: string) => `आपने ${d} को जवाब दिया`,
  loading: "निमंत्रण खुल रहा है…",
  missingTitle: "यह निमंत्रण लिंक नहीं खुल रहा",
  missingBody: "शायद लिंक बदल गया है। परिवार से व्हाट्सऐप पर लिंक दोबारा भेजने को कहें।",
  downTitle: "निमंत्रण नहीं खुल पाया",
  downBody: "इंटरनेट देखकर दोबारा कोशिश करें। फिर भी न खुले तो परिवार से लिंक दोबारा भेजने को कहें।",
  tryAgain: "दोबारा कोशिश करें",
  madeWith: "Shagun से बना निमंत्रण",
  langLabel: "भाषा",
};

export const COPY: Record<Lang, Copy> = { en, hi };

/** Hindi field when it exists and Hindi is on; English otherwise. */
export const pick = (lang: Lang, enText?: string, hiText?: string) => (lang === "hi" && hiText ? hiText : enText) ?? "";
export const eventTitle = (e: Pick<WEvent, "title" | "titleHi">, lang: Lang) => pick(lang, e.title, e.titleHi);
export const personName = (p: { name?: string; nameHi?: string } | undefined, lang: Lang, fallback: string) =>
  pick(lang, p?.name, p?.nameHi) || fallback;

/** Bride first on the bride's side's card, groom first on the groom's. */
export const couplePair = (w: Pick<PublicWedding, "bride" | "groom" | "side">) =>
  w.side === "groom" ? ([w.groom, w.bride] as const) : ([w.bride, w.groom] as const);

export const coupleLine = (w: Pick<PublicWedding, "bride" | "groom" | "side">, lang: Lang) => {
  const [a, b] = couplePair(w);
  const sep = lang === "hi" ? " और " : " & ";
  return `${personName(a, lang, lang === "hi" ? "दुल्हन" : "Bride")}${sep}${personName(b, lang, lang === "hi" ? "दूल्हा" : "Groom")}`;
};

/** The main day: the wedding (or pheras) if there is one, else the last event. */
export const mainEvent = (events: WEvent[]) => {
  const sorted = [...events].sort((a, b) => +new Date(a.startsAt) - +new Date(b.startsAt));
  return sorted.find((e) => e.kind === "wedding" || e.kind === "pheras") ?? sorted[sorted.length - 1];
};

/** "Pilibhit Bypass Road, Bareilly 243122" -> "Bareilly". */
export const cityOf = (e?: Pick<WEvent, "address" | "venue">) => {
  const last = e?.address?.split(",").pop()?.replace(/\d{6}/g, "").replace(/\s+/g, " ").trim();
  return last || undefined;
};

export const sortEvents = (events: WEvent[]) => [...events].sort((a, b) => +new Date(a.startsAt) - +new Date(b.startsAt));

/* Theme extras the shared tokens don't carry: ink for the light "insert" cards that sit on each theme's ground,
   and a label colour that passes 4.5:1 on the ground (genda's gold is decoration only). */
const EXTRA: Record<Theme, { cInk: string; cInk2: string; cAccent: string; cOnAccent: string; label: string; line: string }> = {
  genda: { cInk: "#4a0f1c", cInk2: "#6b2a30", cAccent: "#b0175f", cOnAccent: "#ffffff", label: "#7f5d0c", line: "#e4cfa6" },
  rani: { cInk: "#4a0f1c", cInk2: "#6b2440", cAccent: "#8a1446", cOnAccent: "#fff4e2", label: "#f0c75a", line: "#ecc7d4" },
  neel: { cInk: "#141d4a", cInk2: "#3a4372", cAccent: "#24307a", cOnAccent: "#fbf3e2", label: "#e8bd5a", line: "#e3d6b8" },
  mehendi: { cInk: "#23361a", cInk2: "#475a37", cAccent: "#2c4320", cOnAccent: "#fbf6e6", label: "#e9c24a", line: "#e2dcc0" },
};

export const themeVars = (theme: Theme): CSSProperties => {
  const x = EXTRA[theme] ?? EXTRA.genda;
  return {
    ["--c-ink" as string]: x.cInk,
    ["--c-ink-2" as string]: x.cInk2,
    ["--c-accent" as string]: x.cAccent,
    ["--c-on-accent" as string]: x.cOnAccent,
    ["--inv-label" as string]: x.label,
    ["--c-line" as string]: x.line,
  };
};

export const THEME_BG: Record<Theme, { bg: string; ink: string; ink2: string; gold: string; accent: string }> = {
  genda: { bg: "#fdf3e4", ink: "#4a0f1c", ink2: "#6b2a30", gold: "#a8741f", accent: "#b0175f" },
  rani: { bg: "#6e0d36", ink: "#fff4e2", ink2: "#f6cfdc", gold: "#f0c75a", accent: "#f6d77e" },
  neel: { bg: "#141d4a", ink: "#fbf3e2", ink2: "#c9cdea", gold: "#e8bd5a", accent: "#f2c14e" },
  mehendi: { bg: "#2c4320", ink: "#fbf6e6", ink2: "#d9e2c2", gold: "#e9c24a", accent: "#f5c518" },
};

export const replied = (r?: Rsvp) => !!r?.events?.length;
