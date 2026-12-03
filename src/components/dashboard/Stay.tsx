"use client";

import { useMemo, useState } from "react";
import { api, type ApiError, type Guest, type Room, type Summary } from "@/lib/api";
import { dateLong, plural, time } from "@/lib/format";
import { useWedding } from "@/components/host/WeddingContext";
import { useToast } from "@/components/Toast";
import { istDay, MODES, parseRoomLabels, partySize, telHref, useApi } from "./data";
import { CsvButton, Empty, LoadError, SectionHead, StatTile, TilesSkeleton } from "./ui";

type Arrival = Summary["arrivals"][number];

/* Arrivals (who reaches when, who needs a pickup from the station) and rooms (who sleeps where). */
export function Stay() {
  const { wedding } = useWedding();
  const id = wedding._id;
  const summary = useApi<Summary>(`/api/weddings/${id}/summary`);
  const guests = useApi<{ items: Guest[] }>(`/api/weddings/${id}/guests`);
  const rooms = useApi<{ items: Room[] }>(`/api/weddings/${id}/rooms`);
  const refresh = () => Promise.all([summary.reload(), guests.reload(), rooms.reload()]);

  if (summary.error) return <LoadError message={summary.error} retry={summary.reload} />;
  const s = summary.data;

  return (
    <div className="space-y-10">
      <Arrivals s={s} guests={guests.data?.items ?? null} rooms={rooms.data?.items ?? null} />
      <Rooms s={s} guests={guests.data?.items ?? null} rooms={rooms.data?.items ?? null} roomsError={rooms.error} refresh={refresh} />
    </div>
  );
}

/* ---------------- arrivals ---------------- */
function Arrivals({ s, guests, rooms }: { s: Summary | null; guests: Guest[] | null; rooms: Room[] | null }) {
  const { wedding } = useWedding();
  const [pickupsOnly, setPickupsOnly] = useState(false);

  const roomOf = useMemo(() => {
    const byId = new Map((rooms ?? []).map((r) => [r._id, r]));
    return new Map((guests ?? []).filter((g) => g.room).map((g) => [g._id, byId.get(g.room!)]));
  }, [guests, rooms]);

  const days = useMemo(() => {
    const list = (s?.arrivals ?? []).filter((a) => !pickupsOnly || a.pickup);
    const groups = new Map<string, Arrival[]>();
    for (const a of list) {
      const k = a.at ? istDay(a.at) : "unknown";
      groups.set(k, [...(groups.get(k) ?? []), a]);
    }
    return [...groups.entries()].sort(([a], [b]) => (a === "unknown" ? 1 : b === "unknown" ? -1 : a.localeCompare(b)));
  }, [s, pickupsOnly]);

  const people = s?.arrivals.reduce((n, a) => n + a.people, 0) ?? 0;

  return (
    <section aria-labelledby="arr-h">
      <SectionHead
        id="arr-h"
        title="Arrivals"
        sub="From families' replies. Times are in IST."
        action={<CsvButton weddingId={wedding._id} type="arrivals" filename={`${wedding.slug}-arrivals.csv`} label="Export arrivals" />}
      />
      {!s ? (
        <TilesSkeleton />
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile label="Families arriving" value={s.arrivals.length} sub="who told you how they're coming" />
          <StatTile label="People arriving" value={people} />
          <StatTile label="Pickups needed" value={s.pickups} sub="from the station or airport" />
          <StatTile label="Asked for a stay" value={s.stay.requests} sub={s.stay.unassigned.length ? `${s.stay.unassigned.length} still need a room` : "All have rooms"} />
        </div>
      )}

      {s && s.arrivals.length > 0 && (
        <div className="mt-5 segmented" role="group" aria-label="Show">
          <button type="button" className="seg" aria-pressed={!pickupsOnly} onClick={() => setPickupsOnly(false)}>
            All arrivals <span className="text-ink-3">{s.arrivals.length}</span>
          </button>
          <button type="button" className="seg" aria-pressed={pickupsOnly} onClick={() => setPickupsOnly(true)}>
            Pickups <span className="text-ink-3">{s.pickups}</span>
          </button>
        </div>
      )}

      {!s ? (
        <div className="mt-5 space-y-3">
          <div className="skeleton h-6 w-48" />
          <div className="skeleton h-20" />
          <div className="skeleton h-20" />
        </div>
      ) : s.arrivals.length === 0 ? (
        <div className="mt-5">
          <Empty title="No arrival details yet">Families who are coming from outside can tell you their train, flight or time when they reply. They&rsquo;ll be listed here by day.</Empty>
        </div>
      ) : days.length === 0 ? (
        <p className="mt-5 rounded-md bg-sunk px-4 py-3 text-sm text-ink-2">No one has asked for a pickup.</p>
      ) : (
        <div className="mt-5 space-y-6" aria-live="polite">
          {days.map(([day, list]) => (
            <div key={day}>
              <h3 className="flex flex-wrap items-baseline justify-between gap-x-3 border-b border-line-strong pb-1.5">
                <span className="font-semibold text-ink">{day === "unknown" ? "Day not given" : dateLong(list[0].at!)}</span>
                <span className="text-sm text-ink-3">
                  {plural(list.reduce((n, a) => n + a.people, 0), "person", "people")}
                  {list.some((a) => a.pickup) ? ` · ${plural(list.filter((a) => a.pickup).length, "pickup")}` : ""}
                </span>
              </h3>
              <ul className="divide-y divide-line">
                {list.map((a) => (
                  <ArrivalRow key={a._id} a={a} room={roomOf.get(a._id)} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function ArrivalRow({ a, room }: { a: Arrival; room?: Room }) {
  const how = [a.mode ? MODES[a.mode] ?? a.mode : null, a.detail].filter(Boolean).join(" · ");
  return (
    <li className="grid grid-cols-[4.25rem_1fr_auto] items-start gap-x-3 py-3 sm:grid-cols-[5.5rem_1fr_auto]">
      <span className="num pt-0.5 text-[1.05rem] font-semibold text-ink">{a.at ? time(a.at) : "—"}</span>
      <div className="min-w-0">
        <p className="font-semibold text-ink">
          {a.name} <span className="font-normal text-ink-2">· {plural(a.people, "person", "people")}</span>
        </p>
        <p className="text-sm text-ink-2">
          {how || "How not said"}
          {a.from ? ` from ${a.from}` : ""}
        </p>
        <p className="mt-1 flex flex-wrap gap-1.5">
          {a.pickup && <span className="badge bg-gold-soft text-gold-ink">Pickup needed</span>}
          {room && <span className="badge">{`${room.place}, ${room.label}`}</span>}
        </p>
      </div>
      {a.phone ? (
        <a href={telHref(a.phone)} className="btn-ghost size-10 shrink-0 px-0 sm:w-auto sm:px-3" aria-label={`Call ${a.name}`}>
          <svg aria-hidden viewBox="0 0 20 20" className="size-4" fill="currentColor">
            <path d="M6.6 2.5c.4 0 .8.3.9.7l.8 2.8c.1.4 0 .8-.3 1l-1.3 1.1a10 10 0 0 0 5.2 5.2l1.1-1.3c.3-.3.7-.4 1-.3l2.8.8c.4.1.7.5.7.9v2.4c0 .6-.5 1.1-1.1 1.1A14.4 14.4 0 0 1 2.5 3.6c0-.6.5-1.1 1.1-1.1z" />
          </svg>
          <span className="hidden sm:inline">Call</span>
        </a>
      ) : (
        <span />
      )}
    </li>
  );
}

/* ---------------- rooms ---------------- */
function Rooms({ s, guests, rooms, roomsError, refresh }: { s: Summary | null; guests: Guest[] | null; rooms: Room[] | null; roomsError: string | null; refresh: () => Promise<unknown> }) {
  const [adding, setAdding] = useState(false);
  const sizeOf = useMemo(() => new Map((guests ?? []).map((g) => [g._id, partySize(g)])), [guests]);
  const byPlace = useMemo(() => {
    const m = new Map<string, Room[]>();
    for (const r of rooms ?? []) m.set(r.place, [...(m.get(r.place) ?? []), r]);
    for (const list of m.values()) list.sort((a, b) => a.label.localeCompare(b.label, "en", { numeric: true }));
    return [...m.entries()];
  }, [rooms]);
  const placed = (rooms ?? []).reduce((n, r) => n + r.guests.reduce((k, g) => k + (sizeOf.get(g._id) ?? 1), 0), 0);
  const beds = (rooms ?? []).reduce((n, r) => n + r.beds, 0);

  return (
    <section aria-labelledby="rooms-h" id="rooms" className="scroll-mt-20">
      <SectionHead
        id="rooms-h"
        title="Rooms"
        sub={rooms ? `${plural(rooms.length, "room")} · ${plural(beds, "bed")} · ${plural(placed, "person", "people")} placed` : "Hotel rooms and rooms at home, and who stays where."}
        action={
          <button type="button" className="btn-primary" aria-expanded={adding} onClick={() => setAdding((x) => !x)}>
            {adding ? "Close" : "Add rooms"}
          </button>
        }
      />
      {adding && <AddRooms places={byPlace.map(([p]) => p)} onDone={async () => {
        await refresh();
        setAdding(false);
      }} />}

      {roomsError && <LoadError message={roomsError} />}
      {s && rooms && <Waiting s={s} rooms={rooms} sizeOf={sizeOf} refresh={refresh} />}

      {!rooms ? (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="skeleton h-40" />
          <div className="skeleton h-40" />
        </div>
      ) : rooms.length === 0 ? (
        !adding && (
          <div className="mt-4">
            <Empty title="No rooms yet" action={<button type="button" className="btn-kumkum" onClick={() => setAdding(true)}>Add rooms</button>}>
              Add the hotel block or the rooms at home, then give each family who asked for a stay a room.
            </Empty>
          </div>
        )
      ) : (
        <div className="mt-5 space-y-6">
          {byPlace.map(([place, list]) => (
            <div key={place}>
              <h3 className="flex flex-wrap items-baseline justify-between gap-x-3 border-b border-line-strong pb-1.5">
                <span className="font-semibold text-ink">{place}</span>
                <span className="text-sm text-ink-3">
                  {plural(list.length, "room")} · {plural(list.reduce((n, r) => n + r.beds, 0), "bed")}
                </span>
              </h3>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((r) => (
                  <RoomCard key={r._id} room={r} sizeOf={sizeOf} places={byPlace.map(([p]) => p)} refresh={refresh} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function AddRooms({ places, onDone }: { places: string[]; onDone: () => Promise<void> }) {
  const { wedding } = useWedding();
  const toast = useToast();
  const [place, setPlace] = useState(places[0] ?? "");
  const [labels, setLabels] = useState("");
  const [beds, setBeds] = useState("2");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const parsed = parseRoomLabels(labels);
  const bedsN = Math.min(20, Math.max(1, Number(beds) || 0));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!place.trim()) return toast("Where are these rooms? Add the hotel or house name.", "error");
    if (!parsed.length) return toast("Add the room numbers, like 201-210.", "error");
    if (parsed.length > 200) return toast("That's more than 200 rooms. Add them in smaller blocks.", "error");
    setBusy(true);
    try {
      const r = await api<{ added: number }>(`/api/weddings/${wedding._id}/rooms`, { body: { rooms: parsed.map((label) => ({ place: place.trim(), label, beds: bedsN, note: note.trim() || undefined })) } });
      toast(`${plural(r.added, "room")} added at ${place.trim()}`);
      setLabels("");
      await onDone();
    } catch (err) {
      toast((err as ApiError).message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="panel mb-5 p-4 sm:p-5" aria-label="Add rooms">
      <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr_6rem]">
        <div>
          <label className="label" htmlFor="room-place">
            Place
          </label>
          <input id="room-place" className="field" list="room-places" value={place} onChange={(e) => setPlace(e.target.value)} placeholder="Hotel Clarks Inn" maxLength={80} required />
          <datalist id="room-places">
            {places.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
        </div>
        <div>
          <label className="label" htmlFor="room-labels">
            Rooms
          </label>
          <input id="room-labels" className="field" value={labels} onChange={(e) => setLabels(e.target.value)} placeholder="201-210" aria-describedby="room-labels-hint" required />
          <p id="room-labels-hint" className="hint">
            A range (201-210) or a list (Upstairs, Guest room)
          </p>
        </div>
        <div>
          <label className="label" htmlFor="room-beds">
            Beds each
          </label>
          <input id="room-beds" className="field" type="number" inputMode="numeric" min={1} max={20} value={beds} onChange={(e) => setBeds(e.target.value)} required />
        </div>
      </div>
      <div className="mt-4">
        <label className="label" htmlFor="room-note">
          Note <span className="font-normal text-ink-3">(optional)</span>
        </label>
        <input id="room-note" className="field" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Booked till 16 Feb, breakfast included" maxLength={120} />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-2" aria-live="polite">
          {parsed.length > 0 ? (
            <>
              Will add <b className="font-semibold text-ink">{plural(parsed.length, "room")}</b> with {plural(bedsN, "bed")} each:{" "}
              {parsed.length > 3 ? `${parsed[0]}, ${parsed[1]} … ${parsed[parsed.length - 1]}` : parsed.join(", ")}
            </>
          ) : (
            "Type the room numbers to see what will be added."
          )}
        </p>
        <button type="submit" className="btn-kumkum" disabled={busy || !parsed.length}>
          {busy ? "Adding…" : parsed.length > 1 ? `Add ${parsed.length} rooms` : "Add room"}
        </button>
      </div>
    </form>
  );
}

function Waiting({ s, rooms, sizeOf, refresh }: { s: Summary; rooms: Room[]; sizeOf: Map<string, number>; refresh: () => Promise<unknown> }) {
  const { wedding } = useWedding();
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  if (!s.stay.unassigned.length) return null;
  const used = (r: Room) => r.guests.reduce((k, g) => k + (sizeOf.get(g._id) ?? 1), 0);
  const places = [...new Set(rooms.map((r) => r.place))];

  async function assign(gid: string, name: string, rid: string) {
    if (!rid) return;
    setBusy(gid);
    try {
      await api(`/api/weddings/${wedding._id}/guests/${gid}`, { method: "PATCH", body: { room: rid } });
      const r = rooms.find((x) => x._id === rid);
      toast(`${name} → ${r ? `${r.place}, ${r.label}` : "room"}`);
      await refresh();
    } catch (err) {
      toast((err as ApiError).message, "error");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mt-2 rounded-lg border border-gold/50 bg-gold-soft/50 p-4 sm:p-5">
      <h3 className="font-semibold text-ink">Waiting for a room · {s.stay.unassigned.length}</h3>
      <p className="text-sm text-ink-2">These families asked for a stay. Pick a room for each.</p>
      <ul className="mt-3 space-y-3">
        {s.stay.unassigned.map((u) => (
          <li key={u._id} className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-md bg-card p-3">
            <div className="min-w-0 flex-1 basis-48">
              <p className="font-semibold text-ink">{u.name}</p>
              <p className="text-sm text-ink-2">
                {plural(sizeOf.get(u._id) ?? 1, "person", "people")} · asked for {plural(u.rooms, "room")}
                {u.nights ? ` · ${plural(u.nights, "night")}` : ""}
              </p>
            </div>
            {rooms.length ? (
              <div className="w-full sm:w-64">
                <label className="sr-only" htmlFor={`assign-${u._id}`}>
                  Room for {u.name}
                </label>
                <select id={`assign-${u._id}`} className="field" value="" disabled={busy === u._id} onChange={(e) => assign(u._id, u.name, e.target.value)}>
                  <option value="">{busy === u._id ? "Saving…" : "Give a room…"}</option>
                  {places.map((p) => (
                    <optgroup key={p} label={p}>
                      {rooms
                        .filter((r) => r.place === p)
                        .sort((a, b) => a.label.localeCompare(b.label, "en", { numeric: true }))
                        .map((r) => {
                          const free = r.beds - used(r);
                          return (
                            <option key={r._id} value={r._id}>
                              {r.label} · {free > 0 ? `${plural(free, "bed")} free` : free === 0 ? "full" : `over by ${-free}`}
                            </option>
                          );
                        })}
                    </optgroup>
                  ))}
                </select>
              </div>
            ) : (
              <span className="text-sm text-ink-3">Add rooms first</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function RoomCard({ room, sizeOf, places, refresh }: { room: Room; sizeOf: Map<string, number>; places: string[]; refresh: () => Promise<unknown> }) {
  const { wedding } = useWedding();
  const toast = useToast();
  const [mode, setMode] = useState<"view" | "edit" | "delete">("view");
  const [busy, setBusy] = useState<string | null>(null);
  const [form, setForm] = useState({ place: room.place, label: room.label, beds: String(room.beds), note: room.note ?? "" });
  const used = room.guests.reduce((k, g) => k + (sizeOf.get(g._id) ?? 1), 0);
  const over = used > room.beds;
  const base = `/api/weddings/${wedding._id}`;

  async function run(key: string, fn: () => Promise<unknown>, ok: string) {
    setBusy(key);
    try {
      await fn();
      toast(ok);
      await refresh();
      return true;
    } catch (err) {
      toast((err as ApiError).message, "error");
      return false;
    } finally {
      setBusy(null);
    }
  }

  if (mode === "edit")
    return (
      <li className="panel p-4">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const body = { place: form.place.trim(), label: form.label.trim(), beds: Math.min(20, Math.max(1, Number(form.beds) || 1)), note: form.note.trim() };
            if (await run("save", () => api(`${base}/rooms/${room._id}`, { method: "PATCH", body }), "Room saved")) setMode("view");
          }}
          className="space-y-3"
          aria-label={`Edit ${room.label}`}
        >
          <div>
            <label className="label" htmlFor={`rp-${room._id}`}>
              Place
            </label>
            <input id={`rp-${room._id}`} className="field" list={`rpl-${room._id}`} value={form.place} maxLength={80} required onChange={(e) => setForm({ ...form, place: e.target.value })} />
            <datalist id={`rpl-${room._id}`}>
              {places.map((p) => (
                <option key={p} value={p} />
              ))}
            </datalist>
          </div>
          <div className="grid grid-cols-[1fr_5.5rem] gap-3">
            <div>
              <label className="label" htmlFor={`rl-${room._id}`}>
                Room
              </label>
              <input id={`rl-${room._id}`} className="field" value={form.label} maxLength={40} required onChange={(e) => setForm({ ...form, label: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor={`rb-${room._id}`}>
                Beds
              </label>
              <input id={`rb-${room._id}`} className="field" type="number" inputMode="numeric" min={1} max={20} value={form.beds} required onChange={(e) => setForm({ ...form, beds: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label" htmlFor={`rn-${room._id}`}>
              Note
            </label>
            <input id={`rn-${room._id}`} className="field" value={form.note} maxLength={120} onChange={(e) => setForm({ ...form, note: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-quiet" onClick={() => setMode("view")}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={busy === "save"}>
              {busy === "save" ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </li>
    );

  return (
    <li className="panel flex flex-col p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-ink">{room.label}</p>
          {room.note && <p className="text-xs text-ink-3">{room.note}</p>}
        </div>
        <p className="num shrink-0 text-sm text-ink-2">
          <b className="font-semibold text-ink">{used}</b> / {plural(room.beds, "bed")}
        </p>
      </div>
      <div
        role="img"
        aria-label={`${used} people in ${room.beds} beds${over ? `, over by ${used - room.beds}` : ""}`}
        className="mt-2 flex h-2 gap-[2px] overflow-hidden rounded-full bg-sunk"
      >
        {used > 0 && <span className={`block h-full rounded-full ${over ? "bg-no" : "bg-mehendi"}`} style={{ width: `${Math.min(100, (used / room.beds) * 100)}%` }} />}
      </div>
      <p className="mt-1 text-xs text-ink-3">{over ? <span className="font-semibold text-no">Over by {plural(used - room.beds, "person", "people")}</span> : used === room.beds ? "Full" : used === 0 ? "Empty" : `${plural(room.beds - used, "bed")} free`}</p>

      {room.guests.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {room.guests.map((g) => (
            <li key={g._id} className="flex items-center justify-between gap-2 rounded-md bg-sunk py-1 pl-3 pr-1 text-sm">
              <span className="min-w-0 truncate text-ink">
                {g.name} <span className="text-ink-3">· {sizeOf.get(g._id) ?? 1}</span>
              </span>
              <button
                type="button"
                className="btn-quiet min-h-9 shrink-0 px-2 text-xs text-ink-2"
                disabled={busy === g._id}
                aria-label={`Move ${g.name} out of ${room.label}`}
                onClick={() => run(g._id, () => api(`${base}/guests/${g._id}`, { method: "PATCH", body: { room: null } }), `${g.name} moved out of ${room.label}`)}
              >
                {busy === g._id ? "…" : "Move out"}
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto pt-3">
        {mode === "delete" ? (
          <div className="rounded-md bg-no-soft p-3 text-sm" role="alert">
            <p className="text-ink">
              Delete {room.label}?{room.guests.length ? ` ${room.guests.length === 1 ? "The family in it goes" : "The families in it go"} back to waiting.` : ""}
            </p>
            <div className="mt-2 flex justify-end gap-2">
              <button type="button" className="btn-quiet" onClick={() => setMode("view")}>
                Keep it
              </button>
              <button
                type="button"
                className="btn bg-no text-white hover:bg-[#8f1e18]"
                disabled={busy === "delete"}
                onClick={() => run("delete", () => api(`${base}/rooms/${room._id}`, { method: "DELETE" }), `${room.label} deleted`)}
              >
                {busy === "delete" ? "Deleting…" : "Delete room"}
              </button>
            </div>
          </div>
        ) : (
          <div className="-mx-3 -mb-2 flex gap-1">
            <button type="button" className="btn-quiet text-ink-2" onClick={() => setMode("edit")} aria-label={`Edit ${room.place}, ${room.label}`}>
              Edit
            </button>
            <button type="button" className="btn-quiet text-ink-2" onClick={() => setMode("delete")} aria-label={`Delete ${room.place}, ${room.label}`}>
              Delete
            </button>
          </div>
        )}
      </div>
    </li>
  );
}
