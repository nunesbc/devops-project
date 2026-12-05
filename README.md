# DevOps Project: Self-Hosted Architecture / Projeto DevOps: Configuração Autohospedada

This document contains both the **English** and **Dutch (Belgium)** versions of the updated master `README` based on the **DevOps Self-Hosted Setup** architecture.

---

# 🇬🇧 English Version (`README-en-v3.md`)

## 1. Project Overview & Requirements

The project's objective is to run a secure, modular, and easily reproducible self-hosted ecosystem that meets the following requirements:

* **Centralized Reverse Proxy**: Traefik manages HTTP traffic on port `80`, routing requests to each service based on host headers.
* **Security & Authentication**: A global HTTP BasicAuth middleware layer restricts external access to applications.
* **Network Isolation**: Clear separation between public networks and internal database networks (`proxy-net`, `frontend-net`, `db-net`).
* **Static Presentation Page**: Static service (`statische-pagina`) detailing the DevOps infrastructure specifications.
* **Full-Stack Application with Database**: `poll-manager` utilizes MySQL 8.0 isolated on the internal network and a Node.js backend.
* **Automated Backup Strategy**: Uses the Databasus tool (`poll-backup`) for database backup scheduling and preservation.
* **Interactive Applications**: Includes an interactive web game (`my-game`), a produce ordering system (`groenwinkel`), and a note-taking manager (`note-taking` / Memos).
* **Automated Deployment**: Initialization and management of all services via Docker Compose with a single command (`docker compose up -d`).

---

## 2. Route Mapping & Domain Table (Paths)

The table below lists the services configured in Traefik, their local subdomains, and the applied protection level:

| Application / Service | Domain / URL | Access / Authentication |
|---|---|---|
| Static Page | http://devops-project.localhost | 🔐 Requires Login (BasicAuth) |
| My Game | http://mygame.localhost | 🔐 Requires Login (BasicAuth) |
| Groenwinkel | http://groenwinkel.localhost | 🔐 Requires Login (BasicAuth) |
| Poll Manager (Frontend) | http://poll-manager.localhost | 🔐 Requires Login (BasicAuth) |
| Note-Taking (Memos) | http://note-taking.localhost | 🔐 Requires Login (BasicAuth) |
| Traefik Dashboard | http://dashboard.localhost | 🔐 Requires Login (BasicAuth) |

---

## 3. Directory Structure

```
.
├── proxy-reverse/           # Traefik Reverse Proxy Infrastructure
│   ├── docker-compose.yml   # Main Traefik file and service imports
│   └── .env                 # Global environment variables (BASIC_AUTH_USERS)
├── statische-pagina/        # Static Web Application (devops-project)
│   ├── Dockerfile           # Base image: nginx
│   └── ...                  # DevOps documentation static files
├── my-game/                 # "Rock Paper Scissors Lizard Spock" Game Application
│   ├── Dockerfile           # Base image: nginx:alpine
│   └── ...                  # Game UI and JS logic
├── Groenwinkel/             # "Groenwinkel" Produce Web Application
│   ├── Dockerfile           # Base image: nginx:alpine
│   ├── Groenwinkel.html
│   └── ...                  # Vanilla JS UI and logic
├── poll-manager/            # Complete Voting System (Microservices)
│   ├── docker-compose.yml
│   ├── .env
│   ├── poll-client/         # React.js Frontend with Nginx
│   │   ├── Dockerfile       # Multi-stage build (node:18-alpine -> nginx:alpine)
│   │   └── default.config   # Internal Nginx proxy (/api/ -> poll-server:3000)
│   ├── poll-server/         # Node.js / Express / Sequelize ORM Backend API
│   │   └── Dockerfile
│   ├── poll-db/             # MySQL 8.0 Database (isolated in db-net)
│   │   └── Dockerfile
│   └── poll-backup/         # Automated Backup with Databasus (port 4005)
└── note-taking/             # Note-Taking Service (Memos)
    ├── docker-compose.yml
    ├── .env
    └── memos-data/          # Memos persistent data volume
```

---

## 4. Detailed Architecture of Services and Containers

### 4.1 Core Infrastructure: Traefik Reverse Proxy
Traefik acts as the single entry point for HTTP traffic (Port 80) and administrative dashboard (Port 8080).

---

### 4.2 Static Services & Web Apps

#### Static Page (`statische-pagina`)
* **Domain**: `http://devops-project.localhost`
* **Objective**: Static presentation and documentation of the **Projectopdracht DevOps: self-hosted setup**.

#### My Game (`my-game`)
* **Domain**: `http://mygame.localhost`
* **Objective**: Implementation of the **Rock Paper Scissors Lizard Spock** game based on *The Big Bang Theory*, designed to expand possible outcomes and reduce tie probabilities to below 50%.

#### Groenwinkel (`groenwinkel`)
* **Domain**: `http://groenwinkel.localhost`
* **Objective**: Order management for a virtual produce store via `Groenwinkel.html` built with Vanilla JavaScript.

---

### 4.3 Voting System: Poll Manager
**Poll Manager** consists of 4 containers organized as microservices:

1. **`poll-client` (Frontend)**:
   * **Technology**: React.js with Material UI and Nginx server.
   * **Multi-Stage Build**: Stage 1 (`node:18-alpine`) for asset compilation; Stage 2 (`nginx:alpine`) to serve the static bundle (~25MB final).
   * **Internal Proxy (`default.config`)**: Forwards `/api/` calls internally to `http://poll-server:3000/`.
   * **Networks**: `frontend-net` and `proxy-net`.

2. **`poll-server` (Backend API)**:
   * **Technology**: Node.js (`v18-alpine`), Express API, and Sequelize ORM.
   * **Initialization**: Performs database health checks and runs automated table migrations (`npx sequelize-cli db:migrate`).
   * **Isolation**: 100% private. Has no Traefik labels or exposed host ports.

3. **`poll-db` (Database)**:
   * **Technology**: MySQL 8.0.23.
   * **Healthcheck**: `mysqladmin ping` to ensure the database is ready before server connections.
   * **Isolation**: Connected exclusively to `db-net` without exposing port 3306 to the host.

4. **`poll-backup` (Backup Service)**:
   * **Technology**: Databasus (`databasus/databasus:latest`).
   * **Admin Panel**: Accessible locally on port `4005`. Connects to `poll-db` on `db-net` for scheduled backups.

---

### 4.4 Note-Taking Service: Note-Taking (Memos)
* **Domain**: `http://note-taking.localhost`
* **Technology**: Memos (Internal port 5230).
* **Traefik Dual-Router Strategy**:
  Since Memos has its own JWT authentication system, applying global BasicAuth caused header conflicts. The solution uses two routers with different priorities:
  * **`memos-root` (Priority 10)**: Intercepts root `http://note-taking.localhost/` and requires Traefik BasicAuth (`memos-auth`).
  * **`memos-public` (Priority 1)**: Captures sub-routes `/auth`, `/api`, and public pages, bypassing Traefik auth and delegating login to Memos' internal system.

---

## 5. Environment Variables & Authentication (`.env`)

The `.env` files located at project roots store access credentials and connection strings:

```env
# Traefik BasicAuth Credentials (User: admin / Password: 123456)
BASIC_AUTH_USERS=admin:$apr1$q8r5P07B$zH.GfL6L4n5K4G9y3.123/

# Database Configuration (Poll Manager)
DATABASE_URL=mysql://user:password@poll-db:3306/poll_manager_db

DB_NAME=poll_manager_db
DB_USER=user
DB_PASSWORD=password
DB_PORT=3306
FRONTEND_PORT=3000
BACKEND_PORT=3001
BACKUP_PORT=4005
```

---

## 6. Deployment & Execution Commands

1. **Create Docker Networks**:
   ```bash
   docker network create proxy-net
   docker network create frontend-net
   docker network create db-net
   ```

2. **Container Compilation and Startup**:
   ```bash
   # Navigate to proxy-reverse directory
   # Build all custom images
   docker compose build

   # Start all services in background
   docker compose up -d
   ```

3. **Service Verification**:
   Access Traefik interface at `http://dashboard.localhost` or browse to mapped domains on port 80.

---

# 🇧🇪 / 🇳🇱 Nederlandse Versie - België (`README-nl-be-v3.md`)

## 1. Projectoverzicht & Vereisten

Het doel van het project is het uitvoeren van een veilig, modulair en eenvoudig reproduceerbaar self-hosted ecosysteem dat voldoet aan de volgende vereisten:

* **Gecentraliseerde Reverse Proxy**: Traefik beheert het HTTP-verkeer op poort `80` en stuurt verzoeken door naar elke dienst op basis van host-headers.
* **Beveiliging & Authenticatie**: Een globale HTTP BasicAuth-middlewarelaag beperkt externe toegang tot de toepassingen.
* **Netwerkisolatie**: Duidelijke scheiding tussen publieke netwerken en interne databasenetwerken (`proxy-net`, `frontend-net`, `db-net`).
* **Statische Presentatiepagina**: Statische dienst (`statische-pagina`) die de specificaties van de DevOps-infrastructuur documenteert.
* **Full-Stack Toepassing met Database**: `poll-manager` maakt gebruik van MySQL 8.0 geïsoleerd op het interne netwerk en een Node.js-backend.
* **Geautomatiseerde Back-upstrategie**: Gebruik van Databasus (`poll-backup`) voor de planning en het behoud van databasegegevens.
* **Interactieve Toepassingen**: Inclusief een interactief webspel (`my-game`), een groentebestelsysteem (`groenwinkel`) en een notitiebeheerder (`note-taking` / Memos).
* **Geautomatiseerde Deployment**: Initialisatie en beheer van alle diensten via Docker Compose met één enkel commando (`docker compose up -d`).

---

## 2. Routeringskaart & Domeintabel (Paths)

De onderstaande tabel toont de geconfigureerde diensten in Traefik, hun respectievelijke lokale subdomeinen en het toegepaste beveiligingsniveau:

| Toepassing / Dienst | Domein / URL | Toegang / Authenticatie |
|---|---|---|
| Statische Pagina | http://devops-project.localhost | 🔐 Vereist login (BasicAuth) |
| My Game | http://my-game.localhost | 🔐 Vereist login (BasicAuth) |
| Groenwinkel | http://groenwinkel.localhost | 🔐 Vereist login (BasicAuth) |
| Poll Manager (Frontend) | http://poll-manager.localhost | 🔐 Vereist login (BasicAuth) |
| Note-Taking (Memos) | http://note-taking.localhost | 🔐 Vereist login (BasicAuth) |
| Traefik Dashboard | http://dashboard.localhost | 🔐 Vereist login (BasicAuth) |

---

## 3. Mappenstructuur van het Project

```
.
├── proxy-reverse/           # Traefik Reverse Proxy Infrastructuur
│   ├── docker-compose.yml   # Hoofdbestand Traefik en import van diensten
│   └── .env                 # Globale omgevingsvariabelen (BASIC_AUTH_USERS)
├── statische-pagina/        # Statische Webtoepassing (devops-project)
│   ├── Dockerfile           # Basis image: nginx
│   └── ...                  # Statische bestanden DevOps-documentatie
├── my-game/                 # Speltoepassing "Rock Paper Scissors Lizard Spock"
│   ├── Dockerfile           # Basis image: nginx:alpine
│   └── ...                  # Interface en spel-JS logica
├── Groenwinkel/             # Groentewinkel Webtoepassing "Groenwinkel"
│   ├── Dockerfile           # Basis image: nginx:alpine
│   ├── Groenwinkel.html
│   └── ...                  # Vanilla JS interface en logica
├── poll-manager/            # Volledig Stemsysteem (Microservices)
│   ├── docker-compose.yml
│   ├── .env
│   ├── poll-client/         # React.js Frontend met Nginx
│   │   ├── Dockerfile       # Multi-stage build (node:18-alpine -> nginx:alpine)
│   │   └── default.config   # Interne Nginx proxy (/api/ -> poll-server:3000)
│   ├── poll-server/         # Node.js / Express / Sequelize ORM Backend API
│   │   └── Dockerfile
│   ├── poll-db/             # MySQL 8.0 Database (geïsoleerd in db-net)
│   │   └── Dockerfile
│   └── poll-backup/         # Geautomatiseerde Back-up met Databasus (poort 4005)
└── note-taking/             # Notitiedienst (Memos)
    ├── docker-compose.yml
    ├── .env
    └── memos-data/          # Memos permanente datavolume
```

---

## 4. Gedetailleerde Architectuur van Diensten en Containers

### 4.1 Kerninfrastructuur: Traefik Reverse Proxy
Traefik fungeert als het enige ingangspunt voor HTTP-verkeer (Poort 80) en administratief dashboard (Poort 8080).

---

### 4.2 Statische Diensten & Webapps

#### Statische Pagina (`statische-pagina`)
* **Domein**: `http://devops-project.localhost`
* **Doel**: Statische presentatie en documentatie van de **Projectopdracht DevOps: self-hosted setup**.

#### My Game (`my-game`)
* **Domein**: `http://mygame.localhost`
* **Doel**: Implementatie van het spel **Rock Paper Scissors Lizard Spock** gebaseerd op *The Big Bang Theory*, ontworpen om uitkomstcombinaties te vergroten en de kans op gelijkspel onder de 50% te brengen.

#### Groenwinkel (`groenwinkel`)
* **Domein**: `http://groenwinkel.localhost`
* **Doel**: Beheer van bestellingen in een virtuele groentewinkel via `Groenwinkel.html` gebouwd met Vanilla JavaScript.

---

### 4.3 Stemsysteem: Poll Manager
**Poll Manager** bestaat uit 4 containers georganiseerd als microservices:

1. **`poll-client` (Frontend)**:
   * **Technologie**: React.js met Material UI en Nginx-server.
   * **Multi-Stage Build**: Stap 1 (`node:18-alpine`) voor het bouwen van bestanden; Stap 2 (`nginx:alpine`) om de statische bundle te serveren (~25MB uiteindelijk).
   * **Interne Proxy (`default.config`)**: Stelt verzoeken naar `/api/` intern door naar `http://poll-server:3000/`.
   * **Netwerken**: `frontend-net` en `proxy-net`.

2. **`poll-server` (Backend API)**:
   * **Technologie**: Node.js (`v18-alpine`), Express API en Sequelize ORM.
   * **Initialisatie**: Voert database health checks uit en voert automatische tabelmigraties uit (`npx sequelize-cli db:migrate`).
   * **Isolatie**: 100% privé. Heeft geen Traefik-labels of geëxposeerde hostpoorten.

3. **`poll-db` (Database)**:
   * **Technologie**: MySQL 8.0.23.
   * **Healthcheck**: `mysqladmin ping` om te garanderen dat de database gereed is voor serververbindingen.
   * **Isolatie**: Uitsluitend verbonden met `db-net` zonder poort 3306 aan de host bloot te stellen.

4. **`poll-backup` (Back-upservice)**:
   * **Technologie**: Databasus (`databasus/databasus:latest`).
   * **Beheerderspaneel**: Lokaal bereikbaar op poort `4005`. Verbindt met `poll-db` op `db-net` voor geplande back-ups.

---

### 4.4 Notitiedienst: Note-Taking (Memos)
* **Domein**: `http://note-taking.localhost`
* **Technologie**: Memos (Interne poort 5230).
* **Traefik Dubbele Routerstrategie**:
  Aangezien Memos een eigen JWT-authenticatiesysteem heeft, veroorzaakte het toepassen van globale BasicAuth headerconflicten. De oplossing maakt gebruik van twee routers met verschillende prioriteiten:
  * **`memos-root` (Prioriteit 10)**: Onderschept de root `http://note-taking.localhost/` en vereist Traefik BasicAuth (`memos-auth`).
  * **`memos-public` (Prioriteit 1)**: Omvat subroutes `/auth`, `/api` en publieke pagina's, omzeilt Traefik-authenticatie en delegeert inloggen naar het interne systeem van Memos.

---

## 5. Omgevingsvariabelen & Authenticatie (`.env`)

De `.env`-bestanden in de project-roots bevatten inloggegevens en verbindingsreeksen:

```env
# Traefik BasicAuth Inloggegevens (Gebruiker: admin / Wachtwoord: 123456)
BASIC_AUTH_USERS=admin:$apr1$q8r5P07B$zH.GfL6L4n5K4G9y3.123/

# Databaseconfiguratie (Poll Manager)
DATABASE_URL=mysql://user:password@poll-db:3306/poll_manager_db

DB_NAME=poll_manager_db
DB_USER=user
DB_PASSWORD=password
DB_PORT=3306
FRONTEND_PORT=3000
BACKEND_PORT=3001
BACKUP_PORT=4005
```

---

## 6. Deployment & Uitvoeringsopdrachten

1. **Aanmaken van Docker-netwerken**:
   ```bash
   docker network create proxy-net
   docker network create frontend-net
   docker network create db-net
   ```

2. **Compilatie en Opstarten van Containers**:
   ```bash
   # Ga naar de map proxy-reverse
   # Bouw alle aangepaste images
   docker compose build

   # Start alle diensten in de achtergrond
   docker compose up -d
   ```

3. **Verificatie van Diensten**:
   Open de Traefik-interface op `http://dashboard.localhost` of surf naar de gemapte domeinen op poort 80.
