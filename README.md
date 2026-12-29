# Predictive Maintenance Learning Lab

**Mahmud Ibrahim · Technikportfolio · Mechatronik / Automatisierung**

Eine interaktive Lernsimulation: Motormesswerte verstehen, eine Modellwarnung erklären und eine eigene Diagnose prüfen. Entwickelt mit KI-Unterstützung als Lernprojekt, nicht als zertifiziertes Produkt.

## Was unterscheidet dieses Projekt?

- Vier synthetische Szenarien: Normalbetrieb, Lagerverschleiß, Kühlungsproblem und Überlastung.
- Transparente logistische Regression, statt einer unbegründeten KI-Ampel.
- Blinddiagnose mit Rückmeldung: eine Lernübung, keine automatische Fehlerdiagnose.
- Vergleich zweier simulierten Zukunftsverläufe mit identischem Zufallszustand und unterschiedlicher Last.
- Alle Quellen, Trainingsschritte und Modellgrenzen nachvollziehbar.

## Starten

```bash
python -m http.server 8000 --directory docs
```

In einem Browser http://localhost:8000 öffnen. Die Web-App benötigt keine Serverlogik, Accounts oder externe Skripte. Für eine Reproduktion des Modells:

```bash
python -m venv .venv
# Linux/macOS:
source .venv/bin/activate
pip install -r requirements.txt
node generate-data.cjs
python train.py
node --test tests/engine.test.cjs
```

Node.js 22+ und Python 3.12 empfohlen. CSV wird lokal erzeugt und nicht eingecheckt.

## Modell und Datensatz

240 unabhängige synthetische Verläufe (26.612 Beobachtungen). 180 Läufe Training, 60 Läufe Holdout, strikt nach Lauf getrennt. Das Ziel ist, ob der interne künstliche Verschleißgrenzwert in den nächsten 15 Takten erreicht wird. Keine Sensorwerte, Fehlerdaten oder Modelle dritter Parteien wurden übernommen. Die Merkmale sind Temperatur und Strom relativ zu einer künstlichen Last-Referenz, Schwingung und beide Trends. Weder der Szenarioname noch versteckter Verschleiß sind Eingaben. Unvollständige negative Zukunftsfenster wurden ausgeschlossen. Die letzten 15 Takte vor dem künstlichen Ausfall sind positive Beispiele.

| Testmetrik (synthetisch) | Wert |
|---|---:|
| Testbeobachtungen | 6.422 |
| ROC-AUC | 0,9984 |
| Average Precision | 0,9872 |
| Recall bei Warnschwelle 0,35 | 0,9778 |
| Precision bei Warnschwelle 0,35 | 0,8833 |
| Falsch positive Beobachtungen | 93 |
| Übersehene positive Beobachtungen | 16 |

Die hohen Werte spiegeln einen vereinfachten Simulator wider; sie sind keine Aussage zur industriellen Genauigkeit. Benachbarte Messzeitpunkte sind korreliert. Der Test umfasst nur denselben Modellmechanismus mit neuen Zufallsläufen. Keine Prüfung auf realen Maschinen, keine externen Datensätze, keine Sicherheitsfunktion. Der Score ist keine validierte oder kalibrierte reale Ausfallwahrscheinlichkeit. Die Warnschwelle ist eine didaktische Wahl, keine Industriestandardeinstellung.

## Lernfragen

1. Warum muss ich nach Motorläufen statt nach Einzelmessungen aufteilen?
2. Warum wird die aktuelle Last bei manchen Merkmalen herausgerechnet?
3. Was unterscheidet Recall von Precision? Was bedeutet ein falsch negativer Fall?
4. Warum kann ein Modellscore sinken, ohne dass realer Verschleiß geheilt wäre?
5. Wie würde ich echte Daten validieren, bevor ich eine industrielle Anwendung behaupte?

## Aufbau

- `docs/engine.js` – deterministisches synthetisches Modell & Inferenz.
- `generate-data.cjs` – reproduzierbarer Datengenerator.
- `train.py` – gruppierter Split, Skalierung, Modelltraining, Auswertung.
- `docs/model.json` – trainierte Koeffizienten und Testmetriken.
- `docs/app.js` – Bedienung, Datenvisualisierung und Lernübungen.
- `tests/engine.test.cjs` – automatisierte Tests.

## Rechte & Datenschutz

Originale, KI-unterstützte Lernimplementierung. Keine Logos, keine Profilbilder, keine fremden Datensätze. Keine allgemeine Wiederverwendungslizenz erteilt; Rechte und Lizenzen von Drittbibliotheken bleiben bestehen. Keine Nutzerdaten werden durch die App übermittelt oder dauerhaft gespeichert. Der Hostinganbieter kann technisch bedingte Zugriffsdaten verarbeiten. Siehe [Quellen- und Rechtehinweise](SOURCE_PROVENANCE.md).
