# Rock Paper Scissors Lizard Spock (my-game)

## 🇬🇧 English Version

Deze container host de toepassing voor het spel **Rock Paper Scissors Lizard Spock** ("Blad, Steen, Schaar, Hagedis, Spock"), een uitbreiding van het klassieke "Blad, Steen, Schaar" ontworpen om meer uitkomstcombinaties te bieden en de kans op een gelijkspel te verminderen tot minder dan 50%.

---

## 1. Overzicht en Concept

Het spel volgt de populaire regels uit de serie *The Big Bang Theory*. Door twee nieuwe opties (Hagedis en Spock) toe te voegen aan de drie traditionele opties, breidt het spel de strategische mogelijkheden uit en vermindert het frequente gelijke spelen.

* **Videoreferentie (regels)**: [Bekijk op YouTube](https://www.youtube.com/watch?v=Kov2G0GouBw)

---

## 2. Spelregels

De interacties tussen de keuzes werken volgens de volgende logica:

* **Schaar** knipt **Blad** (`Scissors cut Paper`)
* **Blad** bedekt **Steen** (`Paper covers Rock`)
* **Steen** verplettert **Hagedis** (`Rock crushes Lizard`)
* **Hagedis** vergiftigt **Spock** (`Lizard poisons Spock`)
* **Spock** verbrijzelt **Schaar** (`Spock smashes Scissors`)
* **Schaar** onthoofdt **Hagedis** (`Scissors decapitate Lizard`)
* **Hagedis** eet **Blad** (`Lizard eats Paper`)
* **Blad** weerlegt **Spock** (`Paper disproves Spock`)
* **Spock** verdampt **Steen** (`Spock vaporizes Rock`)
* **Steen** verbrijzelt **Schaar** (`Rock crushes Scissors`)

---

## 3. Functionaliteiten van de Toepassing

### Verplichte Functionaliteiten (Must-Have)
* **Selectie van de Zet**: 5 individuele knoppen voor de keuze van de speler.
* **Zet van de Computer**: Knop die de automatische keuze van de CPU activeert en de winnaar bepaalt.
* **Overwinningsfeedback**: Melding van de winnaar geïntegreerd in de interface (zonder gebruik van `alert` dialoogvensters).
* **Reset**: Knop om de wedstrijd op elk moment te herstarten.

### Optionele Functionaliteiten / Verbeteringen (Nice-To-Have)
* Verbeterde grafische interface en visuele elementen.
* Alternatief tekstveld voor het invoeren van de zetten door de gebruiker.
* Visuele accentuering (highlight) op de knop van de actieve keuze.
* Schaalbare codearchitectuur voor het toevoegen van nieuwe keuzes zonder overmatige opstapeling van voorwaarden (`if`).
* Ondersteuning voor het verwerken van complexe regels.

---

## 4. Dockerfile-configuratie en Deploy

De dienst wordt verpakt met behulp van Nginx op Alpine Linux om statische webinhoud te serveren.

### Dockerfile

```dockerfile
FROM nginx:alpine
COPY . /usr/share/nginx/html/
EXPOSE 80
```

### Containerspecificaties
* **Base Image**: `nginx:alpine`
* **Doeldirectory**: `/usr/share/nginx/html/`
* **Gepoorte Poort**: `80`
* **Netwerk**: Geïntegreerd in het interne netwerk `proxy-net` voor routing via Traefik.

---

## 🇧🇪 / 🇳🇱 Nederlandse Versie (België)

Deze container host de toepassing voor het spel **Rock Paper Scissors Lizard Spock** ("Blad, Steen, Schaar, Hagedis, Spock"), een uitbreiding van het klassieke "Blad, Steen, Schaar" ontworpen om meer uitkomstcombinaties te bieden en de kans op een gelijkspel te verminderen tot minder dan 50%.

---

## 1. Overzicht en Concept

Het spel volgt de populaire regels uit de serie *The Big Bang Theory*. Door twee nieuwe opties (Hagedis en Spock) toe te voegen aan de drie traditionele opties, breidt het spel de strategische mogelijkheden uit en vermindert het frequente gelijke spelen.

* **Videoreferentie (regels)**: [Bekijk op YouTube](https://www.youtube.com/watch?v=Kov2G0GouBw)

---

## 2. Spelregels

De interacties tussen de keuzes werken volgens de volgende logica:

* **Schaar** knipt **Blad** (`Scissors cut Paper`)
* **Blad** bedekt **Steen** (`Paper covers Rock`)
* **Steen** verplettert **Hagedis** (`Rock crushes Lizard`)
* **Hagedis** vergiftigt **Spock** (`Lizard poisons Spock`)
* **Spock** verbrijzelt **Schaar** (`Spock smashes Scissors`)
* **Schaar** onthoofdt **Hagedis** (`Scissors decapitate Lizard`)
* **Hagedis** eet **Blad** (`Lizard eats Paper`)
* **Blad** weerlegt **Spock** (`Paper disproves Spock`)
* **Spock** verdampt **Steen** (`Spock vaporizes Rock`)
* **Steen** verbrijzelt **Schaar** (`Rock crushes Scissors`)

---

## 3. Functionaliteiten van de Toepassing

### Verplichte Functionaliteiten (Must-Have)
* **Selectie van de Zet**: 5 individuele knoppen voor de keuze van de speler.
* **Zet van de Computer**: Knop die de automatische keuze van de CPU activeert en de winnaar bepaalt.
* **Overwinningsfeedback**: Melding van de winnaar geïntegreerd in de interface (zonder gebruik van `alert` dialoogvensters).
* **Reset**: Knop om de wedstrijd op elk moment te herstarten.

### Optionele Functionaliteiten / Verbeteringen (Nice-To-Have)
* Verbeterde grafische interface en visuele elementen.
* Alternatief tekstveld voor het invoeren van de zetten door de gebruiker.
* Visuele accentuering (highlight) op de knop van de actieve keuze.
* Schaalbare codearchitectuur voor het toevoegen van nieuwe keuzes zonder overmatige opstapeling van voorwaarden (`if`).
* Ondersteuning voor het verwerken van complexe regels.

---

## 4. Dockerfile-configuratie en Deploy

De dienst wordt verpakt met behulp van Nginx op Alpine Linux om statische webinhoud te serveren.

### Dockerfile

```dockerfile
FROM nginx:alpine
COPY . /usr/share/nginx/html/
EXPOSE 80
```

### Containerspecificaties
* **Base Image**: `nginx:alpine`
* **Doeldirectory**: `/usr/share/nginx/html/`
* **Gepoorte Poort**: `80`
* **Netwerk**: Geïntegreerd in het interne netwerk `proxy-net` voor routing via Traefik.
