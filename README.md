# Silvester 2026/27

Party-App für den Silvesterabend: Anmeldung per Name, Team-Auslosung, Spiele mit Timer und Punkten, geheime Fragen mit Aufdeckung um Mitternacht, Dinner-for-One-Quiz, Countdown und Siegerehrung.

- Läuft als statische Seite auf GitHub Pages, gemeinsame Daten in Firebase Firestore.
- Link für Gäste: `https://kluthservice.github.io/silvester-2027/?r=RAUMCODE`
- Fernseher: denselben Link mit `&tv=1` öffnen.
- Ausprobieren ohne Datenbank: `?demo=1` (speichert nur im eigenen Browser).

Inhalte (Gäste, Spiele, Fragen) stehen in `js/data.js`, die Spielleitung in `js/config.js`.
