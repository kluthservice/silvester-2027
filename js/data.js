// ---------- Gäste ----------
// Paare: [Mann, Frau]
export const COUPLES = [
  ["Marc", "Nadine"],
  ["Patze", "Nati"],
  ["Micha", "Annika"],
  ["Martin", "Anne"],
];
export const ADULTS = COUPLES.flat().sort((a, b) => a.localeCompare(b, "de"));
export const KIDS = [
  { n: "Tom", age: 12 },
  { n: "Niklas", age: 12 },
  { n: "Charlotte", age: 12 },
  { n: "Laura", age: 10 },
  { n: "Pauline", age: 8 },
  { n: "Marlene", age: 5 },
];

// ---------- Teams ----------
export const TEAMS = [
  { id: "rakete", name: "Team Rakete", short: "Rakete", c: "#FF4D8D", tc: "#FFB3CD", bg: "rgba(255,77,141,.16)", on: "#fff" },
  { id: "wunderkerze", name: "Team Wunderkerze", short: "Wunderkerze", c: "#E9C46A", tc: "#F2D896", bg: "rgba(233,196,106,.16)", on: "#0B0F2E" },
  { id: "knallbonbon", name: "Team Knallbonbon", short: "Knallbonbon", c: "#5EE6D0", tc: "#9FF2E4", bg: "rgba(94,230,208,.14)", on: "#0B0F2E" },
  { id: "sternschnuppe", name: "Team Sternschnuppe", short: "Sternschnuppe", c: "#A78BFA", tc: "#CDBEFF", bg: "rgba(167,139,250,.18)", on: "#0B0F2E" },
];

// ---------- Ablauf ----------
export const PLAN = [
  { t: "18:00", h: "Ankommen, Willkommen & Anstoßen", d: "Kurze Begrüßung, Sekt und Kinderpunsch." },
  { t: "18:10", h: "Anmelden & Teams auslosen", d: "Jeder tippt am Handy auf seinen Namen, dann lost die App die Teams aus." },
  { t: "18:20", h: "Vorspeise", d: "Ganz in Ruhe. Die geheimen Fragen können ab jetzt beantwortet werden." },
  { t: "19:00", h: "Minute to Win It", d: "Ein-Minuten-Challenges mit Kinderrunden – währenddessen wird das Gulasch warm.", game: "mtwi" },
  { t: "19:40", h: "Hauptgang: Gulasch", d: "Guten Appetit!" },
  { t: "20:20", h: "Activity für alle", d: "Erklären, zeichnen, vorspielen – Groß und Klein gemischt.", game: "activity" },
  { t: "21:15", h: "Nachspeise", d: "Süßes Päuschen." },
  { t: "21:30", h: "Dinner for One", d: "Kult in Schwarz-Weiß. Gut aufpassen – gleich gibt’s Fragen!" },
  { t: "21:50", h: "Dinner-for-One-Quiz", d: "Jeder antwortet am eigenen Handy.", game: "quiz" },
  { t: "22:15", h: "Karaoke-Roulette", d: "Das Glücksrad wählt Sänger und Song.", game: "karaoke" },
  { t: "23:00", h: "Wachsgießen & Käseplatte", d: "Figuren gießen und deuten.", game: "wachs" },
  { t: "23:30", h: "Letzte Chance: geheime Fragen", d: "Wer noch nicht fertig ist – jetzt!", tab: "geheim" },
  { t: "23:50", h: "Countdown", d: "Gläser füllen, Uhr auf den Fernseher.", clock: "mitternacht" },
  { t: "00:00", h: "Prosit Neujahr!", d: "Raus zum Feuerwerk." },
  { t: "00:30", h: "Die große Aufdeckung", d: "Wer wurde gewählt? Wer hat was geschrieben?", tab: "geheim" },
  { t: "00:45", h: "Siegerehrung", d: "Welches Team holt den Silvester-Pokal?" },
];

// ---------- Spiele ----------
export const GAMES = {
  mtwi: { name: "Minute to Win It", kids: true, rule: "Jedes Team schickt eine Person. Wer die Challenge am besten schafft, holt 3 Punkte.", win: 3 },
  activity: { name: "Activity", kids: true, rule: "Ein Spieler zieht am eigenen Handy einen Begriff und erklärt, zeichnet oder spielt ihn vor. Das eigene Team rät: 1 Punkt pro erratenem Begriff.", win: 1 },
  quiz: { name: "Dinner-for-One-Quiz", kids: false, rule: "Jeder antwortet am eigenen Handy. Jede richtige Antwort bringt dem Team 1 Punkt.", win: 1 },
  karaoke: { name: "Karaoke-Roulette", kids: true, rule: "Das Rad wählt Sänger und Song. Gesungen = 2 Punkte, gekniffen = 1 Punkt Abzug.", win: 2 },
  wachs: { name: "Wachsgießen", kids: true, rule: "Alle gießen. Die Kinder küren die lustigste Deutung: 2 Punkte.", win: 2 },
  werbinich: { name: "Wer bin ich?", kids: true, rule: "Figur ziehen, auf einen Zettel schreiben, an die Stirn kleben. Nur Ja/Nein-Fragen. Wer zuerst errät, holt 1 Punkt.", win: 1 },
};
export const GAME_ORDER = ["mtwi", "activity", "quiz", "karaoke", "wachs", "werbinich"];

export const CHALLENGES = [
  { h: "Streichholz-Stuhl", m: "Stuhl, Streichholzschachtel", r: "Auf dem Stuhl sitzend, Hände hinter dem Rücken: die Schachtel mit dem Mund vom Boden aufheben. Nach jeder Runde wird die Schachtel kürzer." },
  { h: "Keks-Gesicht", m: "Butterkekse", r: "Keks auf die Stirn, Kopf in den Nacken – nur mit Grimassen bis in den Mund." },
  { h: "Becher-Pyramide", m: "10 Plastikbecher", r: "Pyramide 4-3-2-1 aufbauen und wieder zu einem Turm stapeln." },
  { h: "Pingpong-Hüpfer", m: "Tischtennisball, 3 Becher", r: "Ball einmal auf dem Tisch aufkommen lassen, sodass er im Becher landet. 3 Treffer." },
  { h: "Wackel-Popo", m: "Taschentuchbox, Gürtel, 6 Tischtennisbälle", r: "Box mit Bällen am Rücken festschnallen und nur durch Wackeln leeren." },
  { h: "Ballon-Jongleur", m: "Luftballons", r: "Kinder halten 2, Erwachsene 3 Ballons eine Minute lang in der Luft." },
  { h: "Smarties-Sauger", m: "Strohhalm, Schokolinsen, 2 Schalen", r: "Linsen mit dem Strohhalm ansaugen und umsetzen. Die meisten gewinnen." },
  { h: "Schokokuss ohne Hände", m: "Schokoküsse", r: "Hände auf den Rücken – wer zuerst aufgegessen hat, gewinnt." },
  { h: "Spaghetti-Fädler", m: "Spaghetti, 6 Penne", r: "Spaghetti im Mund, Penne vom Tisch auffädeln – ohne Hände." },
  { h: "Taschentuch-Zupfer", m: "Volle Taschentuchbox", r: "Mit einer Hand möglichst schnell alle Tücher einzeln herausziehen." },
];

export const WORDS_KIDS = ["Schneemann","Rakete","Pinguin","Zahnbürste","Pizza","Dinosaurier","Feuerwehr","Geburtstag","Fahrrad","Elefant","Zauberer","Regenbogen","Hubschrauber","Eis essen","Fußball","Hexe","Piratenschiff","Schildkröte","Wunderkerze","Schlitten","Kuchen backen","Zähne putzen","Trampolin","Einhorn","Banane","Roboter","Schwimmen","Gespenst","Känguru","Ritter","Affe","Ballerina","Löwe","Bagger","Weihnachtsmann","Hund","Katze","Pommes","Zelt","Schmetterling"];
export const WORDS_ADULTS = ["Neujahrsvorsatz","Fitnessstudio","Steuererklärung","Gulasch","Kater am Neujahrsmorgen","Elternabend","Homeoffice","Camping im Regen","Wohnwagen einparken","Stau","Zeitumstellung","Selfie-Stick","Schwiegermutter","Weinprobe","Kreuzfahrt","Schlagerparty","Sauna","Bausparvertrag","Grillmeister","Influencer","Zahnarzttermin","Glatteis","Mittagsschlaf","Junggesellenabschied","Fernbedienung suchen","Feuerwerk","Dinner for One","Tiramisu","Sicherheitskontrolle","Regal aufbauen","Hochzeitstanz","Wäscheberg","Stromausfall","Elterntaxi","Smartwatch","Parkplatzsuche","Rückenschmerzen","Lottogewinn","Wellness-Wochenende","Spülmaschine einräumen"];
// Für Kleine, die noch nicht lesen: Begriffe mit Bild-Symbol
export const WORDS_PICTURE = [["Hund","🐶"],["Katze","🐱"],["Elefant","🐘"],["Flugzeug","✈️"],["Auto","🚗"],["Fisch","🐟"],["Vogel","🐦"],["Hase","🐰"],["Schneemann","⛄"],["Rakete","🚀"],["Banane","🍌"],["Eis","🍦"],["Frosch","🐸"],["Affe","🐵"],["Ball","⚽"],["Zug","🚂"]];
export const MODES = ["Erklären", "Zeichnen", "Pantomime"];

export const SONGS = ["Atemlos durch die Nacht – Helene Fischer","Major Tom – Peter Schilling","Skandal im Sperrbezirk – Spider Murphy Gang","99 Luftballons – Nena","Ein Stern (der deinen Namen trägt) – DJ Ötzi & Nik P.","Hulapalu – Andreas Gabalier","Cordula Grün – Die Draufgänger","Bohemian Rhapsody – Queen","Dancing Queen – ABBA","Mamma Mia – ABBA","I Will Survive – Gloria Gaynor","Don't Stop Believin' – Journey","Sweet Caroline – Neil Diamond","Wellerman – Nathan Evans","Das rote Pferd – Markus Becker","Pippi Langstrumpf (Titellied)","Probier’s mal mit Gemütlichkeit (Dschungelbuch)","Let It Go (Die Eiskönigin)","Wannabe – Spice Girls","Griechischer Wein – Udo Jürgens","Westerland – Die Ärzte","Tage wie diese – Die Toten Hosen","YMCA – Village People"];

export const WACHS = [["Herz","Liebe und Zuneigung"],["Stern","Glück im neuen Jahr"],["Schiff oder Auto","Eine Reise steht an"],["Fisch","Glück und Erfolg"],["Schwein","Ganz viel Glück"],["Ring","Bindung, vielleicht ein Fest"],["Baum","Wachstum und neue Kraft"],["Krone","Erfolg im Beruf"],["Pilz","Gesundheit und langes Leben"],["Vogel","Gute Nachrichten"],["Hund","Treue Freundschaft"],["Berg","Ein Ziel, das du meisterst"],["Kugel","Das Glück rollt an"],["Schlange","Augen auf bei Entscheidungen"],["Zelt oder Wohnwagen","Viele Urlaubstage"],["Klumpen","Kreativität ist gefragt – deute selbst!"]];

export const WBI = ["Pippi Langstrumpf","Harry Potter","Albert Einstein","Spongebob","Elsa","Napoleon","Kleopatra","Der Weihnachtsmann","Sherlock Holmes","Biene Maja","Pumuckl","Mozart","Rotkäppchen","Darth Vader","Miss Sophie","James der Butler","Thomas Gottschalk","Heidi Klum","Michael Schumacher","Asterix","Mario","Der Grinch","Shrek","Robin Hood"];

// ---------- Geheime Fragen ----------
export const VQ = [
  { id: "v1", q: "Wer schläft heute als Erstes auf dem Sofa ein?" },
  { id: "v2", q: "Wer bricht seinen Neujahrsvorsatz zuerst?" },
  { id: "v3", q: "Wer überlebt eine Zombie-Apokalypse am längsten?" },
  { id: "v4", q: "Wer hat das peinlichste Foto auf dem Handy?" },
  { id: "v5", q: "Wer tanzt heute als Erstes auf dem Tisch?" },
  { id: "v6", q: "Wer würde bei „Wer wird Millionär?“ am weitesten kommen?" },
  { id: "v7", q: "Wer verläuft sich im Möbelhaus?" },
  { id: "v8", q: "Wer gewinnt im Lotto und erzählt es niemandem?" },
];
export const TQ = [
  { id: "t1", q: "Mein Highlight 2026 in einem Satz" },
  { id: "t2", q: "Was ich 2026 zum ersten Mal gemacht habe" },
  { id: "t3", q: "Mein Neujahrsvorsatz, den ich garantiert nicht einhalte" },
  { id: "t4", q: "Meine Prognose für 2027 über jemanden hier am Tisch" },
  { id: "t5", q: "Welcher Promi spielt mich im Film über mein Leben?" },
];

// ---------- Dinner for One ----------
export const DFO = [
  { q: "Den wievielten Geburtstag feiert Miss Sophie?", o: ["80.", "90.", "95.", "100."], a: 1, f: "Miss Sophie wird 90 – mit vier Freunden, die längst nicht mehr leben." },
  { q: "Wie heißt der Butler?", o: ["John", "Charles", "James", "Henry"], a: 2, f: "James spielt alle vier Gäste – und trinkt für jeden mit." },
  { q: "Worüber stolpert James immer wieder?", o: ["Eine Teppichkante", "Den Kopf eines Tigerfells", "Den Hund", "Ein Stuhlbein"], a: 1 },
  { q: "Wie viele Gäste sitzen (unsichtbar) mit am Tisch?", o: ["Drei", "Vier", "Fünf", "Sechs"], a: 1 },
  { q: "Welcher dieser Herren ist NICHT eingeladen?", o: ["Sir Toby", "Admiral von Schneider", "Lord Huntington", "Mr. Pommeroy"], a: 2, f: "Der vierte Gast heißt Mr. Winterbottom. Lord Huntington ist erfunden." },
  { q: "Was wird zur Suppe getrunken?", o: ["Sherry", "Portwein", "Whisky", "Champagner"], a: 0, f: "Zur Mulligatawny-Suppe gibt es Sherry." },
  { q: "Und was gibt’s zum Fisch?", o: ["Rotwein", "Bier", "Weißwein", "Sherry"], a: 2 },
  { q: "Was wird zum Hähnchen eingeschenkt?", o: ["Weißwein", "Champagner", "Rum", "Wasser"], a: 1 },
  { q: "Und zum Obst am Ende?", o: ["Portwein", "Likör", "Sekt", "Kaffee"], a: 0 },
  { q: "Was antwortet Miss Sophie auf „Same procedure as last year?“", o: ["„Same as always, my dear!“", "„Cheers, Sir Toby!“", "„The same procedure as every year, James!“", "„Happy New Year, James!“"], a: 2 },
  { q: "Wer spielt den Butler James?", o: ["Peter Frankenfeld", "Freddie Frinton", "Heinz Erhardt", "Rowan Atkinson"], a: 1, f: "Freddie Frinton spielt James, May Warden ist Miss Sophie." },
  { q: "In welchem Jahr hat der NDR die bekannte Fassung aufgezeichnet?", o: ["1953", "1963", "1973", "1983"], a: 1, f: "1963 in Hamburg – in Schwarz-Weiß und auf Englisch." },
  { q: "Was sagt James ganz am Ende?", o: ["„Good night, Miss Sophie!“", "„Cheerio!“", "„I’ll do my very best!“", "„Same procedure!“"], a: 2 },
];
