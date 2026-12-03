"use client";

import Link from "next/link";
import { useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import type { Wedding } from "@/lib/api";
import { coupleName, whatsapp } from "@/lib/format";
import { inviteUrl } from "@/lib/site";
import { useToast } from "@/components/Toast";
import { copyText } from "./lib";

/** The one link for family WhatsApp groups, and (with open replies on) a QR code for printed cards. */
export function GeneralLinkCard({ wedding }: { wedding: Wedding }) {
  const toast = useToast();
  const qrRef = useRef<HTMLDivElement>(null);
  const url = inviteUrl(wedding.slug);
  const open = wedding.settings.openRsvp;
  const hi = wedding.language === "hi";
  const text = hi
    ? `${wedding.bride.nameHi || wedding.bride.name} और ${wedding.groom.nameHi || wedding.groom.name} के शुभ विवाह में आप सपरिवार सादर आमंत्रित हैं।\n\nनिमंत्रण और सभी कार्यक्रम: ${url}${open ? "\n\nकृपया लिंक पर जवाब दें, ताकि हम तैयारी कर सकें।" : ""}`
    : `You and your family are warmly invited to the wedding of ${coupleName(wedding)}.\n\nThe invitation and all the functions: ${url}${open ? "\n\nPlease reply on the link so we can plan the arrangements." : ""}`;
  const file = `${wedding.slug}-qr`;

  function svgString() {
    const svg = qrRef.current?.querySelector("svg");
    if (!svg) return null;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    // a whole number of pixels per QR module, so the PNG has no seams between squares
    const n = Number(clone.getAttribute("viewBox")?.split(/\s+/)[2]) || 41;
    const px = n * Math.ceil(1024 / n);
    clone.setAttribute("width", String(px));
    clone.setAttribute("height", String(px));
    clone.setAttribute("shape-rendering", "crispEdges");
    clone.querySelector("title")?.remove();
    return { svg: new XMLSerializer().serializeToString(clone), px };
  }
  function save(href: string, name: string) {
    const a = Object.assign(document.createElement("a"), { href, download: name });
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  function downloadSvg() {
    const s = svgString();
    if (!s) return;
    const href = URL.createObjectURL(new Blob([s.svg], { type: "image/svg+xml" }));
    save(href, `${file}.svg`);
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  }
  function downloadPng() {
    const s = svgString();
    if (!s) return;
    const img = new Image();
    const src = URL.createObjectURL(new Blob([s.svg], { type: "image/svg+xml" }));
    const px = s.px;
    img.onload = () => {
      const c = Object.assign(document.createElement("canvas"), { width: px, height: px });
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, px, px);
      ctx.drawImage(img, 0, 0, px, px);
      URL.revokeObjectURL(src);
      save(c.toDataURL("image/png"), `${file}.png`);
    };
    img.onerror = () => {
      URL.revokeObjectURL(src);
      toast("Couldn't make the picture. Try the SVG instead.", "error");
    };
    img.src = src;
  }

  return (
    <section className="panel p-4 sm:p-5" aria-labelledby="general-link-title">
      <h2 id="general-link-title" className="section-title">
        One link for family groups
      </h2>
      <p className="mt-1 text-sm text-ink-2">
        {open ? "Anyone with this link can see the invitation and reply. They are added to your list as they reply." : "Shows the invitation to anyone. Replies come from each family's personal link."}
      </p>
      <div className="mt-3 flex items-center gap-2 rounded-md bg-sunk px-3 py-2">
        <code className="min-w-0 flex-1 truncate text-sm text-ink-2">{url.replace(/^https?:\/\//, "")}</code>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" className="btn-ghost" onClick={async () => ((await copyText(url)) ? toast("Link copied") : toast("Couldn't copy. Long-press the link instead.", "error"))}>
          Copy link
        </button>
        <a href={whatsapp(text)} target="_blank" rel="noreferrer" className="btn-whatsapp">
          Share on WhatsApp
        </a>
      </div>

      {open ? (
        <div className="mt-5 border-t border-line pt-4">
          <h3 className="font-semibold">QR code for printed cards</h3>
          <p className="mt-0.5 text-sm text-ink-2">Guests scan it with their phone camera to open the invitation and reply.</p>
          <div ref={qrRef} className="mx-auto mt-3 w-fit rounded-lg border border-line bg-white p-3">
            <QRCodeSVG value={url} size={168} level="M" marginSize={2} fgColor="#1f1a17" bgColor="#ffffff" title={`QR code for ${url}`} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" className="btn-ghost" onClick={downloadPng}>
              Download PNG
            </button>
            <button type="button" className="btn-ghost" onClick={downloadSvg}>
              Download SVG
            </button>
          </div>
          <p className="hint text-center">SVG stays sharp at any size; give it to your printer.</p>
        </div>
      ) : (
        <p className="mt-4 border-t border-line pt-3 text-sm text-ink-3">
          Want guests to reply from this link, or a QR code for printed cards? Turn on open replies in{" "}
          <Link href={`/app/w/${wedding._id}/invite`} className="font-semibold text-kumkum underline-offset-2 hover:underline">
            Invitation settings
          </Link>
          .
        </p>
      )}
    </section>
  );
}
