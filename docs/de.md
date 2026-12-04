# Furbo / Petcube

Haustierkameras (Furbo und Petcube) in Gladys: Bilder, Bewegung, Bellen und Leckerlis.

## Installation

Öffnen Sie in Gladys **Integrationen** und den Store für externe Integrationen. Suchen Sie **Furbo / Petcube** und klicken Sie auf **Installieren**. Warten Sie, bis der Container gestartet ist.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** und tragen Sie die Marke, E-Mail und Passwort Ihres Furbo- oder Petcube-App-Kontos sowie die HTTPS-Adresse des Cloud-Gateways ein. Furbo und Petcube bieten **keine offizielle öffentliche API**: Die Integration nutzt einen kleinen REST-Vertrag (`/login`, `/cameras`, `/cameras/{id}/snapshot`, `/cameras/{id}/treat`) an der angegebenen Adresse. Die Integration arbeitet nur über die Cloud und in allen Ländern. **Verbindung testen** prüft das Konto.

## Geräte

Jede Kamera erscheint im Tab Erkennung mit einem Bild, einem Bewegungssensor und, falls vorhanden, einer Leckerli-Taste. Die Cloud wird im Aktualisierungsintervall gelesen (standardmäßig 5 Minuten, mindestens 1 Minute).

## Szenen und Dashboards

**Auslöser**: Bewegung erkannt, Bellen erkannt, Kamera offline (nach Kamera filterbar). **Aktionen**: Leckerli geben, Kameras aktualisieren. **Widget**: _Haustierkameras_ zeigt Online-Status und Bewegung jeder Kamera mit einem Aktualisierungsknopf.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-furbo-petcube/issues).
