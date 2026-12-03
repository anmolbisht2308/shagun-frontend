import type { Wedding } from "@/lib/api";
import { coupleName, dateLong } from "@/lib/format";

export type Mode = "invite" | "remind";
export type Lang = "en" | "hi";

/** The day of the wedding itself (pheras / wedding), else the first function. */
const mainDate = (w: Wedding) => (w.events.find((e) => e.kind === "wedding" || e.kind === "pheras") ?? w.events[0])?.startsAt;

/** Ready-made messages. {name} and {link} are filled per guest when sending. */
export function preset(w: Wedding, mode: Mode, lang: Lang) {
  const d = mainDate(w);
  if (lang === "hi") {
    const couple = `${w.bride.nameHi || w.bride.name || "वधू"} और ${w.groom.nameHi || w.groom.name || "वर"}`;
    const sign = w.hostsHi || w.hosts;
    if (mode === "remind")
      return `नमस्ते {name},\n\n${couple} के विवाह के निमंत्रण का जवाब अभी बाकी है। कृपया बताएँ कि आप किन कार्यक्रमों में आ रहे हैं, ताकि हम खाने और ठहरने की तैयारी कर सकें। बस एक मिनट लगेगा:\n{link}\n\nधन्यवाद!${sign ? `\n${sign}` : ""}`;
    return `नमस्ते {name},\n\nबड़ों के आशीर्वाद से, ${couple} के शुभ विवाह${d ? ` (${dateLong(d, "hi")})` : ""} में आप सपरिवार सादर आमंत्रित हैं।\n\nनिमंत्रण पत्र, सभी कार्यक्रम और जवाब देने का फ़ॉर्म यहाँ है:\n{link}\n\nकृपया बताएँ कि कौन-कौन आ रहे हैं। आपकी उपस्थिति से ही यह शुभ दिन पूरा होगा।${sign ? `\n\nसादर,\n${sign}` : ""}`;
  }
  const sign = w.hosts;
  if (mode === "remind")
    return `Namaste {name},\n\nA gentle reminder about ${coupleName(w)}'s wedding. Could you tell us which functions you'll join, so we can plan the food and rooms? It takes a minute:\n{link}\n\nThank you!${sign ? `\n${sign}` : ""}`;
  return `Namaste {name},\n\nWith the blessings of our elders, we warmly invite you and your family to the wedding of ${coupleName(w)}${d ? ` on ${dateLong(d)}` : ""}.\n\nYour invitation, with all the functions and a quick reply form:\n{link}\n\nPlease let us know who all are coming. Your presence will make the day complete.${sign ? `\n\nWith love,\n${sign}` : ""}`;
}
