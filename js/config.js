// Firebase-Konfiguration (für Web-Apps nicht geheim – geschützt wird über die Firestore-Regeln)
export const firebaseConfig = {
  apiKey: "AIzaSyDjW2QjcaR98WIpyL2NtTMvoKfPX08NPww",
  authDomain: "silvester-a6f54.firebaseapp.com",
  projectId: "silvester-a6f54",
  storageBucket: "silvester-a6f54.firebasestorage.app",
  messagingSenderId: "810359344204",
  appId: "1:810359344204:web:743a9b9bf43fb9859af8e9"
};

// Wer die Spielleitung hat (sieht Start-Knopf, Punktevergabe, Aufdeckung)
export const HOST = "Martin";

// Mitternacht, ab der die geheimen Antworten aufgedeckt werden dürfen
export const MIDNIGHT = new Date(2027, 0, 1, 0, 0, 0);
