export type Seat = "UTG" | "MP" | "CO" | "BTN" | "SB" | "BB";
export type Kind = "open" | "threebet" | "bb" | "squeeze";
export type Action = "red" | "green" | "yellow" | "blue" | "gray";

export interface Spot {
  id: string;
  kind: Kind;
  hero?: Seat;
  villains: Seat[];
  label: string;
  variant?: string;
  /** Manos por color, separadas por espacios. Lo que no figura es fold. */
  groups: Partial<Record<Action, string>>;
}
