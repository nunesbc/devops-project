# Note-Taking App (Memos)

## 🇬🇧 English Version

This container hosts the **Memos** service, an open-source note-taking application equipped with its own internal authentication system and integrated with Traefik as a reverse proxy.

---

## 1. Overview and Architecture

The note-taking service relies on Memos for storing and organizing notes. To ensure security without disrupting publicly shared Memos pages, the Traefik integration implements a **dual-router strategy** with distinct rule priorities:

* **Root Router (`memos-root`)**: Restricts initial access to the application root (`/`) by requiring Traefik HTTP Basic Auth.
* **Public Router (`memos-public`)**: Allows publicly shared pages to be accessed directly, delegating access control and user authentication to Memos' built-in system.

---

## 2. Traefik Routing Configuration

Network routing and access controls are defined via Docker compose labels:

### Traefik Labels

* `traefik.enable=true`: Enables Traefik proxy management.
* **Root Router (`memos-root`)**:
  * `traefik.http.routers.memos-root.rule=Host(\`note-taking.localhost\`) && Path(\`/\`)`: Rules for accessing the root path.
  * `traefik.http.routers.memos-root.priority=10`: High priority (10) to intercept initial root visits.
  * `traefik.http.routers.memos-root.middlewares=memos-auth`: Applies HTTP Basic Auth middleware (`memos-auth`).
  * `traefik.http.routers.memos-root.service=memos-service`: Routes to the internal Memos service.
* **Public Router (`memos-public`)**:
  * `traefik.http.routers.memos-public.rule=Host(\`note-taking.localhost\`)`: Matches all other traffic under the domain.
  * `traefik.http.routers.memos-public.priority=1`: Low priority (1) allowing public page bypass of Traefik auth.
  * `traefik.http.routers.memos-public.service=memos-service`: Routes to the internal Memos service.
* **Service and Middleware**:
  * `traefik.http.services.memos-service.loadbalancer.server.port=5230`: Configures the internal container port (5230).
  * `traefik.http.middlewares.memos-auth.basicauth.users=${BASIC_AUTH_USERS}`: Configures Basic Auth credentials from environment variables.

---

## 3. Docker Configuration & Deployment

* **Service**: Memos
* **Internal Exposed Port**: `5230`
* **Network**: Connected to `proxy-net` for internal Traefik routing.
* **Environment Variables (`.env`)**: Located in the root of the `note-taking` directory, setting `BASIC_AUTH_USERS` (user `adim` and password `123456`).

---

## 🇧🇪 / 🇳🇱 Nederlandse Versie (België)

Deze container host de **Memos** dienst, een open-source toepassing voor het maken van notities (*note-taking*), uitgerust met een eigen intern authenticatiesysteem en geïntegreerd met Traefik als reverse proxy.

---

## 1. Overzicht en Architectuur

De notitiedienst gebruikt Memos voor het opslaan en organiseren van notities. Om de beveiliging te garanderen zonder publiek gedeelde Memos-pagina's te verstoren, maakt de Traefik-integratie gebruik van een **dubbele routerstrategie** met verschillende prioriteiten:

* **Root Router (`memos-root`)**: Beperkt de initiële toegang tot de root van de toepassing (`/`) door Traefik HTTP Basic Auth te vereisen.
* **Publieke Router (`memos-public`)**: Geeft rechtstreeks toegang tot openbaar gedeelde pagina's en delegeert de toegangscontrole en gebruikersauthenticatie naar het interne systeem van Memos.

---

## 2. Traefik Routing-configuratie

Netwerkrouting en toegangscontrole worden gedefinieerd via Docker compose labels:

### Traefik Labels

* `traefik.enable=true`: Schakelt Traefik proxybeheer in.
* **Root Router (`memos-root`)**:
  * `traefik.http.routers.memos-root.rule=Host(\`note-taking.localhost\`) && Path(\`/\`)`: Regel voor toegang tot de rootmap.
  * `traefik.http.routers.memos-root.priority=10`: Hoge prioriteit (10) om initiële bezoeken aan de root op te vangen.
  * `traefik.http.routers.memos-root.middlewares=memos-auth`: Past HTTP Basic Auth middleware toe.
  * `traefik.http.routers.memos-root.service=memos-service`: Verwijst naar de interne Memos-dienst.
* **Publieke Router (`memos-public`)**:
  * `traefik.http.routers.memos-public.rule=Host(\`note-taking.localhost\`)`: Omvat alle overige verkeer binnen het domein.
  * `traefik.http.routers.memos-public.priority=1`: Lage prioriteit (1) zodat openbare pagina's de Traefik-authenticatie omzeilen.
  * `traefik.http.routers.memos-public.service=memos-service`: Verwijst naar de interne Memos-dienst.
* **Dienst en Middleware**:
  * `traefik.http.services.memos-service.loadbalancer.server.port=5230`: Configureert de interne containerpoort (5230).
  * `traefik.http.middlewares.memos-auth.basicauth.users=${BASIC_AUTH_USERS}`: Configureert Basic Auth-inloggegevens via omgevingsvariabelen.

---

## 3. Docker-configuratie & Deployment

* **Dienst**: Memos
* **Interne Poort**: `5230`
* **Netwerk**: Verbonden met het `proxy-net` netwerk voor interne Traefik-routing.
* **Omgevingsvariabelen (`.env`)**: Bevindt zich in de root van de map `note-taking` en stelt `BASIC_AUTH_USERS` in (gebruiker `adim` en wachtwoord `123456`).

## 4. Referenties en Nuttige Links

* **Officiële Repository (GitHub)**: [usememos/memos](https://github.com/usememos/memos) — Broncode van het project.
* **Docker Image (Docker Hub)**: [neosmemo/memos](https://hub.docker.com/r/neosmemo/memos) — Officiële container image.
* **Self-Hosting Handleiding (Dev.to)**: [Owning Your Notes: Self-Hosting Memos with Docker and Secure Access via Pinggy](https://dev.to/lightningdev123/owning-your-notes-self-hosting-memos-with-docker-and-secure-access-via-pinggy-20bm) — Handleiding voor self-hosting en beveiligde toegang.
* **NAS Installatiegids (Ugreen)**: [How to Install Memos on Ugreen NAS](https://ai.ugreen.com/blogs/how-to/install-memos-ugreen-nas) — Installatiehandleiding op NAS-systemen.
