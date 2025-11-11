import React, { useState, useEffect } from "react";
import api from "../../api/api";
import "./Buyer.css";

const BuyerProfileView = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ordersCount, setOrdersCount] = useState(0);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    name: "",
    address: "",
    phone: "",
  });

  // 🔹 Preluăm userul din baza de date dacă există token și ID
  useEffect(() => {
    const fetchUser = async () => {
      const storedUser = JSON.parse(localStorage.getItem("user"));
      const token = localStorage.getItem("token");
      if (!storedUser || !token) return;

      try {
        const res = await api.get(`/users/${storedUser.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const dbUser = res.data.data;
        setUser(dbUser);
        setForm({
          name: dbUser.name || "",
          address: dbUser.address || "",
          phone: dbUser.phone || "",
        });
      } catch (err) {
        console.error("Eroare la preluarea utilizatorului:", err);
        // fallback la localStorage dacă API-ul eșuează
        const fallback = JSON.parse(localStorage.getItem("user"));
        setUser(fallback);
        setForm({
          name: fallback.name || "",
          address: fallback.address || "",
          phone: fallback.phone || "",
        });
      }
      setLoading(false);
    };

    fetchUser();
    fetchOrdersCount();
  }, []);

  // 🔹 Funcție pentru numărul de comenzi plasate
  const fetchOrdersCount = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await api.get(`/users/orders-count`, {
  headers: { Authorization: `Bearer ${token}` },
});
setOrdersCount(res.data.data.ordersCount);

    } catch (err) {
      console.error("Eroare la preluarea comenzilor:", err);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!form.address || !form.phone) {
      alert("Adresa și telefonul sunt obligatorii!");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const res = await api.put(
        `/users/${user.id}`,
        {
          name: form.name,
          address: form.address,
          phone: form.phone,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      localStorage.setItem("user", JSON.stringify(res.data.data));
      setUser(res.data.data);
      setEditMode(false);
      alert("Datele au fost actualizate cu succes!");
    } catch (err) {
      console.error("Eroare la actualizarea datelor:", err);
      alert("A apărut o eroare la actualizare.");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Sigur vrei să ștergi contul?")) return;

    try {
      const token = localStorage.getItem("token");
      await api.delete(`/users/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      localStorage.clear();
      window.location.href = "/login";
    } catch (err) {
      console.error("Eroare la ștergerea contului:", err);
      alert("A apărut o eroare la ștergere.");
    }
  };

  if (loading) return <p>Se încarcă...</p>;
  if (!user) return <p>Eroare: utilizator negăsit.</p>;

  return (
    <div
      className="buyer-profile"
      style={{
        backgroundImage: "url('/images/fundal2.jpeg')",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center center",
        backgroundSize: "cover", // 🔹 întinde imaginea pe toată zona
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "40px",
      }}
    >
      <div className="profile-card">
        <h2>Date personale</h2>

        <div className="profile-info">
          <label>Nume:</label>
          {editMode ? (
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
            />
          ) : (
            <p>{user.name}</p>
          )}

          <label>Email:</label>
          <p>{user.email}</p>

          <label>Adresă:</label>
          {editMode ? (
            <input
              type="text"
              name="address"
              value={form.address}
              onChange={handleChange}
            />
          ) : (
            <p>{user.address || "Nespecificată"}</p>
          )}

          <label>Telefon:</label>
          {editMode ? (
            <input
              type="text"
              name="phone"
              value={form.phone}
              onChange={handleChange}
            />
          ) : (
            <p>{user.phone || "Nespecificat"}</p>
          )}
        </div>

        <div className="profile-actions">
          {editMode ? (
            <>
              <button onClick={handleSave} className="btn-save">
                Salvează
              </button>
              <button
                onClick={() => setEditMode(false)}
                className="btn-cancel"
              >
                Anulează
              </button>
            </>
          ) : (
            <button onClick={() => setEditMode(true)} className="btn-edit">
              Editează
            </button>
          )}

          <button onClick={handleDelete} className="btn-delete">
            Șterge contul
          </button>
        </div>

        
      </div>
    </div>
  );
};

export default BuyerProfileView;
