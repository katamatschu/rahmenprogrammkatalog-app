# Rahmenprogrammkatalog (Version 1.3)

Dieses Repository enthält den bereinigten Rahmenprogrammkatalog inklusive Netlify-Backend-Anbindung für den Admin-Modus.

## Dateien im Projekt
* `deploy/index.html`: Das Frontend der Webanwendung.
* `deploy/data.js`: Der statische Katalog-Fallback (Stand: V1.2/1.3).
* `netlify/functions/`: Die gesicherten Backend-APIs für Live-Speicherung und Lesezugriff via Netlify Blobs.
* `netlify.toml` & `package.json`: Konfigurationsdateien für Netlify.

## Deployment via Netlify
1. Verbinde dieses Repository mit Netlify.
2. In den Netlify Site-Einstellungen, setze die Environment Variable `ADMIN_PASSWORD` auf ein sicheres Passwort.
3. Netlify baut die Anwendung vollautomatisch und nutzt `deploy/` als Publikationsordner.
