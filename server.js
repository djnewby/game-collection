import express from 'express';

const app = express();
app.set("view engine", "ejs");
const PORT = process.env.PORT || 3001;
app.use(express.urlencoded({ extended: false }));

// Game Collection request logger middleware
function projectLogger(req, res, next) {
    const time = new Date().toLocaleTimeString();

    console.log(
        `[GAME COLLECTION] ${time} | ${req.method} ${req.path}`
    );

    next();
}

app.use(projectLogger);

function escapeHTML(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}


const games = [
    {
        id: 1,
        title: "Grand Theft Auto V",
        genre: "Action-Adventure",
        platform: "PlayStation 5",
        status: "Owned",
        image: "/images/gta5.jpg"
    },
    {
        id: 2,
        title: "NBA 2K26",
        genre: "Sports",
        platform: "PlayStation 5",
        status: "Playing",
        image: "/images/nba2k26.jpg"
    },
    {
        id: 3,
        title: "Call of Duty: Black Ops 6",
        genre: "First-Person Shooter",
        platform: "PlayStation 5",
        status: "Completed",
        image: "/images/blackops6.jpg"
    },
    {
        id: 4,
        title: "Red Dead Redemption 2",
        genre: "Action-Adventure",
        platform: "PlayStation 5",
        status: "Want to Play",
        image: "/images/rdr2.jpg"
    },
    {
        id: 5,
        title: "Marvel's Spider-Man 2",
        genre: "Action-Adventure",
        platform: "PlayStation 5",
        status: "Owned",
        image: "/images/spiderman2.jpg"
    }
];

app.use(express.static("public"));

//Home
app.get('/', (req, res) => {
    res.render('home', {
        pageTitle: 'My Game Collection',
        totalGames: games.length
    });
});


//About
app.get('/about', (req, res) => {
    res.render('about', {
        pageTitle: "About My Game Collection",
        welcomeMessage: "Welcome to my personal video game collection! This app helps me keep track of the games I own, the games I have completed, and the games I want to play in the future."
    });
});


//Games
app.get('/games', (req, res) => {
    res.render('games', {
        pageTitle: 'My Game Collection',
        games: games
    });
});

// Wishlist
app.get('/wishlist', (req, res) => {
    const wishlistGames = games.filter(
        game => game.status === "Want to Play"
    );

    res.render('wishlist', {
        pageTitle: "My Game Wishlist",
        games: wishlistGames
    });
});

app.get("/api/games", (req, res) => {
    res.json(games);
});

// Recommendation form
app.get("/recommend", (req, res) => {
    res.render("recommend", {
        pageTitle: "Recommend a Game"
    });
});

app.post("/recommend", (req, res) => {
    const gameTitle = req.body.gameTitle;
    const genre = req.body.genre;
    const reason = req.body.reason;

    if (
        typeof gameTitle !== "string" ||
        typeof genre !== "string" ||
        typeof reason !== "string" ||
        !gameTitle.trim() ||
        !genre.trim() ||
        !reason.trim()
    ) {
        return res.status(400).send(
            "Please complete all required fields."
        );
    }

    console.log("New game recommendation received.");
    console.log("Game:", gameTitle);
    console.log("Genre:", genre);
    console.log("Reason:", reason);

    res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <title>Recommendation Received</title>
            <link rel="stylesheet" href="/css/styles.css">
        </head>
        <body>
            <main>
                <h1>Recommendation Received!</h1>

                <p>
                    Thank you for recommending
                    <strong>${escapeHTML(gameTitle)}</strong>!
                </p>

                <p>
                    Genre: ${escapeHTML(genre)}
                </p>

                <p>
                    Your reason: ${escapeHTML(reason)}
                </p>

                <p>
                    Your game recommendation has
                    been received.
                </p>

                <a href="/recommend">
                    Recommend Another Game
                </a>
            </main>
        </body>
        </html>
    `);
});

// Fallback 404 handler
app.use((req, res) => {
    res.status(404).render("404", {
        pageTitle: "Page Not Found"
    });
});

// Centralized 500 error handler
app.use((err, req, res, next) => {
    console.error("[Application Error]", err);

    if (res.headersSent) {
        return next(err);
    }

    res.status(500).render("500", {
        pageTitle: "Something Went Wrong"
    });
});
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});