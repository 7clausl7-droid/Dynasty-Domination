# Dynasty Tool (v1 – Liga- & Team-Analyse)

Kostenloses Dynasty-Fantasy-Football-Tool. Verbindet sich mit einer
öffentlichen Sleeper-Liga (nur Username nötig, kein Account, kein Login)
und zeigt für jedes Team eine erste Einordnung: Contender, Rebuild oder
Mitte – basierend auf Saisonbilanz und Kaderalter.

Das ist die erste von vier geplanten Ausbaustufen. Trade Calculator und
Strategieplanung folgen in den nächsten Schritten (siehe Projektbeschreibung
im Projekt-Wissen).

## Tech-Stack

- [Next.js 16](https://nextjs.org/) (App Router, TypeScript)
- [Tailwind CSS 4](https://tailwindcss.com/)
- Öffentliche [Sleeper API](https://docs.sleeper.com/) – keine Keys, keine
  Kosten
- Kein eigenes Datenbank-Backend, keine Nutzer-Accounts

## Live-Deployment (empfohlener Weg, ganz ohne Kommandozeile)

1. Kostenlosen Account auf [github.com](https://github.com) anlegen (falls
   noch nicht vorhanden).
2. Neues, leeres Repository erstellen (z. B. `dynasty-tool`).
3. Auf der Repo-Seite auf **Add file → Upload files** klicken und den
   kompletten Inhalt dieses Ordners hineinziehen (inkl. der `src`-Unterordner
   und der `.gitignore`-Datei). Commit bestätigen.
4. Kostenlosen Account auf [vercel.com](https://vercel.com) anlegen – am
   einfachsten per "Continue with GitHub".
5. In Vercel auf **Add New… → Project** klicken, das gerade erstellte
   Repository auswählen. Vercel erkennt Next.js automatisch – keine
   Einstellungen nötig. Auf **Deploy** klicken.
6. Nach 1–2 Minuten ist die App unter einer `*.vercel.app`-URL live. Jeder
   weitere Upload/Commit auf GitHub deployt automatisch neu.

Das läuft komplett im kostenlosen Vercel-Hobby-Tier.

## Lokal ausführen (optional, nur falls Node.js installiert ist)

```bash
npm install
npm run dev
```

Danach [http://localhost:3000](http://localhost:3000) öffnen.

> Hinweis: Der Code wurde in dieser Umgebung geschrieben, konnte hier aber
> nicht mit `npm install` / `npm run build` gegen echte Sleeper-Daten
> getestet werden (das Sandbox-Netzwerk hier lässt keine npm-Installationen
> zu). Der erste echte Build-/Laufzeit-Test passiert entweder beim
> Vercel-Deployment oder beim lokalen `npm run dev`. Falls dabei eine
> Fehlermeldung auftaucht: einfach den Fehlertext zurückmelden, dann wird das
> gezielt gefixt.

## Bekannte Einschränkungen v1

- Die Contender/Rebuild-Einordnung ist eine einfache Heuristik (Bilanz +
  Kaderalter). Kurz vor/nach Saisonstart, wenn noch kaum Spiele gelaufen
  sind, fließt nur das Kaderalter ein.
- Die komplette Sleeper-Spielerdatenbank (~5 MB) wird serverseitig alle 12h
  neu geladen, um Spieleralter zu ermitteln. Das ist für den Start
  ausreichend, aber ein Kandidat für spätere Optimierung (z. B. per Vercel
  Cron nur die benötigten Felder zwischenspeichern).
- Trade Calculator und Strategieplanung sind noch nicht enthalten (Phase 2/3).
