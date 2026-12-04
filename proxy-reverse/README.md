# Traefik Docker Proxy - Complete Architecture & Configuration Guide

## 🇬🇧 English Version

### 1. Overview & Objectives
The **Traefik Docker Proxy** serves as the central reverse proxy and network manager for the entire DevOps project ecosystem. It automates container discovery, manages custom `.localhost` domain routing, provides a centralized BasicAuth security layer, and unifies container orchestration via Docker Compose.

* **Single-Command Setup**: All containers across sub-projects can be launched simultaneously using `docker compose up -d`.
* **Domain-Based Routing**: Maps microservices to custom subdomains (e.g., `dashboard.localhost`, `devops.localhost`, `poll-manager.localhost`, `note-taking.localhost`).
* **Security & Authentication**: Implements BasicAuth middleware across endpoints to enforce user login before granting access.

---

### 2. Traefik Container Configuration (`docker-compose.yml`)

#### 2.1 Command Arguments (`command`)
* `--api.dashboard=true`: Enables the Traefik web UI dashboard for inspecting active routers, services, and middlewares.
* `--providers.docker=true`: Instructs Traefik to listen to the Docker daemon and auto-detect running containers.
* `--providers.docker.exposedbydefault=false`: Security best practice preventing automatic container exposure. Containers require explicit `traefik.enable=true` labels.
* `--providers.docker.network=proxy-net`: Designates `proxy-net` as the default Docker network for communication between Traefik and application containers.
* `--entrypoints.web.address=:80`: Configures the `web` entrypoint to listen on internal HTTP port `80`.

#### 2.2 Ports & Volume Mounts
```yaml
ports:
  - "80:80"       # Connects host port 80 to Traefik internal port 80 for HTTP web traffic
  - "8080:8080"   # Exposes Traefik dashboard administrative port

volumes:
  - /var/run/docker.sock:/var/run/docker.sock  # Mounts Docker daemon socket allowing Traefik to listen to container events and labels
```

#### 2.3 Network & Traefik Labels
```yaml
networks:
  - proxy-net  # Places Traefik container inside proxy-net

labels:
  - "traefik.enable=true"
  - "traefik.http.routers.dashboard.rule=Host(`dashboard.localhost`)"
  - "traefik.http.routers.dashboard.service=api@internal"
  - "traefik.http.routers.dashboard.middlewares=dashboard-auth"
  - "traefik.http.middlewares.dashboard-auth.basicauth.users=${BASIC_AUTH_USERS}"
```

---

### 3. Auxiliary Services (`statische-pagina`, `my-game`, `groenwinkel`)
* **Custom Dockerfiles**: Each service uses a dedicated `Dockerfile` tailored to its runtime requirements.
* **Network Isolation**: All three containers reside on `proxy-net`, maintaining internal communication with Traefik without direct port exposure.
* **Subdomain Mapping**:
  * `statische-pagina` ➔ `http://devops.localhost`
  * `my-game` ➔ `http://mygame.localhost`
  * `groenwinkel` ➔ `http://groenwinkel.localhost`

---

### 4. Poll Manager Architecture & Backend Isolation

#### 4.1 Frontend Routing (`poll-client`)
Connected to `frontend-net` and `proxy-net`. Configured with Traefik labels to serve traffic under `http://poll-manager.localhost`:
```yaml
labels:
  - "traefik.enable=true"
  - "traefik.http.routers.poll-client.rule=Host(`poll-manager.localhost`)"
  - "traefik.http.services.poll-client.loadbalancer.server.port=80"
  - "traefik.http.routers.poll-client.middlewares=poll-client-auth"
  - "traefik.http.middlewares.poll-client-auth.basicauth.users=${BASIC_AUTH_USERS}"
```

#### 4.2 Complete Backend Isolation (`poll-server`)
* **No Traefik Labels**: `poll-server` contains **no Traefik labels** and no exposed host ports. It remains completely private within the internal Docker network.
* **Nginx Reverse Proxy (`default.conf`)**:
  To allow `poll-client` to communicate with `poll-server` without public API exposure, the `poll-client` Nginx server is configured with a reverse proxy location block:
  ```nginx
  location /api/ {
      proxy_pass http://poll-server:3000/; # Forwards calls internally across frontend-net/proxy-net
      proxy_set_header Host $host;
      proxy_set_header X-Real-IP $remote_addr;
  }
  ```

---

### 5. Note-Taking (`memos`) Dual-Router Strategy

#### 5.1 The Authentication Challenge
The Memos application uses its own native authentication mechanism (JWT Bearer tokens). Applying Traefik's BasicAuth globally caused a header conflict where Bearer tokens triggered repeated Traefik authentication popups in a loop.

#### 5.2 Dual-Router Solution
Two distinct Traefik routers were created with different priorities:

1. **`memos-root` (Protected Entrance)**:
   * **Rule**: `Host(`note-taking.localhost`) && Path(`/`)`
   * **Priority**: `10`
   * **Middleware**: `memos-auth` (BasicAuth)
   * **Function**: Requires Traefik login **only** when accessing the root URL (`http://note-taking.localhost/`).

2. **`memos-public` (Unrestricted Internal Sub-routes)**:
   * **Rule**: `Host(`note-taking.localhost`)`
   * **Priority**: `1`
   * **Function**: Routes `/auth`, `/api`, and asset requests directly to `memos-service` without BasicAuth, allowing Memos' native login system to handle user sessions cleanly.

```yaml
labels:
  - "traefik.enable=true"
  
  # 1. Root router requiring Traefik BasicAuth exclusively on '/'
  - "traefik.http.routers.memos-root.rule=Host(`note-taking.localhost`) && Path(`/`)"
  - "traefik.http.routers.memos-root.priority=10"
  - "traefik.http.routers.memos-root.middlewares=memos-auth"
  - "traefik.http.routers.memos-root.service=memos-service"
  
  # 2. Public router allowing native Memos authentication on sub-paths
  - "traefik.http.routers.memos-public.rule=Host(`note-taking.localhost`)"
  - "traefik.http.routers.memos-public.priority=1"
  - "traefik.http.routers.memos-public.service=memos-service"
  
  # Service definition and BasicAuth credentials
  - "traefik.http.services.memos-service.loadbalancer.server.port=5230"
  - "traefik.http.middlewares.memos-auth.basicauth.users=${BASIC_AUTH_USERS}"
```

---

### 6. Environment Credentials & `.env` Files
Each project root (`poll-manager`, `note-taking`, `proxy-reverse`) contains a `.env` file declaring the authentication credentials:
* **Username**: `admin`
* **Password**: `123456`
* **Variable**: `BASIC_AUTH_USERS` (storing the htpasswd MD5 hash).

---

## 🇧🇪 / 🇳🇱 Nederlandse Versie (België)

### 1. Overzicht & Doelstellingen
De **Traefik Docker Proxy** fungeert als de centrale reverse proxy en netwerkbeheerder voor het gehele DevOps-projectecosysteem. De proxy automatiseert de detectie van containers, beheert de routering via aangepaste `.localhost`-subdomeinen, voorziet een gecentraliseerde BasicAuth-beveiligingslaag en integreert de containerorkestratie via Docker Compose.

* **Eén-Commando Opzet**: Alle containers van de verschillende deelprojecten worden gelijktijdig opgestart via `docker compose up -d`.
* **Domeingebaseerde Routering**: Koppelt microservices aan specifieke subdomeinen (zoals `dashboard.localhost`, `devops.localhost`, `poll-manager.localhost`, `note-taking.localhost`).
* **Beveiliging & Authenticatie**: Past BasicAuth-middleware toe op eindpunten om login te vereisen alvorens toegang te verlenen.

---

### 2. Traefik Containerconfiguratie (`docker-compose.yml`)

#### 2.1 CLI-Arguments (`command`)
* `--api.dashboard=true`: Activeert de Traefik webinterface (dashboard) om actieve routers, services en middlewares te inspecteren.
* `--providers.docker=true`: Draagt Traefik op om de Docker daemon te monitoren en nieuwe containers automatisch te detecteren.
* `--providers.docker.exposedbydefault=false`: Beveiligingsmaatregel die automatische blootstelling van containers voorkomt. Containers vereisen expliciet het label `traefik.enable=true`.
* `--providers.docker.network=proxy-net`: Stel `proxy-net` in als het standaard netwerk voor communicatie tussen Traefik en de applicatiecontainers.
* `--entrypoints.web.address=:80`: Configureert het `web`-ingangspunt dat luistert op interne HTTP-poort `80`.

#### 2.2 Poortkoppelingen & Volume Mounts
```yaml
ports:
  - "80:80"       # Verbindt hostpoort 80 met interne Traefik-poort 80 voor HTTP-webverkeer
  - "8080:8080"   # Stelt de administratieve poort van het Traefik-dashboard open

volumes:
  - /var/run/docker.sock:/var/run/docker.sock  # Mount de Docker daemon socket zodat Traefik container-events en labels kan uitlezen
```

#### 2.3 Netwerk & Traefik Labels
```yaml
networks:
  - proxy-net  # Plaats de Traefik-container in het netwerk proxy-net

labels:
  - "traefik.enable=true"
  - "traefik.http.routers.dashboard.rule=Host(`dashboard.localhost`)"
  - "traefik.http.routers.dashboard.service=api@internal"
  - "traefik.http.routers.dashboard.middlewares=dashboard-auth"
  - "traefik.http.middlewares.dashboard-auth.basicauth.users=${BASIC_AUTH_USERS}"
```

---

### 3. Secundaire Services (`statische-pagina`, `my-game`, `groenwinkel`)
* **Aangepaste Dockerfiles**: Elke service gebruikt een specifieke `Dockerfile` afgestemd op de eigen runtime-vereisten.
* **Netwerkisolatie**: Alle drie de containers bevinden zich op `proxy-net`, waardoor de communicatie met Traefik intern blijft zonder directe hostpoortblootstelling.
* **Subdomeinkoppeling**:
  * `statische-pagina` ➔ `http://devops.localhost`
  * `my-game` ➔ `http://mygame.localhost`
  * `groenwinkel` ➔ `http://groenwinkel.localhost`

---

### 4. Poll Manager Architectuur & Backend-Isolatie

#### 4.1 Frontend Routering (`poll-client`)
Verbonden met `frontend-net` en `proxy-net`. Geconfigureerd met Traefik-labels om verkeer af te handelen onder `http://poll-manager.localhost`:
```yaml
labels:
  - "traefik.enable=true"
  - "traefik.http.routers.poll-client.rule=Host(`poll-manager.localhost`)"
  - "traefik.http.services.poll-client.loadbalancer.server.port=80"
  - "traefik.http.routers.poll-client.middlewares=poll-client-auth"
  - "traefik.http.middlewares.poll-client-auth.basicauth.users=${BASIC_AUTH_USERS}"
```

#### 4.2 Volledige Backend-Isolatie (`poll-server`)
* **Geen Traefik-labels**: `poll-server` bevat **geen Traefik-labels** en geen geëxposeerde hostpoorten. De container blijft volledig afgeschermd binnen het interne Docker-netwerk.
* **Nginx Reverse Proxy (`default.conf`)**:
  Om communicatie tussen `poll-client` en `poll-server` mogelijk te maken zonder de API publiek bloot te stellen, is de Nginx-server van `poll-client` uitgerust met een proxy location block:
  ```nginx
  location /api/ {
      proxy_pass http://poll-server:3000/; # Stuurt verzoeken intern door via frontend-net/proxy-net
      proxy_set_header Host $host;
      proxy_set_header X-Real-IP $remote_addr;
  }
  ```

---

### 5. Note-Taking (`memos`) Dubbele Routerstrategie

#### 5.1 Het Authenticatieprobleem
De Memos-applicatie beschikt over een eigen natief authenticatiesysteem (JWT Bearer-tokens). Het globaal toepassen van Traefik BasicAuth veroorzaakte een headerconflict waarbij Bearer-tokens herhaalde Traefik-loginpopups veroorzaakten in een lus.

#### 5.2 Oplossing met Dubbele Routers
Er zijn twee afzonderlijke Traefik-routers ingesteld met verschillende prioriteiten:

1. **`memos-root` (Beveiligde Hoofdingang)**:
   * **Regel**: `Host(`note-taking.localhost`) && Path(`/`)`
   * **Prioriteit**: `10`
   * **Middleware**: `memos-auth` (BasicAuth)
   * **Werking**: Vraagt **enkel** om de Traefik-login bij toegang tot de exacte hoofdpagina (`http://note-taking.localhost/`).

2. **`memos-public` (Vrije Interne Subroutes)**:
   * **Regel**: `Host(`note-taking.localhost`)`
   * **Prioriteit**: `1`
   * **Werking**: Stuurt `/auth`, `/api` en asset-verzoeken rechtstreeks door naar `memos-service` zonder BasicAuth, waardoor het natieve Memos-inlogsysteem de gebruikerssessies correct afhandelt.

```yaml
labels:
  - "traefik.enable=true"
  
  # 1. Hoofdrouter die Traefik BasicAuth uitsluitend vereist op '/'
  - "traefik.http.routers.memos-root.rule=Host(`note-taking.localhost`) && Path(`/`)"
  - "traefik.http.routers.memos-root.priority=10"
  - "traefik.http.routers.memos-root.middlewares=memos-auth"
  - "traefik.http.routers.memos-root.service=memos-service"
  
  # 2. Publieke router die natieve Memos-authenticatie toelaat op subpaden
  - "traefik.http.routers.memos-public.rule=Host(`note-taking.localhost`)"
  - "traefik.http.routers.memos-public.priority=1"
  - "traefik.http.routers.memos-public.service=memos-service"
  
  # Servicedefinitie en BasicAuth-referenties
  - "traefik.http.services.memos-service.loadbalancer.server.port=5230"
  - "traefik.http.middlewares.memos-auth.basicauth.users=${BASIC_AUTH_USERS}"
```

---

### 6. Omgevingsvariabelen & `.env`-Bestanden
Elke projectmap (`poll-manager`, `note-taking`, `proxy-reverse`) bevat een `.env`-bestand met de inloggegevens:
* **Gebruikersnaam**: `admin`
* **Wachtwoord**: `123456`
* **Variabele**: `BASIC_AUTH_USERS` (bevat de htpasswd MD5-hash).
