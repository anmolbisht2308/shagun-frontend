export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3400").replace(/\/$/, "");
export const SITE_NAME = "Shagun";
export const SITE_TITLE = "Shagun: wedding invitations with RSVP, headcounts and guest care";
export const SITE_DESCRIPTION =
  "Send every guest a personal wedding invitation on WhatsApp, in Hindi or English. Know who is coming to each function, who needs a pickup or a room, and keep the shagun register in one place.";
/** Guests' invitation links: /i/<wedding>/<guest token> */
export const inviteUrl = (slug: string, token?: string) => `${SITE_URL}/i/${slug}${token ? `/${token}` : ""}`;
