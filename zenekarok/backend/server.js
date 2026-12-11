
const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
});

// Összes zenekar lekérdezése
app.get("/zenekar", async (req, res) => {
    try {
        const [eredmeny] = await db.query(
            "SELECT * FROM zenekarok"
        );

        res.status(200).json(eredmeny);

    } catch (hiba) {
        res.status(500).json({
            hiba: "Hiba történt a zenekarok lekérdezésekor."
        });
    }
});

// Új zenekar hozzáadása
app.post("/ujzenekar", async (req, res) => {
    try {
        const {
            nev,
            stilus_id,
            orszag,
            varos,
            aktiv_evek,
            tagok,
            legsikeresebb_album,
            kep_url
        } = req.body;

        if (
            !nev ||
            stilus_id === undefined ||
            stilus_id === null ||
            !orszag ||
            !varos ||
            !aktiv_evek ||
            !tagok ||
            !legsikeresebb_album ||
            !kep_url
        ) {
            return res.status(400).json({
                uzenet: "Hiányos adatok."
            });
        }

        const [maxId] = await db.query(
            "SELECT MAX(id) AS maxId FROM zenekarok"
        );

        const ujId = maxId[0].maxId + 1;

        await db.query(
            `INSERT INTO zenekarok
            (id, nev, stilus_id, orszag, varos, aktiv_evek,
            tagok, legsikeresebb_album, kep_url)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                ujId,
                nev,
                stilus_id,
                orszag,
                varos,
                aktiv_evek,
                tagok,
                legsikeresebb_album,
                kep_url
            ]
        );

        res.status(201).json({
            id: ujId
        });

    } catch (hiba) {
        res.status(500).json({
            hiba: "Hiba történt a zenekar hozzáadásakor."
        });
    }
});

// Zenei stílusok lekérdezése
app.get("/stilusok", async (req, res) => {
    try {
        const [eredmeny] = await db.query(
            "SELECT stilus_neve FROM stilusok"
        );

        res.status(200).json(eredmeny);

    } catch (hiba) {
        res.status(500).json({
            hiba: "Hiba történt a stílusok lekérdezésekor."
        });
    }
});

app.get("/", (req, res) => {
    res.send("A Rockzenekar API mukodik!");
});

// Szerver indítása
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`A szerver elindult a ${PORT}-es porton.`);
});
