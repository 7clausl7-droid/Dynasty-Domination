"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = username.trim();
    if (!trimmed) return;
    setSubmitting(true);
    router.push(`/leagues/${encodeURIComponent(trimmed)}`);
  }

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
          Dein Dynasty-Kader, klar eingeordnet.
        </h1>
        <p className="max-w-2xl text-slate-400">
          Verbinde deinen Sleeper-Account, um alle deine Ligen zu sehen. Kein
          Account, keine Kosten - wir lesen nur öffentliche Daten von
          Sleeper.
        </p>
      </section>

      <form
        onSubmit={handleSubmit}
        className="flex max-w-md flex-col gap-3 sm:flex-row"
      >
        <input
          type="text"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="Sleeper-Username"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={submitting || username.trim().length === 0}
          className="rounded-lg bg-emerald-600 px-5 py-3 font-medium text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Ligen anzeigen
        </button>
      </form>

      <section className="grid gap-4 sm:grid-cols-3">
        <FeatureCard
          title="Liga-Übersicht"
          description="Sieh auf einen Blick, welches Team in deiner Liga Contender, Rebuilder oder dazwischen ist."
        />
        <FeatureCard
          title="Trade Calculator"
          description="Trades, die für beide Seiten wirklich Sinn ergeben - nicht nur punktgleich, sondern kontextbezogen."
        />
        <FeatureCard
          title="Strategieplanung"
          description="Langfristige Kaderplanung: Timing, Draft-Kapital und Kaderlücken im Blick."
        />
      </section>
    </div>
  );
}

function FeatureCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
      <h2 className="mb-2 font-semibold text-slate-100">{title}</h2>
      <p className="text-sm text-slate-400">{description}</p>
    </div>
  );
}
