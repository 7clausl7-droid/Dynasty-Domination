import Link from "next/link";
import { getNflState, getUserByUsername, getUserLeagues } from "@/lib/sleeper";

type Props = {
  params: Promise<{ username: string }>;
};

export default async function LeaguesPage({ params }: Props) {
  const { username: rawUsername } = await params;
  const username = decodeURIComponent(rawUsername);

  const user = await getUserByUsername(username);

  if (!user) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-slate-50">
          Nutzer nicht gefunden
        </h1>
        <p className="text-slate-400">
          Für den Sleeper-Usernamen &bdquo;{username}&ldquo; wurden keine
          Daten gefunden. Bitte prüfe die Schreibweise.
        </p>
        <Link href="/" className="text-emerald-400 hover:underline">
          Zurück
        </Link>
      </div>
    );
  }

  const state = await getNflState();
  const season = state?.league_season ?? state?.season ?? String(new Date().getFullYear());
  const leagues = await getUserLeagues(user.user_id, season);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-sm text-slate-500">Angemeldet als</p>
        <h1 className="text-2xl font-bold text-slate-50">
          {user.display_name || user.username}
        </h1>
      </div>

      {leagues.length === 0 ? (
        <p className="text-slate-400">
          Für die Saison {season} wurden keine Ligen gefunden.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {leagues.map((league) => (
            <li key={league.league_id}>
              <Link
                href={`/league/${league.league_id}`}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/50 px-5 py-4 transition hover:border-emerald-600"
              >
                <div>
                  <p className="font-medium text-slate-100">{league.name}</p>
                  <p className="text-sm text-slate-500">
                    {league.total_rosters} Teams · Saison {league.season} ·{" "}
                    {league.status}
                  </p>
                </div>
                <span className="text-slate-500">&rarr;</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Link href="/" className="text-sm text-slate-500 hover:text-slate-300">
        Anderen Usernamen verwenden
      </Link>
    </div>
  );
}
