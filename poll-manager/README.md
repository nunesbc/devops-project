# Poll Manager - Documentation & Architecture Guide / Documentatie & Architectuurgids (v3)

---

## 🇬🇧 English Version

### 1. Overview & Architecture
The **Poll Manager** project is a full-stack, microservices-based voting application containerized with Docker Compose. The architecture is composed of 4 distinct Docker containers connected through isolated bridge networks:

* **`poll-client`**: React.js frontend application served by Nginx.
* **`poll-server`**: Node.js and Express REST API utilizing Sequelize ORM.
* **`poll-db`**: MySQL 8.0 relational database container.
* **`poll-backup`**: Databasus automated database backup service.

---

### 2. Architectural Decisions & Rationale

#### 2.1 Multi-Stage Build for Frontend (`poll-client`)
* **Decision**: Implemented a two-stage Docker build pipeline (`node:18-alpine` for building assets, `nginx:alpine` for serving static files).
* **Rationale**: Compiling React assets inside Node.js and transferring only the static production bundle to Nginx dramatically reduces the final image size (from ~1GB to ~25MB). It also improves security by excluding build dependencies and source code from the production runtime container.

#### 2.2 Databasus for Automated Backups (`poll-backup`)
* **Decision**: Selected Databasus (`databasus/databasus:latest`) configured directly via `docker-compose.yml`.
* **Rationale**: Databasus provides a lightweight, open-source solution designed specifically for scheduled MySQL database volume backups. It supports both local volume storage and external targets, providing automated success/error notifications without needing custom build scripts.

#### 2.3 Network Isolation Strategy (Docker Bridge Networks)
* **Decision**: Separated container communication into two distinct bridge networks (`frontend-net` and `db-net`).
* **Rationale**: Following the principle of least privilege, `poll-db` and `poll-backup` are connected exclusively to `db-net`. The MySQL port (`3306`) is not exposed to the host machine or frontend container, preventing unauthorized direct database access from outside the internal network.

#### 2.4 Health Check & Migration Automation (`poll-server`)
* **Decision**: Integrated a MySQL `healthcheck` (`mysqladmin ping`) and a customized startup script in `poll-server`.
* **Rationale**: Prevents race conditions during initialization where Node.js attempts to run database migrations (`npx sequelize-cli db:migrate`) before MySQL is ready to accept connections, ensuring seamless automated startup.

#### 2.5 LocalStorage for Vote Verification
* **Decision**: Enforced single-vote rules using client-side `localStorage` tokens containing option and poll IDs.
* **Rationale**: Avoids database overhead and complex user authentication infrastructure while successfully fulfilling the requirement of preventing multiple votes per user session.

#### 2.6 Environment Variable Security (`.env`)
* **Decision**: Centralized all connection strings (`DATABASE_URL`) and port configurations in `.env`.
* **Rationale**: Prevents hardcoding sensitive credentials in source code or `docker-compose.yml`, facilitating secure deployment across different environments.

---

### 3. Container Specifications & Build Pipelines

* **`poll-client` (Frontend)**:
  * **Technology**: React.js with Material UI components.
  * **Docker Build Strategy**: Multi-stage build process.
    * *Stage 1*: Uses `node:18-alpine` to install project dependencies and build static assets (`npm run build`).
    * *Stage 2*: Uses `nginx:alpine` to copy and serve the built static production files from `/usr/share/nginx/html`.
  * **Port Mapping**: `"80:80"` (Accessible in browser at `http://localhost`).
  * **Network**: `frontend-net`.
  * **Internal connection with poll-server (default.config)**: To allow `poll-client` to communicate with `poll-server` without public API exposure, the `poll-client` Nginx server is configured with a reverse proxy location block:
  ```nginx
  location /api/ {
      proxy_pass http://poll-server:3000/; # Forwards calls internally across frontend-net/proxy-net
      proxy_set_header Host $host;
      proxy_set_header X-Real-IP $remote_addr;
  }
  ```

* **`poll-server` (Backend)**:
  * **Technology**: Node.js (`v18-alpine`), Express API, Sequelize ORM.
  * **Docker Setup**: Installs dependencies and executes a custom Bash startup entrypoint. The script verifies database existence and automatically runs Sequelize table migrations (`npx sequelize-cli db:migrate`).
  * **Health Check & Startup**: Utilizes Docker `healthcheck` on `poll-db` to wait until MySQL is fully ready before executing migrations.
  * **Networks**: `frontend-net` and `db-net`.

* **`poll-db` (Database)**:
  * **Technology**: MySQL `8.0.23`.
  * **Docker Setup**: Configured with a container `healthcheck` (`mysqladmin ping`) to verify database service readiness.
  * **Port Mapping**: None (completely isolated from host; internal container access only via DNS `poll-db:3306`).
  * **Network**: `db-net`.

* **`poll-backup` (Automated Backup)**:
  * **Technology**: Databasus (`databasus/databasus:latest`).
  * **Docker Setup**: Configured directly in `docker-compose.yml` (no custom Dockerfile required). Connects to `poll-db` over `db-net`, creates scheduled database volume backups, and supports local and external storage with success/error notifications.
  * **Port Mapping**: `"4005:4005"` (Databasus management panel accessible at `http://localhost:4005`).
  * **Network**: `db-net`.

---

### 4. Container Communication & Network Strategy

The application uses Docker Network bridge drivers to isolate internal database traffic while allowing frontend-to-backend communication:

* **`frontend-net`**: Bridge network connecting `poll-client` and `poll-server`.
* **`db-net`**: Bridge network connecting `poll-server`, `poll-db`, and `poll-backup`.

#### Manual Network Creation Commands:
```bash
docker network create frontend-net
docker network create db-net
```

---

### 5. Port Mapping Summary

| Service | Host Port | Container Port | Port Mapping (`ports:`) | Purpose |
|---|---|---|---|---|
| `poll-client` | 80 | 80 | `"80:80"` | Access React web UI in browser at `http://localhost` |
| `poll-server` | 3001 | 3000 | `"3001:3000"` | Receives API calls at `http://localhost:3001` |
| `poll-db` | None | 3306 | None (Isolated) | Isolated MySQL communication via `poll-db:3306` |
| `poll-backup` | 4005 | 4005 | `"4005:4005"` | Access Databasus web dashboard at `http://localhost:4005` |

---

### 6. Environment Variables (`.env`)

Create a `.env` file in the root directory for local execution:

```env
DATABASE_URL=mysql://USER:PASSWORD@poll-db:3306/poll_manager_db

DB_NAME=poll_manager_db
DB_USER=user
DB_PASSWORD=password
DB_PORT=3306

FRONTEND_PORT=3000
BACKEND_PORT=3001
BACKUP_PORT=4005
```

---

### 7. Deployment Commands

To build images and launch all services automatically:

```bash
# Build all custom container images
docker compose build

# Launch containers in detached mode
docker compose up -d
```

---

### 8. References & Technical Sources

The architecture and implementation of this project were grounded in the following technical resources:

* **Express.js & Node.js Containerization**:
  * [Running an Express server in Docker (Medium)](https://medium.com/@anuragabcr/running-an-express-server-in-docker-8fa51fbd2b61)
* **MySQL Database Containerization & Persistent Volumes**:
  * [MySQL Dockerfile & Container Setup (Dev.to)](https://dev.to/vishak369/mysql-dockerfile-docker-container-1phb)
  * [Official MySQL Docker Image Documentation (Docker Hub)](https://hub.docker.com/_/mysql)
  * [MySQL Persistent Storage with Docker Volumes (Dev.to)](https://dev.to/deborahemeni1/run-a-mysql-container-with-persistent-storage-using-docker-volumes-49ma)
* **Docker Networking & Inter-Container Communication**:
  * [Docker Network: O Guia Definitivo (Dev.to)](https://dev.to/rflpazini/docker-network-o-guia-definitivo-para-conectar-seus-containers-1h03)
  * [Integrar aplicações entre contêineres Docker (Medium)](https://labub.medium.com/integrar-minhas-aplica%C3%A7%C3%B5es-entre-cont%C3%AAineres-docker-c959d353e86a)
* **Data Sharing & Backup Strategies**:
  * [Sharing Data Between Docker Containers (CloudSigma)](https://www.cloudsigma.com/pt/blog/sharing-data-between-docker-containers)
  * [Docker Volumes & Network Management (Medium)](https://medium.com/@habbema/docker-volumes-network-5311bf74918c)
  * [How to Backup MySQL in Docker: 5 Strategies (Medium)](https://medium.com/@x0goe/how-to-backup-mysql-in-docker-5-strategies-that-actually-work-0e8c003d261a)
* **Databasus Tool Documentation**:
  * [Databasus Official Repository (GitHub)](https://github.com/databasus/databasus)
  * [Databasus Open Source Backup Tool (Medium)](https://medium.com/@pawale7663/databasus-open-source-backup-tool-for-postgresql-mysql-and-mongodb-c3566ceb9c48)
* **React.js Frontend Containerization**:
  * [How to Dockerize a React App (Docker Blog)](https://www.docker.com/blog/how-to-dockerize-react-app/)
  * [Containerizing React.js App with Docker (Medium)](https://medium.com/@kiruthikaganesan757/containerizing-my-react-js-app-with-docker-00814df009b6)

---

## 🇳🇱 Nederlandse Versie

### 1. Overzicht & Architectuur
Het **Poll Manager** project is een full-stack stemapplicatie gebaseerd op microservices en gecontaineriseerd met Docker Compose. De architectuur bestaat uit 4 afzonderlijke Docker-containers die verbonden zijn via geïsoleerde bridge-netwerken:

* **`poll-client`**: React.js frontend-applicatie geserveerd door Nginx.
* **`poll-server`**: Node.js en Express REST API met Sequelize ORM.
* **`poll-db`**: MySQL 8.0 relationele database-container.
* **`poll-backup`**: Databasus geautomatiseerde back-upservice.

---

### 2. Architecturële Beslissingen & Onderbouwing

#### 2.1 Multi-Stage Build voor Frontend (`poll-client`)
* **Beslissing**: Implementatie van een twee-fase Docker build-pipeline (`node:18-alpine` voor het bouwen, `nginx:alpine` voor het serveren).
* **Onderbouwing**: Door React-bestanden binnen Node.js te compileren en alleen de statische productie-bundle over te dragen naar Nginx, wordt de uiteindelijke imagegrootte drastisch verminderd (van ~1GB naar ~25MB). Dit verhoogt ook de veiligheid door build-afhankelijkheden en broncode uit de productieomgeving te houden.

#### 2.2 Databasus voor Geautomatiseerde Back-ups (`poll-backup`)
* **Beslissing**: Keuze voor Databasus (`databasus/databasus:latest`) direct geconfigureerd via `docker-compose.yml`.
* **Onderbouwing**: Databasus is een lichtgewicht, open-source tool speciaal ontworpen voor geplande MySQL volume-back-ups. Het ondersteunt zowel lokale opslag als externe opslagdoelen met geautomatiseerde meldingen bij succes of fouten.

#### 2.3 Netwerkisolatiestrategie (Docker Bridge-netwerken)
* **Beslissing**: Scheiding van containercommunicatie in twee afzonderlijke bridge-netwerken (`frontend-net` en `db-net`).
* **Onderbouwing**: In overeenstemming met het principe van minimale rechten zijn `poll-db` en `poll-backup` uitsluitend verbonden met `db-net`. De MySQL-poort (`3306`) is niet blootgesteld aan de hostmachine of de frontend, wat directe toegang tot de database van buitenaf voorkomt.

#### 2.4 Health Check & Migratie-automatisering (`poll-server`)
* **Beslissing**: Integratie van een MySQL `healthcheck` (`mysqladmin ping`) en een aangepast opstartscript in `poll-server`.
* **Onderbouwing**: Voorkomt dat Node.js tabelmigraties (`npx sequelize-cli db:migrate`) probeert uit te voeren voordat MySQL gereed is om verbindingen te accepteren.

#### 2.5 LocalStorage voor Stemverificatie
* **Beslissing**: Handhaving van de regel van één stem per gebruiker via `localStorage`-tokens op de client.
* **Onderbouwing**: Vermijdt complexe gebruikersauthenticatie en databasebelasting, terwijl toch aan de vereiste wordt voldaan dat gebruikers niet meerdere keren per sessie kunnen stemmen.

#### 2.6 Omgevingsvariabelen & Beveiliging (`.env`)
* **Beslissing**: Centralisatie van alle verbindingsreeksen (`DATABASE_URL`) en poortconfiguraties in een `.env`-bestand.
* **Onderbouwing**: Voorkomt het hardcoden van gevoelige inloggegevens in de broncode of `docker-compose.yml`.

---

### 3. Containerspecificaties & Build-pipelines

* **`poll-client` (Frontend)**:
  * **Technologie**: React.js met Material UI-componenten.
  * **Docker Build-strategie**: Multi-stage build-proces.
    * *Stap 1*: Gebruikt `node:18-alpine` om afhankelijkheden te installeren en statische bestanden te bouwen (`npm run build`).
    * *Stap 2*: Gebruikt `nginx:alpine` om de gebouwde productiebestanden te kopiëren en te serveren vanuit `/usr/share/nginx/html`.
  * **Poortmapping**: `"80:80"` (Toegankelijk in de browser via `http://localhost`).
  * **Netwerk**: `frontend-net`.
  * **Interne verbinding met poll-server (default.config)**: 
  Om communicatie tussen `poll-client` en `poll-server` mogelijk te maken zonder de API publiek bloot te stellen, is de Nginx-server van `poll-client` uitgerust met een proxy location block:
  ```nginx
  location /api/ {
      proxy_pass http://poll-server:3000/; # Stuurt verzoeken intern door via frontend-net/proxy-net
      proxy_set_header Host $host;
      proxy_set_header X-Real-IP $remote_addr;
  }
  ```

* **`poll-server` (Backend)**:
  * **Technologie**: Node.js (`v18-alpine`), Express API, Sequelize ORM.
  * **Docker Setup**: Installeert afhankelijkheden en voert een aangepast Bash-opstartscript uit. Het script controleert het bestaan van de database en voert automatisch Sequelize-tabelmigraties uit (`npx sequelize-cli db:migrate`).
  * **Health Check & Opstarten**: Gebruikt Docker `healthcheck` op `poll-db` om te wachten tot MySQL volledig gereed is voordat migraties worden uitgevoerd.
  * **Poortmapping**: `"3001:3000"` (Verwerkt HTTP API-verzoeken op `http://localhost:3001`).
  * **Netwerken**: `frontend-net` en `db-net`.

* **`poll-db` (Database)**:
  * **Technologie**: MySQL `8.0.23`.
  * **Docker Setup**: Geconfigureerd met een container `healthcheck` (`mysqladmin ping`) om de gereedheid van de databasedienst te verifiëren.
  * **Poortmapping**: Geen (volledig geïsoleerd van host; interne toegang via DNS `poll-db:3306`).
  * **Netwerk**: `db-net`.

* **`poll-backup` (Geautomatiseerde Back-up)**:
  * **Technologie**: Databasus (`databasus/databasus:latest`).
  * **Docker Setup**: Direct geconfigureerd in `docker-compose.yml` (geen aangepaste Dockerfile nodig). Verbindt met `poll-db` via `db-net`, genereert geplande database-back-ups en ondersteunt lokale/externe opslag met meldingen bij succes of fouten.
  * **Poortmapping**: `"4005:4005"` (Databasus-beheerdersdashboard bereikbaar via `http://localhost:4005`).
  * **Netwerk**: `db-net`.

---

### 4. Containercommunicatie & Netwerkstrategie

De applicatie maakt gebruik van Docker Network bridge-drivers om intern databaseverkeer te isoleren en communicatie tussen frontend en backend mogelijk te maken:

* **`frontend-net`**: Bridge-netwerk dat `poll-client` en `poll-server` verbindt.
* **`db-net`**: Bridge-netwerk dat `poll-server`, `poll-db` en `poll-backup` verbindt.

#### Handmatige opdrachten voor netwerkcreatie:
```bash
docker network create frontend-net
docker network create db-net
```

---

### 5. Overzicht van Poortmappingen

| Dienst | Hostpoort | Containerpoort | Poortmapping (`ports:`) | Doel |
|---|---|---|---|---|
| `poll-client` | 80 | 80 | `"80:80"` | Toegang tot React web UI in browser via `http://localhost` |
| `poll-server` | 3001 | 3000 | `"3001:3000"` | Ontvangt API-verzoeken op `http://localhost:3001` |
| `poll-db` | Geen | 3306 | Geen (Geïsoleerd) | Geïsoleerde MySQL-communicatie via `poll-db:3306` |
| `poll-backup` | 4005 | 4005 | `"4005:4005"` | Toegang tot Databasus-dashboard via `http://localhost:4005` |

---

### 6. Omgevingsvariabelen (`.env`)

Maak een `.env`-bestand aan in de hoofdmap van het project voor lokale uitvoering:

```env
DATABASE_URL=mysql://USER:PASSWORD@poll-db:3306/poll_manager_db

DB_NAME=poll_manager_db
DB_USER=user
DB_PASSWORD=password
DB_PORT=3306

FRONTEND_PORT=3000
BACKEND_PORT=3001
BACKUP_PORT=4005
```

---

### 7. Uitvoeringsopdrachten

Om images te bouwen en alle diensten automatisch te starten:

```bash
# Bouw alle aangepaste container-images
docker compose build

# Start containers in de achtergrond
docker compose up -d
```

---

### 8. Referenties & Technische Bronnen

De architectuur en implementatie van dit project zijn gebaseerd op de volgende technische bronnen:

* **Express.js & Node.js Containerisatie**:
  * [Running an Express server in Docker (Medium)](https://medium.com/@anuragabcr/running-an-express-server-in-docker-8fa51fbd2b61)
* **MySQL Database Containerisatie & Volumebeheer**:
  * [MySQL Dockerfile & Container Setup (Dev.to)](https://dev.to/vishak369/mysql-dockerfile-docker-container-1phb)
  * [Official MySQL Docker Image Documentation (Docker Hub)](https://hub.docker.com/_/mysql)
  * [MySQL Persistent Storage with Docker Volumes (Dev.to)](https://dev.to/deborahemeni1/run-a-mysql-container-with-persistent-storage-using-docker-volumes-49ma)
* **Docker Netwerken & Communicatie tussen Containers**:
  * [Docker Network: O Guia Definitivo (Dev.to)](https://dev.to/rflpazini/docker-network-o-guia-definitivo-para-conectar-seus-containers-1h03)
  * [Integrar aplicações entre contêineres Docker (Medium)](https://labub.medium.com/integrar-minhas-aplica%C3%A7%C3%B5es-entre-cont%C3%AAineres-docker-c959d353e86a)
* **Data Delen & Back-upstrategieën**:
  * [Sharing Data Between Docker Containers (CloudSigma)](https://www.cloudsigma.com/pt/blog/sharing-data-between-docker-containers)
  * [Docker Volumes & Network Management (Medium)](https://medium.com/@habbema/docker-volumes-network-5311bf74918c)
  * [How to Backup MySQL in Docker: 5 Strategies (Medium)](https://medium.com/@x0goe/how-to-backup-mysql-in-docker-5-strategies-that-actually-work-0e8c003d261a)
* **Databasus Documentatie**:
  * [Databasus Official Repository (GitHub)](https://github.com/databasus/databasus)
  * [Databasus Open Source Backup Tool (Medium)](https://medium.com/@pawale7663/databasus-open-source-backup-tool-for-postgresql-mysql-and-mongodb-c3566ceb9c48)
* **React.js Frontend Containerisatie**:
  * [How to Dockerize a React App (Docker Blog)](https://www.docker.com/blog/how-to-dockerize-react-app/)
  * [Containerizing React.js App with Docker (Medium)](https://medium.com/@kiruthikaganesan757/containerizing-my-react-js-app-with-docker-00814df009b6)
