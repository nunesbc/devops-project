#  Groenwinkel Web App (groenwinkel)

## 🇬🇧 English Version

This container hosts the **Groenwinkel** web application, built using vanilla JavaScript, designed to allow users to place an order at a vegetable shop via the `Groenwinkel.html` page.

---

## 1. Overview and Purpose

The application provides a simple interactive interface for managing vegetable orders in a virtual store.

---

## 2. Main Features

* **Add Vegetables**: Add the selected vegetable to the table with the amount specified by the user.
* **Update Quantity**: Update the quantity of selected vegetables.
* **Remove Items**: Remove selected vegetables from the table.
* **Price Calculation**: Display the price of the selected vegetable as well as the total price to be paid.
* **Input Validation**: Restrict input fields to numbers only.

---

## 3. Dockerfile Configuration and Deployment

The application is static and served using Nginx on Alpine Linux.

### Dockerfile

```dockerfile
FROM nginx:alpine
COPY . /usr/share/nginx/html/
EXPOSE 80
```

### Container Specifications
* **Base Image**: `nginx:alpine`
* **Destination Directory**: `/usr/share/nginx/html/`
* **Exposed Port**: `80`
* **Network**: Connected to the `proxy-net` network for internal routing via Traefik.

---

## 🇧🇪 / 🇳🇱 Nederlandse Versie (België)

Deze container host de **Groenwinkel** webtoepassing, gebouwd met behulp van vanilla JavaScript, om gebruikers in staat te stellen een bestelling te plaatsen bij een groentewinkel via de pagina `Groenwinkel.html`.

---

## 1. Overzicht en Doelstelling

De toepassing biedt een eenvoudige interactieve interface voor het beheren van groentebestellingen in een virtuele winkel.

---

## 2. Belangrijkste Functionaliteiten

* **Groenten Toevoegen**: Voeg de geselecteerde groente toe aan de tabel met het door de gebruiker opgegeven aantal.
* **Aantal Bijwerken**: Werk het aantal geselecteerde groenten bij.
* **Items Verwijderen**: Verwijder de geselecteerde groente uit de tabel.
* **Prijsberekening**: Toon de prijs van de geselecteerde groente alsook de totale te betalen prijs.
* **Invoer-validatie**: Beperk het invoerveld tot uitsluitend getallen.

---

## 3. Dockerfile-configuratie en Deployment

De toepassing is statisch en wordt geserveerd met behulp van Nginx op Alpine Linux.

### Dockerfile

```dockerfile
FROM nginx:alpine
COPY . /usr/share/nginx/html/
EXPOSE 80
```

### Containerspecificaties
* **Basis Image**: `nginx:alpine`
* **Doeldirectory**: `/usr/share/nginx/html/`
* **Gepubliceerde Poort**: `80`
* **Netwerk**: Verbonden met het `proxy-net`-netwerk voor interne routering via Traefik.
