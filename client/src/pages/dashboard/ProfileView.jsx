// client/src/pages/dashboard/ProfileView.jsx
import React, { useEffect, useState } from "react";
import api from "../../api/api";
import "./Dashboard.css";

export default function ProfileView() {
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [stats, setStats] = useState({ products: 0, orders: 0 });
  const token = localStorage.getItem("token");

  if (token) api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

  // 🟢 Preia datele utilizatorului + statistici
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get("/auth/me");
        setUser(res.data.data);
        setForm({
          name: res.data.data.name,
          email: res.data.data.email,
          password: "",
        });
      } catch (err) {
        console.error("Eroare la preluarea datelor utilizatorului:", err);
      }
    };

    const fetchStats = async () => {
      try {
        const res = await api.get("/seller/stats");
        setStats(res.data.data || { products: 0, orders: 0 });
      } catch (err) {
        console.error("Eroare la preluarea statisticilor:", err);
      }
    };

    fetchData();
    fetchStats();
  }, []);

  // 🔄 Schimbare date personale
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleUpdate = async () => {
    try {
      await api.put("/auth/update", form);
      alert("Datele au fost actualizate cu succes!");
      setIsEditing(false);
    } catch (err) {
      alert("Eroare la actualizare date!");
      console.error(err);
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Ești sigur că vrei să ștergi contul?")) {
      try {
        await api.delete("/auth/delete");
        alert("Contul a fost șters!");
        localStorage.clear();
        window.location.href = "/login";
      } catch (err) {
        alert("Eroare la ștergerea contului!");
        console.error(err);
      }
    }
  };

  const [extendedStats, setExtendedStats] = useState({ topProducts: [], totalEarnings: 0 });

useEffect(() => {
  const fetchExtendedStats = async () => {
    try {
      const res = await api.get("/seller/stats/extended");
      setExtendedStats(res.data.data);
    } catch (err) {
      console.error("Eroare la preluarea statisticilor extinse:", err);
    }
  };

  fetchExtendedStats();
}, []);


  if (!user) return <p>Se încarcă datele...</p>;

  return (
    <div
      className="dashboard-background"
      style={{
        backgroundImage: "url('/images/vanzator.jpeg')",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right bottom",
        backgroundSize: "contain",
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="profile-card">
        <h2>Date personale</h2>

        <div className="profile-info">
          <label>Nume</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            disabled={!isEditing}
          />

          <label>Email</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            disabled={!isEditing}
          />

          <label>Parolă</label>
          <input
            type="password"
            name="password"
            placeholder="Doar dacă dorești modificarea"
            value={form.password}
            onChange={handleChange}
            disabled={!isEditing}
          />
        </div>

        <div className="profile-actions">
          {!isEditing ? (
            <button className="btn-edit" onClick={() => setIsEditing(true)}>
              Editează
            </button>
          ) : (
            <button className="btn-save" onClick={handleUpdate}>
              Salvează
            </button>
          )}
          <button className="btn-delete" onClick={handleDelete}>
            Șterge contul
          </button>
        </div>

 <div className="profile-stats">
  <h4>📊 Statistici magazin</h4>
  <p>
    Produse listate: <b>{stats.products}</b>
  </p>
  <p>
    Comenzi primite: <b>{stats.orders}</b>
  </p>

  <hr />

  <h4>🏆 Top 3 produse vândute</h4>
  {extendedStats.topProducts.length === 0 ? (
    <p>Nu există încă produse vândute.</p>
  ) : (
    <ul>
  {extendedStats.topProducts.map((p, i) => (
    <li key={i}>
      {i + 1}. {p.name} — {p.totalQty} vândute ({p.totalSales} lei)
    </li>
  ))}
</ul>
  )}

  <h4>Total câștiguri: <b>{extendedStats.totalEarnings} lei</b></h4>
</div>

      </div>
    </div>
  );
}
