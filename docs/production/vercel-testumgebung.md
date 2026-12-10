# Testumgebung auf Vercel einrichten (einmalig)

Ziel: Shop unter **test.lokaly.de**, Admin-Panel unter **admin-test.lokaly.de**, beides mit dem Supabase-Testprojekt (`qtmkqdovskvviccecucg`). lokaly.de selbst bleibt unverändert. Kosten: keine (Vercel Hobby, kostenlos).

Geheime Werte (Schlüssel) nur in Vercel eintragen, nie in den Chat oder ins Repository.

## 1. Vercel-Konto anlegen
1. [vercel.com](https://vercel.com) → **Sign Up** → „Continue with GitHub“ → mit dem GitHub-Konto `lokalyde` anmelden.
2. Tarif **Hobby** wählen.

## 2. Projekt anlegen
1. **Add New… → Project** → Repository `lokalyde/LOKALY` → **Import**.
2. Framework: Next.js (wird erkannt). Root Directory: `./` (nicht `mobile`).
3. Vor dem ersten Deploy unter **Environment Variables** eintragen (Umgebung „Production“ und „Preview“):

| Name | Wert |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | wie in deiner `.env.local` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | wie in deiner `.env.local` |
| `SUPABASE_SECRET_KEY` | wie in deiner `.env.local` (geheim) |
| `NEXT_PUBLIC_APP_ENV` | `test` |
| `ADMIN_HOST` | `admin-test.lokaly.de` |
| `SITE_URL` | `https://test.lokaly.de` |
| `APPLE_TEAM_ID`, `ANDROID_CERT_FINGERPRINTS` | erst nötig, wenn die App Links öffnen soll (PROJ-30), sonst leer lassen |

4. **Deploy** klicken. Nach 1–2 Minuten ist die Seite unter `*.vercel.app` erreichbar (mit Band „Testumgebung“).

## 3. Adressen verbinden
1. Projekt → **Settings → Domains** → `test.lokaly.de` hinzufügen, dann `admin-test.lokaly.de`.
2. Vercel zeigt für jede Adresse einen DNS-Eintrag (meist `CNAME` → `cname.vercel-dns.com`).
3. Beim Anbieter von lokaly.de diese beiden Einträge anlegen. Bestehende Einträge für lokaly.de und E-Mail **nicht** ändern.
4. Warten, bis Vercel bei beiden „Valid Configuration“ zeigt (einige Minuten bis wenige Stunden). Das HTTPS-Zertifikat kommt automatisch.

## 4. Supabase auf die Test-Adresse einstellen
Supabase-Dashboard → Projekt **LOKALY Test** → Authentication → **URL Configuration**:
- **Site URL:** `https://test.lokaly.de` (die Links in Bestätigungs- und Passwort-Mails führen dann zur Test-Seite)
- **Redirect URLs:** `https://test.lokaly.de/**` hinzufügen; `http://localhost:3000/**` behalten

Falls „Mit Google anmelden“ eingerichtet ist: in der Google Cloud Console unter „Authorized JavaScript origins“ `https://test.lokaly.de` ergänzen.

## 5. Prüfen
- `https://test.lokaly.de` lädt, oben das Band „Testumgebung“.
- `https://test.lokaly.de/admin` → „Seite nicht gefunden“.
- `https://admin-test.lokaly.de` → Admin-Anmeldung; mit deinem Admin-Konto, Passwort und Code anmelden; „Protokoll“ zeigt den Eintrag „Angemeldet“.
- Vercel → Deployments → letzter Eintrag → **Logs**: keine Fehler.

## Danach automatisch
Jeder Push auf `main` wird von Vercel automatisch bereitgestellt. Andere Branches bekommen eine eigene Vorschau-Adresse (`*.vercel.app`).

## Zurückrollen
Vercel → Deployments → beim letzten funktionierenden Eintrag „…“ → **Promote to Production**.

## Später: Live-Start
Eigenes Live-Projekt in Supabase (siehe `supabase/README.md`, „Neues Projekt einrichten“), dann in Vercel die Werte für Live setzen (`NEXT_PUBLIC_APP_ENV=live`, `ADMIN_HOST=admin.lokaly.de`, `SITE_URL=https://lokaly.de`) und die Adressen lokaly.de und admin.lokaly.de verbinden. Die Testumgebung bekommt dann ein eigenes Vercel-Projekt oder läuft als Vorschau.
