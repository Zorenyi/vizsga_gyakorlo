import { useEffect, useState, type FormEvent } from "react";
import { NavLink, Route, Routes, useNavigate } from "react-router-dom";

const API = "http://localhost:3000";

type Bolygo = {
  bolygo_id: number;
  neve: string;
  tipus_id: number;
  tipus_neve: string;
  tomeg: number | null;
  egyenlitori_sugar: number | null;
  holdak_szama: number | null;
  nap_tavolsag: number | null;
  fold_tavolsag: number | null;
  leiras: string;
  url: string;
};

type BolygoTipus = { tipus_id: number; tipus_neve: string };

function Menu() {
  return (
    <nav className="navbar navbar-expand-md navbar-light site-nav">
      <div className="container justify-content-center">
        <div className="navbar-nav flex-row flex-wrap justify-content-center">
          <NavLink to="/" end className="nav-link">Kezdőoldal</NavLink>
          <NavLink to="/bolygok" className="nav-link">Az égitestek</NavLink>
          <NavLink to="/hozzaadas" className="nav-link">Új égitest felvétele</NavLink>
          <NavLink to="/bolygotorles" className="nav-link">Égitest törlése</NavLink>
        </div>
      </div>
    </nav>
  );
}

function Kezdolap() {
  return (
    <main className="start container">
      <div className="start-content">
        <h1>A Naprendszer bolygói</h1>
        <p>Ismerd meg a Naprendszer bolygóit és azok legfontosabb adatait!</p>
        <div className="d-flex flex-wrap gap-3 justify-content-center mt-4">
          <NavLink className="btn btn-secondary" to="/bolygotorles">Égitestek törlése</NavLink>
          <NavLink className="btn btn-secondary" to="/hozzaadas">Új bolygó rögzítése</NavLink>
          <NavLink className="btn btn-secondary" to="/bolygok">Bolygók megtekintése</NavLink>
        </div>
      </div>
    </main>
  );
}

function BolygokOldal() {
  const [bolygok, setBolygok] = useState<Bolygo[]>([]);
  const [hiba, setHiba] = useState("");

  useEffect(() => {
    fetch(`${API}/bolygok`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Nem sikerült lekérni a bolygókat.");
        return response.json();
      })
      .then((adatok: Bolygo[]) => setBolygok(adatok))
      .catch(() => setHiba("Nem sikerült kapcsolódni a szerverhez. Ellenőrizd, hogy fut-e a backend és az adatbázis!"));
  }, []);

  function utazasiIdo(tavolsag: number | null) {
    if (tavolsag === null || tavolsag === undefined) return "Ehhez a bolygóhoz nincs megadva távolság.";
    if (tavolsag < 1) return "Kevesebb mint 1 nap.";
    return `Körülbelül ${tavolsag.toLocaleString("hu-HU")} napig tartana az utazás.`;
  }

  return (
    <main className="container page-panel">
      <h1>Égitestek listája</h1>
      {hiba && <div className="alert alert-danger">{hiba}</div>}
      {!hiba && bolygok.length === 0 && <p className="text-center">Betöltés...</p>}
      <div className="planet-grid">
        {bolygok.map((bolygo) => (
          <article className="planet-card" key={bolygo.bolygo_id}>
            <div className="planet-heading">
              <strong>{bolygo.neve}</strong>
              <span>{bolygo.tipus_neve} bolygó</span>
            </div>
            <div className="planet-body">
              <p><b>Tömeg:</b> {bolygo.tomeg ?? "Nincs adat"}</p>
              <p><b>Egyenlítői sugár:</b> {bolygo.egyenlitori_sugar ?? "Nincs adat"}</p>
              <p><b>Átlagtávolsága a Naptól:</b> {bolygo.nap_tavolsag ?? "Nincs adat"} AU</p>
              <p><b>Holdak száma:</b> {bolygo.holdak_szama ?? "Nincs adat"}</p>
              <p><b>Távolsága a Földtől:</b> {bolygo.fold_tavolsag ?? "Nincs adat"} AU</p>
              <p className="description">{bolygo.leiras}</p>
              <img src={bolygo.url} alt={bolygo.neve} className="planet-image" />
              <button className="btn btn-outline-secondary w-100 mt-2" onClick={() => alert(utazasiIdo(bolygo.fold_tavolsag))}>
                Az odautazáshoz szükséges idő
              </button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}

function HozzaadasOldal() {
  const navigate = useNavigate();
  const [tipusok, setTipusok] = useState<BolygoTipus[]>([]);
  const [hiba, setHiba] = useState("");
  const [uzenet, setUzenet] = useState("");

  useEffect(() => {
    fetch(`${API}/api/tipus`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Nem sikerült lekérni a bolygótípusokat.");
        return response.json();
      })
      .then((adatok: BolygoTipus[]) => setTipusok(adatok))
      .catch(() => setHiba("A bolygótípusok betöltése nem sikerült. Ellenőrizd a szervert!"));
  }, []);

  async function kuldes(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHiba("");
    setUzenet("");
    const form = new FormData(event.currentTarget);
    const adat = {
      neve: String(form.get("neve") || "").trim(),
      tipus_id: Number(form.get("tipus_id")),
      tomeg: Number(form.get("tomeg")),
      egyenlitori_sugar: Number(form.get("egyenlitori_sugar")),
      holdak_szama: Number(form.get("holdak_szama")),
      nap_tavolsag: Number(form.get("nap_tavolsag")),
      fold_tavolsag: form.get("fold_tavolsag") === "" ? null : Number(form.get("fold_tavolsag")),
      leiras: String(form.get("leiras") || "").trim(),
      url: String(form.get("url") || "").trim()
    };

    try {
      const response = await fetch(`${API}/api/ujbolygo`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(adat)
      });
      const valasz = await response.json();
      if (!response.ok) throw new Error(valasz.error || "A bolygó hozzáadása nem sikerült.");
      setUzenet("Sikeres bolygó hozzáadás!");
      navigate("/bolygok");
    } catch (error) {
      setHiba(error instanceof Error ? error.message : "Ismeretlen hiba történt.");
    }
  }

  return (
    <main className="container form-panel">
      <h1>Új égitest rögzítése</h1>
      {hiba && <div className="alert alert-danger">{hiba}</div>}
      {uzenet && <div className="alert alert-success">{uzenet}</div>}
      <form onSubmit={kuldes}>
        <div className="mb-3"><label className="form-label">Égitest neve</label><input className="form-control" name="neve" required /></div>
        <div className="mb-3"><label className="form-label">Típus</label><select className="form-select" name="tipus_id" required defaultValue=""><option value="" disabled>Válasszon típust!</option>{tipusok.map((tipus) => <option key={tipus.tipus_id} value={tipus.tipus_id}>{tipus.tipus_neve}</option>)}</select></div>
        <div className="mb-3"><label className="form-label">Tömeg</label><input className="form-control" type="number" step="any" name="tomeg" required /></div>
        <div className="mb-3"><label className="form-label">Egyenlítői sugár</label><input className="form-control" type="number" step="any" name="egyenlitori_sugar" required /></div>
        <div className="mb-3"><label className="form-label">Holdak száma</label><input className="form-control" type="number" min="0" step="1" name="holdak_szama" required /></div>
        <div className="mb-3"><label className="form-label">Távolság a Naptól (AU)</label><input className="form-control" type="number" step="any" name="nap_tavolsag" required /></div>
        <div className="mb-3"><label className="form-label">Távolság a Földtől (AU)</label><input className="form-control" type="number" step="any" name="fold_tavolsag" /></div>
        <div className="mb-3"><label className="form-label">A bolygó leírása</label><textarea className="form-control" name="leiras" rows={4} required /></div>
        <div className="mb-3"><label className="form-label">A bolygóról készült fénykép linkje</label><input className="form-control" type="url" name="url" required /></div>
        <button className="btn btn-secondary" type="submit">Feltöltés</button>
      </form>
    </main>
  );
}

function TorlesOldal() {
  const navigate = useNavigate();
  const [hiba, setHiba] = useState("");
  const [uzenet, setUzenet] = useState("");

  async function torles(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHiba("");
    setUzenet("");
    const form = new FormData(event.currentTarget);
    const bolygo_id = Number(form.get("bolygo_id"));

    try {
      const response = await fetch(`${API}/api/torles`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bolygo_id })
      });
      const valasz = await response.json();
      if (!response.ok) throw new Error(valasz.message || valasz.error || "A törlés nem sikerült.");
      setUzenet("Sikeres törlés!");
      navigate("/bolygok");
    } catch (error) {
      setHiba(error instanceof Error ? error.message : "Ismeretlen hiba történt.");
    }
  }

  return (
    <main className="container form-panel">
      <h1>Égitest törlése</h1>
      <p>Adja meg a törölni kívánt égitest adatbázisban szereplő azonosítóját!</p>
      {hiba && <div className="alert alert-danger">{hiba}</div>}
      {uzenet && <div className="alert alert-success">{uzenet}</div>}
      <form onSubmit={torles}>
        <div className="mb-3"><label className="form-label">Az égitest ID</label><input className="form-control" type="number" min="1" name="bolygo_id" required /></div>
        <button className="btn btn-secondary" type="submit">Törlés</button>
      </form>
    </main>
  );
}

export default function App() {
  return (
    <>
      <Menu />
      <Routes>
        <Route path="/" element={<Kezdolap />} />
        <Route path="/bolygok" element={<BolygokOldal />} />
        <Route path="/hozzaadas" element={<HozzaadasOldal />} />
        <Route path="/bolygotorles" element={<TorlesOldal />} />
      </Routes>
      <footer className="site-footer">Naprendszer – vizsgagyakorló feladat</footer>
    </>
  );
}
