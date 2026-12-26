# QA-Gate-Report

Domain: `new.teakoboo.at`

Blocker: 2 · Warnungen: 16 · Manuell prüfen: 10

## Schnell selbst prüfen

- [MANUELL PRÜFEN] **Logo-Link zur Startseite prüfen** — Logo oben anklicken und prüfen, ob es zur Startseite führt.
- [MANUELL PRÜFEN] **HSTS-Preload-Signal** — Preload nur setzen, wenn alle Subdomains dauerhaft HTTPS können; sonst Sperr-Risiko.
- [MANUELL PRÜFEN] **COEP falsch/fehlt** — Nur aktivieren, wenn alle eingebetteten Ressourcen/Cross-Origin-Abhängigkeiten getestet wurden.
- [MANUELL PRÜFEN] **CORP falsch/fehlt** — Nur aktivieren, wenn alle eingebetteten Ressourcen/Cross-Origin-Abhängigkeiten getestet wurden.
- [MANUELL PRÜFEN] **Cookie teakoboo_session** — Prüfen, ob die Seite wirklich Cookies setzen muss; fehlendes Set-Cookie ist oft unkritisch.
- [MANUELL PRÜFEN] **Rate-Limit-Signale** — API/Forms manuell mit wenigen schnellen Requests testen; Header können fehlen, obwohl Limits aktiv sind.
- [MANUELL PRÜFEN] **Tooling: cryptography nicht verfügbar** — Optionales Tooling lokal installieren und Check erneut laufen lassen.
- [MANUELL PRÜFEN] **/privacy nicht erreichbar** — Kurz manuell im Browser prüfen (Kontext kann vom Scanner abweichen).

## Top-Blocker

- **axe: Elements must meet minimum color contrast ratio thresholds** — Elements must meet minimum color contrast ratio thresholds | URL: https://new.teakoboo.at/ | Selector: article:nth-child(1) > .tk-pcard-body > .is-order.tk-pcard-stock | article:nth-child(2) > .tk-pcard-body > .is-order.tk-pcard-stock | article:nth-child(3) > .tk-pcard-body > .is-order.tk-pcard-stock
- **axe: Elements must have their visible text as part of their accessible name** — Elements must have their visible text as part of their accessible name | URL: https://new.teakoboo.at/ | Selector: div[aria-label="Elisabeth K.: Bewertung lesen"] | div[aria-label="Constanze P.: Bewertung lesen"] | div[aria-label="Sany V.: Bewertung lesen"]

## Top-Warnungen

- [MANUELL PRÜFEN] **Logo-Link zur Startseite prüfen** — Logo/Header-Link zeigt nicht klar auf Startseite (href='tel:+436604792669').
- **Skip-Link fehlt** — Kein Skip-to-content-Link als früher Fokus-Anker erkannt.
- **Kleine Touch-Targets** — Sichtbare interaktive Elemente <24px: a 101x19, a 101x19, a 101x19, a 101x19, a 101x19, a 101x19 (Viewport 375x812).
- [MANUELL PRÜFEN] **HSTS-Preload-Signal** — HSTS gesetzt, aber nicht preload-tauglich (fehlend: includeSubDomains, preload).
- [MANUELL PRÜFEN] **COEP falsch/fehlt** — aktuell: fehlt