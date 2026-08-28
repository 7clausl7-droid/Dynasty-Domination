// Dünner Client für die öffentliche, unauthentifizierte Sleeper-API.
// Doku: https://docs.sleeper.com/
//
// Alle Requests laufen serverseitig (React Server Components / Route
// Handler), damit wir das riesige /players/nfl-JSON zentral cachen können
// statt es im Browser zu laden.

const BASE_URL = "https://api.sleeper.app/v1";

export type SleeperUser = {
  user_id: string;
  username: string;
  display_name: string;
  avatar: string | null;
};

export type SleeperLeague = {
  league_id: string;
  name: string;
  season: string;
  season_type: string;
  status: string;
  sport: string;
  total_rosters: number;
  avatar: string | null;
  previous_league_id: string | null;
  roster_positions: string[];
};

export type SleeperRosterSettings = {
  wins?: number;
  losses?: number;
  ties?: number;
  fpts?: number;
  fpts_against?: number;
};

export type SleeperRoster = {
  roster_id: number;
  owner_id: string | null;
  league_id: string;
  players: string[] | null;
  starters: string[] | null;
  reserve: string[] | null;
  settings: SleeperRosterSettings | null;
};

export type SleeperLeagueUser = {
  user_id: string;
  display_name: string;
  avatar: string | null;
  metadata: { team_name?: string } | null;
  is_owner?: boolean | null;
};

export type SleeperPlayer = {
  player_id: string;
  first_name?: string;
  last_name?: string;
  position?: string | null;
  team?: string | null;
  age?: number | null;
  years_exp?: number | null;
  fantasy_positions?: string[] | null;
};

export type SleeperState = {
  season: string;
  league_season: string;
  season_type: string;
  week: number;
  display_week: number;
};

async function sleeperGet<T>(path: string, revalidateSeconds: number): Promise<T | null> {
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      next: { revalidate: revalidateSeconds },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as T | null;
    return data;
  } catch {
    // Netzwerkfehler / Sleeper nicht erreichbar -> aufrufende Seite fängt
    // das ab und zeigt eine Fehlermeldung statt abzustürzen.
    return null;
  }
}

/** Aktueller NFL-Saisonstatus. Kurzlebiger Cache, ändert sich wöchentlich. */
export function getNflState(): Promise<SleeperState | null> {
  return sleeperGet<SleeperState>("/state/nfl", 3600);
}

/** Sleeper-User anhand des Usernamens. Liefert null, wenn unbekannt. */
export function getUserByUsername(username: string): Promise<SleeperUser | null> {
  const encoded = encodeURIComponent(username.trim());
  return sleeperGet<SleeperUser>(`/user/${encoded}`, 300);
}

/** Alle NFL-Dynasty-/Redraft-Ligen eines Users für eine Saison. */
export async function getUserLeagues(
  userId: string,
  season: string
): Promise<SleeperLeague[]> {
  const data = await sleeperGet<SleeperLeague[]>(
    `/user/${userId}/leagues/nfl/${season}`,
    300
  );
  return data ?? [];
}

export function getLeague(leagueId: string): Promise<SleeperLeague | null> {
  return sleeperGet<SleeperLeague>(`/league/${leagueId}`, 300);
}

export async function getLeagueRosters(leagueId: string): Promise<SleeperRoster[]> {
  const data = await sleeperGet<SleeperRoster[]>(`/league/${leagueId}/rosters`, 300);
  return data ?? [];
}

export async function getLeagueUsers(leagueId: string): Promise<SleeperLeagueUser[]> {
  const data = await sleeperGet<SleeperLeagueUser[]>(`/league/${leagueId}/users`, 300);
  return data ?? [];
}

/**
 * Komplette NFL-Spielerdatenbank (mehrere MB). Sleeper bittet ausdrücklich
 * darum, diesen Endpunkt nicht öfter als etwa 1x pro Tag abzurufen -
 * daher der lange Cache. Wird für Alters-/Positionsdaten benötigt, da es
 * keinen Einzel-Spieler-Endpunkt gibt.
 */
export async function getAllPlayers(): Promise<Record<string, SleeperPlayer>> {
  const data = await sleeperGet<Record<string, SleeperPlayer>>("/players/nfl", 43200);
  return data ?? {};
}
