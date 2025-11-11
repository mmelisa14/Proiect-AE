// client/src/pages/dashboard/ProductsView.jsx
import React, { useState, useEffect } from "react";
import api from "../../api/api";
import "./ProductsView.css";

export default function ProductsView() {
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false); // new product form
  const [editingProduct, setEditingProduct] = useState(null); // product being edited
  const [imagePreview, setImagePreview] = useState(null);
  const [imageName, setImageName] = useState("Nicio imagine selectată");

  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (token) api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const fetchProducts = async () => {
    try {
      const res = await api.get(`/products/user/${user.id}`);
      setProducts(res.data.data || []);
    } catch (err) {
      console.error("Eroare la obținerea produselor:", err.response?.data || err);
    }
  };

  // CREATE (kept as small form toggle)
  const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    stock: "",
    description: "",
    image: null,
  });

  const handleNewChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image" && files && files[0]) {
      const file = files[0];
      setNewProduct({ ...newProduct, image: file });
      setImagePreview(URL.createObjectURL(file));
      setImageName(file.name);
    } else {
      setNewProduct({ ...newProduct, [name]: value });
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("name", newProduct.name);
      formData.append("price", newProduct.price);
      formData.append("stock", newProduct.stock);
      formData.append("description", newProduct.description);
      formData.append("userId", user.id);
      if (newProduct.image) formData.append("image", newProduct.image);

      await api.post("/products", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      // reset
      setNewProduct({ name: "", price: "", stock: "", description: "", image: null });
      setImagePreview(null);
      setImageName("Nicio imagine selectată");
      setShowForm(false);
      fetchProducts();
    } catch (err) {
      console.error("Eroare la creare produs:", err.response?.data || err);
      alert("Eroare la creare produs. Vezi consola.");
    }
  };

  // DELETE
  const handleDelete = async (id) => {
    if (!window.confirm("Ești sigur(ă) că vrei să ștergi produsul?")) return;
    try {
      await api.delete(`/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts((p) => p.filter((x) => x.id !== id));
    } catch (err) {
      console.error("Eroare la ștergere:", err.response?.data || err);
      alert("Eroare la ștergere. Vezi consola.");
    }
  };

  // OPEN EDIT
  const openEdit = (product) => {
    setEditingProduct({
      ...product,
      imageFile: null, // will hold a File if user chooses new image
    });
    setImagePreview(null);
    setImageName("Nicio imagine selectată");
  };

  // HANDLE EDIT CHANGE
  const handleEditChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image" && files && files[0]) {
      const file = files[0];
      setEditingProduct((prev) => ({ ...prev, imageFile: file }));
      setImagePreview(URL.createObjectURL(file));
      setImageName(file.name);
    } else {
      setEditingProduct((prev) => ({ ...prev, [name]: value }));
    }
  };

  // SUBMIT EDIT
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const id = editingProduct.id;
      const formData = new FormData();
      formData.append("name", editingProduct.name);
      formData.append("price", editingProduct.price);
      formData.append("stock", editingProduct.stock);
      formData.append("description", editingProduct.description);
      // if user selected new image, append it
      if (editingProduct.imageFile) formData.append("image", editingProduct.imageFile);

      await api.put(`/products/${id}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setEditingProduct(null);
      setImagePreview(null);
      setImageName("Nicio imagine selectată");
      fetchProducts();
    } catch (err) {
      console.error("Eroare la editare:", err.response?.data || err);
      alert("Eroare la editare. Vezi consola.");
    }
  };

  // CLOSE EDIT
  const closeEdit = () => {
    setEditingProduct(null);
    setImagePreview(null);
    setImageName("Nicio imagine selectată");
  };

  // Tiny inline ProductCard component
  const ProductCard = ({ p }) => (
    <div className="product-card">
      <img src={`http://localhost:3000/uploads/products/${p.image}`} alt={p.name} />
      <h4>{p.name}</h4>
      <p>{p.price} lei</p>
      <small>Stoc: {p.stock}</small>
      <div className="card-actions">
        <button className="btn small" onClick={() => openEdit(p)}>Editează</button>
        <button className="btn small danger" onClick={() => handleDelete(p.id)}>Șterge</button>
      </div>
    </div>
  );

  return (
      <div
    className="products-view"
    style={{
      backgroundImage: "url('/images/vanzator.jpeg')",
      backgroundRepeat: "no-repeat",
      backgroundPosition: "right center",
      backgroundSize: "contain",
      backgroundAttachment: "fixed",
      minHeight: "100vh",
      backgroundColor: "#f9f9f9",
    }}
  >
      <div className="products-header">
        <h2>Produsele mele</h2>
        <button className="btn-add" onClick={() => setShowForm(!showForm)}>
          {showForm ? "Anulează" : "Adaugă produs"}
        </button>
      </div>

      {showForm && (
        <form className="add-product-form" onSubmit={handleCreate}>
          <h3>Adaugă produs</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Nume produs</label>
              <input type="text" name="name" value={newProduct.name} onChange={handleNewChange} required />
            </div>
            <div className="form-group">
              <label>Cantitate (stoc)</label>
              <input type="number" name="stock" value={newProduct.stock} onChange={handleNewChange} required />
            </div>
            <div className="form-group">
              <label>Preț (lei)</label>
              <input type="number" name="price" value={newProduct.price} onChange={handleNewChange} required />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Imagine produs</label>
              <div className="upload-box">
                <label htmlFor="image-upload" className="upload-btn">Alege imagine</label>
                <input type="file" id="image-upload" name="image" accept="image/*" onChange={handleNewChange} hidden />
                <span className="file-name">{imageName}</span>
              </div>
              {imagePreview && <div className="preview-container"><img src={imagePreview} alt="Preview" className="image-preview" /></div>}
            </div>
            <div className="form-group description">
              <label>Descriere</label>
              <textarea name="description" value={newProduct.description} onChange={handleNewChange}></textarea>
            </div>
          </div>

          <button type="submit" className="btn-primary">Creează produs</button>
        </form>
      )}

      {/* grid */}
      <div className="product-list">
        {products.length === 0 ? (
          <p>Nu ai produse încă.</p>
        ) : (
          products.map((p) => <ProductCard key={p.id} p={p} />)
        )}
      </div>

      {/* Edit modal */}
      {editingProduct && (
        <div className="edit-modal-backdrop">
          <div className="edit-modal">
            <h3>Editează produs</h3>
            <form onSubmit={handleEditSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Nume produs</label>
                  <input name="name" value={editingProduct.name} onChange={handleEditChange} required />
                </div>
                <div className="form-group">
                  <label>Cantitate (stoc)</label>
                  <input name="stock" type="number" value={editingProduct.stock} onChange={handleEditChange} required />
                </div>
                <div className="form-group">
                  <label>Preț (lei)</label>
                  <input name="price" type="number" value={editingProduct.price} onChange={handleEditChange} required />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Imagine (opțional)</label>
                  <div className="upload-box">
                    <label htmlFor="edit-image" className="upload-btn">Alege imagine</label>
                    <input id="edit-image" name="image" type="file" accept="image/*" onChange={handleEditChange} hidden />
                    <span className="file-name">{imageName}</span>
                  </div>
                  {imagePreview ? (
                    <div className="preview-container"><img src={imagePreview} alt="Preview" className="image-preview" /></div>
                  ) : (
                    <div className="preview-container"><img src={`http://localhost:3000/uploads/products/${editingProduct.image}`} alt="Current" className="image-preview" /></div>
                  )}
                </div>

                <div className="form-group description">
                  <label>Descriere</label>
                  <textarea name="description" value={editingProduct.description} onChange={handleEditChange}></textarea>
                </div>
              </div>

              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                <button type="button" className="btn ghost" onClick={closeEdit}>Anulează</button>
                <button type="submit" className="btn-primary">Salvează</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
