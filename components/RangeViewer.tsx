"use client";

import { useState } from "react";
import type { Action, Kind, Seat, Spot } from "@/lib/rangos";

const RANKS = "AKQJT98765432";
const SEATS: Seat[] = ["UTG", "MP", "CO", "BTN", "SB", "BB"];
const ACTIONS: Action[] = ["red", "green", "yellow", "blue", "gray"];
const TOTAL_COMBOS = 1326;

// Posición de cada asiento sobre el óvalo de la mesa (% del contenedor).
const SEAT_POS: Record<Seat, string> = {
  UTG: "left-[18%] top-[10%]",
  MP: "left-[82%] top-[10%]",
  CO: "left-[94%] top-[55%]",
  BTN: "left-[70%] top-[90%]",
  SB: "left-[30%] top-[90%]",
  BB: "left-[6%] top-[55%]",
};

const KINDS: { kind: Kind; label: string }[] = [
  { kind: "open", label: "Abrir" },
  { kind: "threebet", label: "3-bet" },
  { kind: "bb", label: "Defender BB" },
  { kind: "squeeze", label: "Squeeze" },
];

const CELL: Record<Action, string> = {
  red: "bg-red-500 text-white",
  green: "bg-green-500 text-zinc-950",
  yellow: "bg-yellow-400 text-zinc-950",
  blue: "bg-blue-500 text-white",
  gray: "bg-zinc-400 text-zinc-950",
};

const ACTION_LABELS: Record<Kind, Partial<Record<Action, string>>> = {
  open: {
    red: "4-bet y pagar el all-in",
    green: "4-bet y foldear ante el all-in",
    yellow: "Pagar el 3-bet",
    blue: "Foldear ante el 3-bet",
    gray: "Apertura marginal",
  },
  threebet: {
    red: "3-bet y 5-bet all-in",
    yellow: "3-bet y pagar el 4-bet",
    blue: "3-bet y foldear ante el 4-bet",
  },
  bb: {
    red: "3-bet y 5-bet all-in",
    yellow: "3-bet y pagar el 4-bet",
    green: "3-bet y foldear ante el 4-bet",
    blue: "Pagar la apertura",
  },
  squeeze: { red: "Hacer squeeze" },
};

const handAt = (row: number, col: number) => {
  if (row === col) return RANKS[row] + RANKS[col];
  return row < col ? `${RANKS[row]}${RANKS[col]}s` : `${RANKS[col]}${RANKS[row]}o`;
};

const combos = (hand: string) => (hand.length === 2 ? 6 : hand.endsWith("s") ? 4 : 12);

const percent = (hands: string[]) =>
  ((hands.reduce((sum, hand) => sum + combos(hand), 0) / TOTAL_COMBOS) * 100).toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const handsOf = (spot: Spot, action: Action) => spot.groups[action]?.split(" ") ?? [];

const isUnknown = (spot: Spot, hand: string) => spot.unknown?.split(" ").includes(hand) ?? false;

const UNKNOWN_CELL = "border border-dashed border-muted-foreground/50 text-muted-foreground/70";

const actionOf = (spot: Spot, hand: string) => ACTIONS.find((action) => handsOf(spot, action).includes(hand));

// Acepta "kjs", "KJ s", "JKs" o "10 9o" y devuelve las celdas que coinciden.
const matchHands = (query: string) => {
  const clean = query.toUpperCase().replace(/10/g, "T").replace(/[^AKQJT2-9SO]/g, "");
  const match = /^([AKQJT2-9])([AKQJT2-9])([SO])?$/.exec(clean);
  if (!match) return [];
  const [, a, b, suit] = match;
  const [high, low] = [a, b].sort((x, y) => RANKS.indexOf(x) - RANKS.indexOf(y));
  if (high === low) return [high + low];
  return suit ? [`${high}${low}${suit.toLowerCase()}`] : [`${high}${low}s`, `${high}${low}o`];
};

const chip = (active: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
    active
      ? "border-primary bg-primary/15 text-foreground"
      : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
  }`;

export function RangeViewer({ spots }: { spots: Spot[] }) {
  const [spotId, setSpotId] = useState(spots[0].id);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<string | null>(null);

  const spot = spots.find((s) => s.id === spotId) ?? spots[0];
  const siblings = spots.filter((s) => s.kind === spot.kind);
  const found = matchHands(query);
  const detail = found.length ? found : picked ? [picked] : [];
  const played = ACTIONS.flatMap((action) => handsOf(spot, action));

  const select = (next?: Spot) => {
    if (next) setSpotId(next.id);
  };

  const describe = (hand: string) => {
    const action = actionOf(spot, hand);
    if (action) return ACTION_LABELS[spot.kind][action];
    if (isUnknown(spot, hand)) return "Sin dato: la tabla original no muestra esta mano";
    return spot.kind === "squeeze" ? "No hacer squeeze" : "Fold";
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
      <section className="space-y-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Tipo de situación">
          {KINDS.map(({ kind, label }) => (
            <button
              key={kind}
              type="button"
              aria-pressed={spot.kind === kind}
              className={chip(spot.kind === kind)}
              onClick={() => select(spots.find((s) => s.kind === kind))}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative mx-auto h-44 w-full max-w-sm">
          <div className="absolute inset-x-[10%] inset-y-[16%] flex items-center justify-center rounded-[999px] border-4 border-emerald-900 bg-emerald-950/60 px-4 text-center text-sm font-semibold text-foreground/80">
            {spot.label}
          </div>
          {SEATS.map((seat) => {
            const target = siblings.find((s) => s.hero === seat);
            const isHero = spot.hero === seat;
            const isVillain = spot.villains.includes(seat);
            return (
              <button
                key={seat}
                type="button"
                disabled={!target}
                aria-pressed={isHero}
                title={isHero ? "Tu posición" : isVillain ? "Rival" : target ? `Ver ${seat}` : "Sin tabla"}
                onClick={() => !isHero && select(target)}
                className={`absolute flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors ${SEAT_POS[seat]} ${
                  isHero
                    ? "border-primary bg-primary text-primary-foreground"
                    : isVillain
                      ? "border-amber-400 bg-background text-amber-400"
                      : target
                        ? "border-border bg-card text-foreground hover:border-primary"
                        : "border-border bg-card text-muted-foreground/40"
                }`}
              >
                {seat}
              </button>
            );
          })}
        </div>
        <p className="text-center text-xs text-muted-foreground">
          <span className="text-primary">●</span> Vos&ensp;<span className="text-amber-400">●</span> Rival
        </p>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Situación">
          {siblings.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={s.id === spot.id}
              className={chip(s.id === spot.id)}
              onClick={() => select(s)}
            >
              {s.label}
              {s.variant && <span className="ml-1 text-xs opacity-70">· {s.variant}</span>}
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="hand" className="mb-1.5 block text-sm font-medium text-foreground">
            Buscá tu mano
          </label>
          <input
            id="hand"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ej.: KJs, 99, A5o"
            autoComplete="off"
            className="w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
          />
          <div aria-live="polite" className="mt-2 min-h-[3rem] space-y-1 text-sm">
            {detail.map((hand) => (
              <p key={hand}>
                <span className="font-bold text-foreground">{hand}</span>
                <span className="text-muted-foreground"> — {describe(hand)}</span>
              </p>
            ))}
            {!detail.length && (
              <p className="text-muted-foreground">
                {query ? "Escribí dos cartas, por ejemplo AKs." : "O tocá una celda de la grilla."}
              </p>
            )}
          </div>
        </div>
      </section>

      <section>
        <div className="grid grid-cols-[repeat(13,minmax(0,1fr))] gap-px sm:gap-0.5">
          {Array.from({ length: 13 }, (_, row) =>
            Array.from({ length: 13 }, (_, col) => {
              const hand = handAt(row, col);
              const action = actionOf(spot, hand);
              const highlighted = detail.includes(hand);
              return (
                <button
                  key={hand}
                  type="button"
                  aria-label={`${hand}: ${describe(hand)}`}
                  onClick={() => {
                    setQuery("");
                    setPicked(hand);
                  }}
                  className={`aspect-square rounded-sm text-[9px] font-semibold leading-none sm:text-xs ${
                    action ? CELL[action] : isUnknown(spot, hand) ? UNKNOWN_CELL : "bg-secondary/60 text-muted-foreground"
                  } ${highlighted ? "relative z-raised ring-2 ring-white" : found.length ? "opacity-30" : ""}`}
                >
                  {hand}
                </button>
              );
            }),
          )}
        </div>

        <ul className="mt-4 space-y-1.5 text-sm">
          {ACTIONS.filter((action) => spot.groups[action]).map((action) => (
            <li key={action} className="flex items-center gap-2">
              <span className={`h-3 w-3 shrink-0 rounded-sm ${CELL[action]}`} />
              <span className="text-foreground/80">{ACTION_LABELS[spot.kind][action]}</span>
              <span className="ml-auto tabular-nums text-muted-foreground">{percent(handsOf(spot, action))} %</span>
            </li>
          ))}
          {spot.unknown && (
            <li className="flex items-center gap-2">
              <span className={`h-3 w-3 shrink-0 rounded-sm ${UNKNOWN_CELL}`} />
              <span className="text-foreground/80">Sin dato: la tabla original está incompleta</span>
            </li>
          )}
          <li className="flex justify-between border-t border-border pt-2 font-semibold text-foreground">
            <span>Total de manos que se juegan</span>
            <span className="tabular-nums">{percent(played)} %</span>
          </li>
        </ul>
      </section>
    </div>
  );
}
