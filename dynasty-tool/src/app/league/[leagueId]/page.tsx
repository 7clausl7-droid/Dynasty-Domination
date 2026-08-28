import Link from "next/link";
import {
  getAllPlayers,
  getLeague,
  getLeagueRosters,
  getLeagueUsers,
  type SleeperLeagueUser,
  type SleeperRoster,
} from "@/lib/sleeper";
import { averageAge, classifyTeam, type TeamStatus } from "@/lib/classify";

type Props = {
  params: Promise<{ leagueId: string }>;
};

const STATUS_LABEL: Record<TeamStatus, string> = {
  contender: "Contender",
  middle: "Mitte",
  rebuild: "Rebuild",
};

const STATUS_CLASSES: Record<TeamStatus, string> = {
  contender: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  middle: "bg-slate-500/15 text-slate-300 border-slate-500/30",
  rebuild: "bg-amber-500/15 text-amber-400 border-amber-500/30",
};

function teamName(rosterOwnerId: string | null, users: SleeperLeagueUser[]): string {
  if (!rosterOwnerId) return "Unbekanntes Team";
  const user = users.find((candidate) => candidate.user_id === rosterOwnerId);
  if (!user) return "Unbekanntes Team";
  return user.metadata?.team_name || user.display_name || "Unbekanntes Team";
}

export default async function LeagueOverviewPage({ params }: Props) {
  const { leagueId } = await params;

  const [league, rosters, leagueUsers, players] = await Promise.all([
    getLeague(leagueId),
    getLeagueRosters(leagueId),
    getLeagueUsers(leagueId),
    getAllPlayers(),
  ]);

  if (!league) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-slate-50">Liga nicht gefunden</h1>
        <p className="text-slate-400">
          Für die Liga-ID &bdquo;{leagueId}&ldquo; wurden keine Daten gefunden.
        </p>
        <Link href="/" className="text-emerald-400 hover:underline">
          Zurück zur Startseite
        </Link>
      </div>
    );
  }

  const rows = rosters
    .map((roster: SleeperRoster) => {
      const rosterPlayerIds = roster.players ?? [];
      const avgAge = averageAge(rosterPlayerIds, players);
      const classification = classifyTeam({
        wins: roster.settings?.wins ?? 0,
        losses: roster.settings?.losses ?? 0,
        ties: roster.settings?.ties ?? 0,
        avgAge,
      });

      return {
        rosterId: roster.roster_id,
        name: teamName(roster.owner_id, leagueUsers),
        wins: roster.settings?.wins ?? 0,
        losses: roster.settings?.losses ?? 0,
        ties: roster.settings?.ties ?? 0,
        playerCount: rosterPlayerIds.length,
        classification,
      };
    })
    .sort((a, b) => b.classification.score - a.classification.score);

  const anyAgeOnly = rows.some((row) => row.classification.basis === "age-only");
  const anyUnknown = rows.some((row) => row.classification.basis === "unknown");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <p className="text-sm text-slate-500">
          Saison {league.season} · {league.total_rosters} Teams
        </p>
        <h1 className="text-2xl font-bold text-slate-50">{league.name}</h1>
      </div>

      {(anyAgeOnly || anyUnknown) && (
        <p className="rounded-lg border border-slate-800 bg-slate-900/50 px-4 py-3 text-sm text-slate-400">
          {anyUnknown
            ? "Die Sleeper-Spielerdatenbank konnte gerade nicht geladen werden, daher fehlt bei einzelnen Teams das Kaderalter."
            : "Die Saison hat noch keine (oder zu wenige) Spiele - die Einordnung basiert aktuell nur auf dem Kaderalter, nicht auf der Bilanz."}
        </p>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-slate-900/70 text-slate-400">
            <tr>
              <th className="px-4 py-3 font-medium">Team</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Bilanz</th>
              <th className="px-4 py-3 font-medium">Ø Alter</th>
              <th className="px-4 py-3 font-medium">Spieler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {rows.map((row) => (
              <tr key={row.rosterId} className="text-slate-200">
                <td className="px-4 py-3 font-medium">{row.name}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${STATUS_CLASSES[row.classification.status]}`}
                  >
                    {STATUS_LABEL[row.classification.status]}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-400">
                  {row.wins}-{row.losses}
                  {row.ties > 0 ? `-${row.ties}` : ""}
                </td>
                <td className="px-4 py-3 text-slate-400">
                  {row.classification.avgAge
                    ? row.classification.avgAge.toFixed(1)
                    : "–"}
                </td>
                <td className="px-4 py-3 text-slate-400">{row.playerCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-600">
        Status-Einordnung ist eine erste Heuristik (v1) auf Basis von
        Saisonbilanz und Kaderalter und wird in einer späteren Ausbaustufe um
        weitere Faktoren ergänzt.
      </p>
    </div>
  );
}
