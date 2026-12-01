# Amsterdam Crew-Guide

Gemeinsamer Reiseplan (Fr–Mo) für die Crew. Alle mit Link können lesen, mit der Crew-PIN kann man Stopps, Spots und die Checkliste bearbeiten, abstimmen und kommentieren. Änderungen erscheinen bei allen nach ca. 5 Sekunden.

## Einrichtung auf Vercel (einmalig)

1. Auf vercel.com «Add New → Project» und dieses Repo importieren. Framework: «Other», keine Build-Einstellungen nötig. Deploy.
2. Im Projekt unter «Storage» → «Upstash for Redis» (Marketplace) hinzufügen, Free-Plan, mit dem Projekt verbinden. Die Zugangsdaten werden automatisch als Env-Variablen gesetzt.
3. Unter «Settings → Environment Variables» `CREW_PIN` mit eurer PIN anlegen.
4. Unter «Deployments» das letzte Deployment «Redeploy», damit die Variablen greifen.

Beim ersten Aufruf füllt sich die Datenbank automatisch mit dem Startplan (`api/_seed.js`).

## Aufbau

- `index.html`, `app.js`, `styles.css` – die Seite (Schriften, Leaflet & Chart.js lokal in `vendor/`, Icons: Lucide)
- `api/state.js` – Serverless-Funktion, speichert alle Einträge in Upstash Redis
- `api/_seed.js` – Startdaten in Versionen; neue Versionen werden einmalig nachgeladen und ändern nur Einträge, die noch nie bearbeitet wurden

Karte: Übersicht mit OpenStreetMap (Leaflet), angetippter Ort als eingebettete Google-Maps-Ansicht. Neue Orte werden über OpenStreetMap-Suche (Nominatim) verortet.

## Alles auf Startplan zurücksetzen

Achtung, löscht alle Änderungen, Votes und Kommentare:

```bash
curl -X POST https://DEINE-URL.vercel.app/api/state -H "x-crew-pin: DEINE_PIN" -H "Content-Type: application/json" -d '{"op":"reset"}'
```
