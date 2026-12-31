# Silvester-App 2026/27 – Projektwissen

Party-App für Silvester 2026/27 bei Annika & Micha. Spielleiter: Martin (`HOST` in `js/config.js`).

## Aufbau
- Statische Seite auf GitHub Pages (`main`, Root): `index.html`, `style.css`, `js/app.js` (UI), `js/store.js` (Firebase Firestore oder `?demo=1` lokal), `js/data.js` (Gäste, Spiele, Fragen, Quiz), `js/config.js` (Firebase-Konfig, Spielleiter, Mitternacht).
- `countdown.html`: eigenständige Countdown-Seite (bis 31.12. 18 Uhr, dann bis Mitternacht).
- Gemeinsame Daten: Firestore `rooms/{raumcode}` (Spielzustand) mit Sammlungen `players`, `answers`, `quiz`. Der Raumcode steht NICHT im Repo (öffentlich) – er kommt über den Link `?r=…` und steht nur in den Firestore-Regeln (Vorlage: `firestore.rules`).
- Testen ohne Datenbank: `?demo=1`, mehrere Personen mit `&as=Name`, Fernseher mit `&tv=1`.

## Festgelegt
- Gäste: Paare Marc & Nadine, Patze & Nati, Micha & Annika (Gastgeber), Martin & Anne. Kinder: Tom 12, Niklas 12, Charlotte 12, Laura ca. 10, Pauline 8, Marlene 5.
- 4 Zweierteams per Zufall: je ein Mann + eine Frau, nie das eigene Paar. Teams: Rakete (Pink), Wunderkerze (Gold), Knallbonbon (Türkis), Sternschnuppe (Violett).
- Kein Kinder-Countdown (Kinder sind dafür zu groß). Zeitplan: Spiel zwischen Vorspeise und Gulasch.
- Kinder nur punktuell: pro Kinderspiel wird jedem Team ein Kind zugelost, wer seltener dran war, kommt zuerst. Für Marlene Bild-Begriffe.
- Jeder Erwachsene meldet sich am eigenen Handy per Namen an. Geheime Fragen (8 „Wer am ehesten“, 5 offene) werden ab 0:00 aufgedeckt. Dinner-for-One-Quiz mit Antworten am Handy, Punkte automatisch.
- Punkte: MTWI-Sieger 3, Activity 1/Begriff, Quiz 1/richtige Antwort, Karaoke +2/−1, Wachsgießen 2, Wer bin ich 1, Aufdeckung 1/richtig geraten. Ein Joker pro Team verdoppelt ein Spiel.
- Menü: Vorspeise, Hauptgang Gulasch, Nachspeise, später Käseplatte (Details folgen von Martin).
- Design „Party unterm Feuerwerk“: Nachtblau #0B0F2E, Karten #16204F, Text #F3EEDF, Teamfarben #FF4D8D / #E9C46A / #5EE6D0 / #A78BFA; Schriften Playfair Display (Titel, Zahlen) und Outfit (Text). Keine Gala – jeder kommt, wie er mag. Druck auf weißem Grund.
- Designkonzept und Drucksachen (Menükarte, Plakat mit QR-Code, Team-Tischkarten) liegen im Claude-Design-Canvas „Silvester 2026/27 – Designkonzept“.

## Arbeitsweise
- Martin kommuniziert auf Deutsch und möchte direkte, praktische Antworten.
- Vor dem Abend: Spielleiter drückt im Tab „Uhr“ auf „Alles zurücksetzen“, um Testdaten zu löschen.
