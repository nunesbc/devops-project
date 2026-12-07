# DevOps Project: Self-Hosted Architecture / Projeto DevOps: Complete Architecture, Configuration & Integration Guide

This repository documents a production-ready, self-hosted DevOps infrastructure operating on a modular, multi-container architecture. All services are orchestrated via **Docker Compose** and routed through **Traefik v3.7 Reverse Proxy**.

---

### Deployment & Execution Commands

1. **Create Docker Networks**:
   ```bash
   docker network create proxy-net
   docker network create frontend-net
   docker network create db-net
   ```

2. **Container Compilation and Startup**:
   ```bash
   # Navigate to proxy-reverse directory
   # Build and start all custom images
   docker compose up -d --build

   ```

3. **Service Verification**:
   Access Traefik interface at `http://dashboard.localhost` or browse to mapped domains on port 80.

---

## 1. Project Overview & Requirements

The project's objective is to run a secure, modular, and easily reproducible self-hosted ecosystem that meets the following requirements:

* **Centralized Reverse Proxy**: Traefik manages HTTP traffic on port `80`, routing requests to each service based on host headers.
* **Dynamic Daemon Listening (`docker.sock`)**: Traefik listens directly to the Docker daemon socket (`/var/run/docker.sock`) to discover running containers, parse routing labels, and update routes dynamically without service interruption.
* **Unified BasicAuth Middleware**: Public applications utilize Traefik's `basicauth` middleware fed via environment variables (`BASIC_AUTH_USERS=${BASIC_AUTH_USERS}`), enforcing global HTTP authentication (`admin` / `123456`) across ingress endpoints.
* **Explicit Exposure (`--providers.docker.exposedbydefault=false`)**: Security best practice ensuring no container is automatically exposed to the internet or local proxy. Every public service must explicitly declare the label `traefik.enable=true`.
* **Network Isolation**: Clear separation between public networks and internal database networks (`proxy-net`, `frontend-net`, `db-net`).
* **Static Presentation Page**: Static service (`statische-pagina`) detailing the DevOps infrastructure specifications.
* **Full-Stack Application with Database**: `poll-manager` utilizes MySQL 8.0 isolated on the internal network and a Node.js backend.
* **Automated Backup Strategy**: Uses the Databasus tool (`poll-backup`) for database backup scheduling and preservation.
* **Interactive Applications**: Includes an interactive web game (`my-game`), a produce ordering system (`groenwinkel`), and a note-taking manager (`portfolio-react`).
* **Automated Deployment**: Initialization and management of all services via Docker Compose with a single command (`docker compose up -d`).

---

## 2. Route Mapping & Domain Table (Paths)

The table below lists the services configured in Traefik, their local subdomains, and the applied protection level:

| Application / Service | Local Path (`.localhost`) | Public Path (Tailscale Funnel) | Access / Authentication |
| :--- | :--- | :--- | :--- |
| **Static Page** | `http://devops-project.localhost` *(or `http://devops.localhost`)* | `https://laptop-2ikq03qo.tail13c765.ts.net/` | 🔐 BasicAuth (`admin:123456`) |
| **My Game** | `http://my-game.localhost` *(or `http://mygame.localhost`)* | `https://laptop-2ikq03qo.tail13c765.ts.net/my-game/` | 🔐 BasicAuth (`admin:123456`) |
| **Groenwinkel** | `http://groenwinkel.localhost` | `https://laptop-2ikq03qo.tail13c765.ts.net/groenwinkel/` | 🔐 BasicAuth (`admin:123456`) |
| **Poll Manager (Frontend)** | `http://poll-manager.localhost` | `https://laptop-2ikq03qo.tail13c765.ts.net/poll-client/` | 🔐 BasicAuth (`admin:123456`) |
| **Portfolio React (About Me)** | `http://about-me.localhost` *(or `http://about-me.localhost`)* | `https://laptop-2ikq03qo.tail13c765.ts.net/about-me/` | 🔐 BasicAuth (`admin:123456`) |
| **Traefik Dashboard** | `http://dashboard.localhost` | `https://laptop-2ikq03qo.tail13c765.ts.net/dashboard/` | 🔐 BasicAuth (`admin:123456`) |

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
└── portfolio-react/         # React.js Frontend with Nginx
    ├── Dockerfile           # Multi-stage build (node:18-alpine -> nginx:alpine)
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

### 4.4 Portfolio-react
* **Domain**: `http://about-me.localhost`
* **Objective**: Implement a single-page application built with React and served via Nginx Alpine.
* **Performance Optimization**: Serviced via `nginx:alpine`, consuming less than 20 MB of RAM while running and delivering sub-millisecond asset response times.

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

## 6. Tailscale & Tailscale Funnel Integration

The infrastructure integrates **Tailscale Funnel** directly into the **Traefik** reverse proxy container. This exposes local `.localhost` microservices securely to the public internet via the HTTPS domain `laptop-2ikq03qo.tail13c765.ts.net` without exposing raw ports or managing manual SSL certificates.

```
                  +-----------------------------------+
                  |      PUBLIC INTERNET ACCESS       |
                  | laptop-2ikq03qo.tail13c765.ts.net |
                  +-----------------+-----------------+
                                    |
                                    v (HTTPS / Funnel Port 80)
+-----------------------------------+-----------------------------------+
| HOST MACHINE (Linux Kernel)                                           |
|                                                                       |
|  Tailscale Daemon (/var/run/tailscale/tailscaled.sock)                |
|  TUN Network Device (/dev/net/tun)                                    |
|                                                                       |
|  +-----------------------------------------------------------------+  |
|  | TRAEFIK V3.7 REVERSE PROXY CONTAINER                            |  |
|  |                                                                 |  |
|  | Socket Mount: /var/run/tailscale/tailscaled.sock:ro             |  |
|  | Environment: TS_EXTRA_ARGS=--funnel=80                          |  |
|  | Caps: NET_ADMIN, NET_RAW                                        |  |
|  +--+------------+------------+------------+------------+---------+  |
|     |            |            |            |            |             |
|     v            v            v            v            v             |
| +-------+    +-------+    +-------+    +-------+    +-------+         |
| |static |    |my-game|    |groen- |    | poll- |    |portfo-|         |
| |pagina |    |       |    |winkel |    |client |    | lio   |         |
| +-------+    +-------+    +-------+    +---+---+    +-------+         |
|                                            | (frontend-net)           |
|                                            v                          |
|                                      +-----------+                    |
|                                      |poll-server| (Internal API)     |
|                                      +-----+-----+                    |
|                                            | (db-net)                 |
|                                      +-----+-----+                    |
|                                      |  poll-db  | (MySQL 8.0)        |
|                                      +-----------+                    |
+-----------------------------------------------------------------------+
```

### 📌 Implementation & Configuration Details (`docker-compose.yml`):

1. **Host Daemon Socket Sharing (`tailscaled.sock`)**:
   - Volume mount: `/var/run/tailscale/tailscaled.sock:/var/run/tailscale/tailscaled.sock:ro`
   - The Tailscale daemon runs natively on the host system. Mounting its control socket inside the Traefik container enables Traefik to interact directly with the host's Tailscale instance.

2. **Network Capabilities & TUN Device Access**:
   - Device mapping: `/dev/net/tun:/dev/net/tun`
   - Capabilities: `cap_add: [NET_ADMIN, NET_RAW]`
   - Grants kernel-level network administration privileges to Traefik, allowing it to create, manage, and route traffic through virtual VPN interfaces.

3. **Automatic Exposure via Environment Variables**:
   - `TS_AUTHKEY=laptop-2ikq03qo.tail13c765.ts.net`: Authenticates and binds the node to the designated Tailnet.
   - `TS_EXTRA_ARGS=--funnel=80`: Enables **Tailscale Funnel** on port 80, creating an encrypted public HTTPS tunnel pointing to Traefik's internal HTTP entrypoint.
   - `TS_STATE_DIR=/var/lib/tailscale`: Persists Tailscale node state and authentication tokens inside a Docker volume.

4. **Unified Ingress Rules (`.localhost` & Tailscale)**:
   - Traefik routers combine `Host` rules for local development with `PathPrefix` rules for public Tailscale access:
     ```yaml
     - "traefik.http.routers.portfolio-react.rule=Host(`portfolio.localhost`) || Host(`about-me.localhost`) || (Host(`laptop-2ikq03qo.tail13c765.ts.net`) && PathPrefix(`/about-me`))"
     ```

---
