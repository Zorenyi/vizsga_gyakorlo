const express = require("express");
const cors = require("cors");
const db = require("./db");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/bolygok", async (req, res) => {
    try {
        const [eredmeny] = await db.query(`
            SELECT bolygok.*, bolygo_tipusok.tipus_neve
            FROM bolygok
            INNER JOIN bolygo_tipusok ON bolygok.tipus_id = bolygo_tipusok.tipus_id
            ORDER BY bolygok.bolygo_id
        `);
        res.status(200).json(eredmeny);
    } catch (error) {
        res.status(500).json({ error: "Adatbázis hiba történt." });
    }
});

app.delete("/api/torles", async (req, res) => {
    try {
        const { bolygo_id } = req.body;

        if (!bolygo_id) {
            return res.status(400).json({ message: "A bolygó ID megadása kötelező." });
        }

        const [eredmeny] = await db.query(
            "DELETE FROM bolygok WHERE bolygo_id = ?",
            [bolygo_id]
        );

        if (eredmeny.affectedRows === 0) {
            return res.status(404).json({ message: "Nincs ilyen bolygó az adatbázisban." });
        }

        res.status(200).json({ message: "Sikeres törlés!", result: eredmeny });
    } catch (error) {
        res.status(500).json({ error: "Adatbázis hiba történt." });
    }
});

app.post("/api/ujbolygo", async (req, res) => {
    try {
        const {
            neve,
            tipus_id,
            tomeg,
            egyenlitori_sugar,
            holdak_szama,
            nap_tavolsag,
            fold_tavolsag,
            leiras,
            url
        } = req.body;

        if (
            !neve || tipus_id === undefined || tipus_id === "" ||
            tomeg === undefined || tomeg === "" ||
            egyenlitori_sugar === undefined || egyenlitori_sugar === "" ||
            holdak_szama === undefined || holdak_szama === "" ||
            nap_tavolsag === undefined || nap_tavolsag === "" ||
            !leiras || !url
        ) {
            return res.status(400).json({ error: "A név megadása kötelező" });
        }

        const [eredmeny] = await db.query(
            `INSERT INTO bolygok
            (neve, tipus_id, tomeg, egyenlitori_sugar, holdak_szama, nap_tavolsag, fold_tavolsag, leiras, url)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [neve, tipus_id, tomeg, egyenlitori_sugar, holdak_szama, nap_tavolsag,
                fold_tavolsag === "" || fold_tavolsag === undefined ? null : fold_tavolsag,
                leiras, url]
        );

        res.status(201).json({ message: "Sikeres beszúrás!", insertId: eredmeny.insertId });
    } catch (error) {
        res.status(500).json({ error: "Adatbázis hiba történt." });
    }
});

app.get("/api/tipus", async (req, res) => {
    try {
        const [eredmeny] = await db.query(
            "SELECT tipus_id, tipus_neve FROM bolygo_tipusok ORDER BY tipus_id"
        );
        res.status(200).json(eredmeny);
    } catch (error) {
        res.status(500).json({ error: "Adatbázis hiba történt." });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`A szerver fut a ${PORT}-es porton.`);
});
