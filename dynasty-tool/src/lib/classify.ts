// Team-Status-Heuristik v1 ("Contender" / "Rebuild" / "Middle").
//
// Bewusst einfach gehalten und als eigene Funktion isoliert, damit sie in
// Phase 4 (siehe Projektbeschreibung) durch ein differenzierteres Modell
// ersetzt werden kann, ohne den Rest der App anzufassen.
//
// Signale:
//  1) Aktuelle Saison-Bilanz (Win%) - nur relevant, wenn schon genug
//     Spiele gelaufen sind. Direkt nach dem Draft / vor Saisonstart (z.B.
//     August) sind alle Teams 0-0-0, das Signal ist dann wertlos.
//  2) Durchschnittsalter des Kaders - je jünger, desto eher "Rebuild",
//     je älter, desto eher "Contender" (Win-now-Kader).
//
// Draft-Pick-Kapital (wer hat wie viele künftige Picks) fließt bewusst
// NICHT in Phase 1 ein - das gehört inhaltlich zur Strategieplanung
// (Phase 3) und würde hier nur unnötige Komplexität ohne Testmöglichkeit
// einbauen.

export type TeamStatus = "contender" | "middle" | "rebuild";

export type TeamClassification = {
  status: TeamStatus;
  /** 0 (klarer Rebuild) bis 1 (klarer Contender) */
  score: number;
  avgAge: number | null;
  basis: "record+age" | "age-only" | "unknown";
};

const MIN_GAMES_FOR_RECORD_SIGNAL = 3;

// Grenzwerte für die Altersskala: typische Range für Startspieler-Alter
// in Dynasty-Ligen. Jünger als ~23 -> maximal "jung", älter als ~28.5 ->
// maximal "alt". Dazwischen linear interpoliert.
const YOUNG_AGE = 23;
const OLD_AGE = 28.5;

function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0.5;
  return Math.min(1, Math.max(0, value));
}

/** 0 = sehr junger Kader, 1 = sehr alter Kader. */
function ageToOldness(avgAge: number): number {
  return clamp01((avgAge - YOUNG_AGE) / (OLD_AGE - YOUNG_AGE));
}

export function classifyTeam(params: {
  wins: number;
  losses: number;
  ties: number;
  avgAge: number | null;
}): TeamClassification {
  const { wins, losses, ties, avgAge } = params;
  const gamesPlayed = wins + losses + ties;

  if (avgAge === null) {
    // Kaderalter unbekannt (z.B. weil die Spieler-Datenbank nicht
    // geladen werden konnte) - dann können wir nichts Verlässliches
    // sagen.
    return { status: "middle", score: 0.5, avgAge: null, basis: "unknown" };
  }

  const oldness = ageToOldness(avgAge); // 0..1, contender-artig bei hohen Werten

  let score: number;
  let basis: TeamClassification["basis"];

  if (gamesPlayed >= MIN_GAMES_FOR_RECORD_SIGNAL) {
    const winPct = wins / gamesPlayed;
    score = 0.55 * winPct + 0.45 * oldness;
    basis = "record+age";
  } else {
    score = oldness;
    basis = "age-only";
  }

  let status: TeamStatus;
  if (score >= 0.62) status = "contender";
  else if (score <= 0.38) status = "rebuild";
  else status = "middle";

  return { status, score: clamp01(score), avgAge, basis };
}

export function averageAge(
  playerIds: string[],
  players: Record<string, { age?: number | null }>
): number | null {
  const ages = playerIds
    .map((id) => players[id]?.age)
    .filter((age): age is number => typeof age === "number" && age > 0);

  if (ages.length === 0) return null;

  const sum = ages.reduce((total, age) => total + age, 0);
  return sum / ages.length;
}
