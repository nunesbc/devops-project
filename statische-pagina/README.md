# Static Page (statische-pagina)

## 🇬🇧 English Version

This application consists of a static web page dedicated to describing the **Projectopdracht DevOps: self-hosted setup**.

---

## 1. Overview and Purpose

The `statische-pagina` is a static web service created to present and document the specifications of the infrastructure project **Projectopdracht DevOps: self-hosted setup**.

---

## 2. Dockerfile Configuration and Deployment

The service is packaged using the official **Nginx** image to serve static web content.

### Dockerfile

```dockerfile
FROM nginx
COPY . /usr/share/nginx/html/
EXPOSE 80
```

### Container Specifications
* **Base Image**: `nginx`
* **Destination Directory**: `/usr/share/nginx/html/`
* **Exposed Port**: `80`
* **Network**: Connected to the `proxy-net` network to enable internal routing via the Traefik reverse proxy using a dedicated domain.

---

## 🇧🇪 / 🇳🇱 Nederlandse Versie (België)

Deze toepassing bestaat uit een statische webpagina die gewijd is aan de beschrijving van de **Projectopdracht DevOps: self-hosted setup**.

---

## 1. Overzicht en Doel

De `statische-pagina` is een statische webdienst die is ontwikkeld om de specificaties van het infrastructuurproject **Projectopdracht DevOps: self-hosted setup** te presenteren en te documenteren.

---

## 2. Dockerfile-configuratie en Deploy

De dienst is verpakt met behulp van de officiële **Nginx** image om statische webinhoud te serveren.

### Dockerfile

```dockerfile
FROM nginx
COPY . /usr/share/nginx/html/
EXPOSE 80
```

### Containerspecificaties
* **Basis Image**: `nginx`
* **Bestemmingsmap**: `/usr/share/nginx/html/`
* **Zichtbare Poort (Exposed)**: `80`
* **Netwerk**: Verbonden met het `proxy-net` netwerk om interne routing via de Traefik reverse proxy via een specifiek domein mogelijk te maken.
