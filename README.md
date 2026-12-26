# scoreboard

A simple browser-based scoreboard for board games. The interface is in Polish by default; use the Polish and English flag buttons to switch languages.

## Run

No build or package installation is needed. From the project directory, start a local web server:

```sh
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in your browser. You can also open `index.html` directly. An internet connection is needed to load Tailwind CSS and the Inter font from their CDNs.

## Use

- Add players by entering a name and clicking **Dodaj gracza** (or pressing Enter). The first visit starts with sample players.
- Enter a score in each player's round cell. Totals and the leader update automatically; scores are saved in the browser.
- Remove an individual player with the **×** beside their name.
- Click **Wyczyść wyniki** to clear scores while keeping the players, or **Resetuj wszystko** to remove the players and scores.
