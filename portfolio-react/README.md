# Portfolio React Container - Documentation and Dockerfile

## 🇬🇧 English Version

This repository contains the containerization configuration for **Portfolio React** (based on [Bárbara Cristina Nunes](https://barbaracristinanunes.github.io/portfolio-react/)'s project).

The application has been integrated into the microservices and reverse proxy infrastructure (**Traefik**), utilizing a **Multi-Stage Build** strategy in Docker to deliver a lightweight, fast, and secure frontend in a production environment.

---

The **`portfolio-react`** container is responsible for building and serving a **Single Page Application (SPA)** developed in React.js.

### Key Benefits in DevOps Architecture:
* **No authentication conflicts**: As a static application (without dynamic API calls or background JWT tokens), Traefik's **BasicAuth** middleware works seamlessly on first access without password prompt loops.
* **High Performance**: Served directly via **Nginx Alpine**, guaranteeing extremely low RAM consumption (less than 20 MB while running) and minimal latency when serving CSS, JS, and image assets.
* **Subpath and Subdomain Compatibility**: Fully prepared for routing via subdomain (`portfolio.localhost`) or path prefix (`/portfolio` or `/about-me`) through Traefik.

---

## 🇧🇪 / 🇳🇱 Nederlandse Versie (België)

# 🎨 Portfolio React Container - Documentatie en Dockerfile

Deze repository bevat de containerisatieconfiguratie voor de **Portfolio React** (gebaseerd op het project van [Bárbara Cristina Nunes](https://barbaracristinanunes.github.io/portfolio-react/)).

De applicatie is geïntegreerd in de microservices- en reverse proxy-infrastructuur (**Traefik**), waarbij gebruik wordt gemaakt van een **Multi-Stage Build**-strategie in Docker om een lichte, snelle en veilige frontend af te leveren in een productieomgeving.

---

De container **`portfolio-react`** is verantwoordelijk voor het bouwen en serveren van een **Single Page Application (SPA)** ontwikkeld in React.js.

### Belangrijkste voordelen in de DevOps-architectuur:
* **Geen authenticatieconflicten**: Omdat het een statische applicatie is (zonder dynamische API-calls of achtergrond-JWT-tokens), werkt de **BasicAuth**-middleware van Traefik perfect bij de eerste toegang, zonder wachtwoordlussen.
* **Hoge prestaties**: Direct geserveerd via **Nginx Alpine**, wat zorgt voor een zeer laag RAM-verbruik (minder dan 20 MB tijdens uitvoering) en minimale latentie bij het leveren van CSS-, JS- en afbeeldingsbestanden.
* **Compatibiliteit met subpaden en subdomeinen**: Volledig voorbereid voor routing via subdomein (`portfolio.localhost`) of via padprefix (`/portfolio` of `/about-me`) via Traefik.