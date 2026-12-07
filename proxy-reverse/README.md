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
  - "traefik.http.routers.dashboard.rule=Host(`dashboard.localhost`) || (Host(`laptop-2ikq03qo.tail13c765.ts.net`) && (PathPrefix(`/dashboard`) || PathPrefix(`/api`)))"
  - "traefik.http.routers.dashboard.service=api@internal"
  - "traefik.http.routers.dashboard.middlewares=dashboard-auth"
  - "traefik.http.middlewares.dashboard-auth.basicauth.users=${BASIC_AUTH_USERS}"
```

---

### 3. Auxiliary Services (`statische-pagina`, `my-game`, `groenwinkel`)
* **Custom Dockerfiles**: Each service uses a dedicated `Dockerfile` tailored to its runtime requirements.
* **Network Isolation**: All three containers reside on `proxy-net`, maintaining internal communication with Traefik without direct port exposure.
* **Subdomain Mapping**:
  * `statische-pagina`
  * `my-game`
  * `groenwinkel`
  * `portfolio-react`

---

### 4. Poll Manager Architecture & Backend Isolation

#### 4.1 Frontend Routing (`poll-client`)
Connected to `frontend-net` and `proxy-net`. Configured with Traefik labels to serve traffic under `http://poll-manager.localhost`:
```yaml
labels:
  - "traefik.enable=true"
  - "traefik.http.routers.poll-client.rule=Host(`poll-client.localhost`) || (Host(`laptop-2ikq03qo.tail13c765.ts.net`) && (PathPrefix(`/poll-client`) || PathPrefix(`/assets`) || PathPrefix(`/static`) || PathPrefix(`/polls`) || PathPrefix(`/api/polls`)))"
  - "traefik.http.middlewares.poll-strip.stripprefix.prefixes=/poll-client"
  - "traefik.http.middlewares.poll-add-slash.redirectregex.regex=^(https?://[^/]+/poll-client)$$"
  - "traefik.http.middlewares.poll-add-slash.redirectregex.replacement=$${1}/"
  - "traefik.http.services.poll-client.loadbalancer.server.port=80"
  - "traefik.http.routers.poll-client.middlewares=poll-client-auth,poll-add-slash,poll-strip"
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

### 5. Tailscale & Tailscale Funnel Integration (Traefik)

The infrastructure uses **Tailscale Funnel** integrated directly with the **Traefik** container to securely expose local applications (`.localhost`) to the public internet via the HTTPS domain `laptop-2ikq03qo.tail13c765.ts.net`.

### 📌 Operating Mechanism in `docker-compose.yml`:

#### 5.1. Communication via Host Socket (`tailscaled.sock`):
   - `/var/run/tailscale/tailscaled.sock:/var/run/tailscale/tailscaled.sock:ro`
   - The Tailscale daemon runs directly on the host machine. Mapping the `.sock` file allows the Traefik container to interact directly with the operating system's Tailscale instance.

#### 5.2. Network Permissions and TUN Device:
   - `/dev/net/tun:/dev/net/tun`
   - `cap_add: [NET_ADMIN, NET_RAW]`
   - Grants kernel-level network administration permissions to Traefik to create and manage the virtual network interface for the VPN tunnel.

#### 5.3. Automatic Public Exposure via Environment Variables:
   - `TS_AUTHKEY=laptop-2ikq03qo.tail13c765.ts.net`: Identifies and binds the node to the Tailnet.
   - `TS_EXTRA_ARGS=--funnel=80`: Enables the **Tailscale Funnel** feature on port 80, routing public HTTPS traffic to Traefik's internal port 80.
   - `TS_STATE_DIR=/var/lib/tailscale`: Persists Tailscale credentials and connection state in a local volume.

#### 5.4. Unified Routing (`.localhost` and Tailscale):
   - Traefik combines `Host` and `PathPrefix` rules to serve applications both locally and remotely:
     `Host('portfolio.localhost') || (Host('laptop-2ikq03qo.tail13c765.ts.net') && PathPrefix('/portfolio'))`

---

### 6. Environment Credentials & `.env` Files
Each project root (`poll-manager`, `note-taking`, `proxy-reverse`) contains a `.env` file declaring the authentication credentials:
* **Username**: `admin`
* **Password**: `123456`
* **Variable**: `BASIC_AUTH_USERS` (storing the htpasswd MD5 hash).

---

### 7. References
- [Traefik Blog: Exploring the Tailscale & Traefik Proxy Integration](https://traefik.io/blog/exploring-the-tailscale-traefik-proxy-integration)
- [Tailscale Documentation: Traefik Certificates](https://tailscale.com/docs/integrations/web-servers/traefik/traefik-certificates)
- [Tailscale Documentation: Connect a Docker Container](https://tailscale.com/docs/features/containers/docker/how-to/connect-docker-container)
- [TechJunky Guide: Set up Tailscale with Docker Compose](https://www.techjunky.nl/2025/11/08/set-up-tailscale-with-docker-compose/)
- [Phase Documentation: Self-Hosting with Tailscale](https://docs.phase.dev/self-hosting/tailscale)
---