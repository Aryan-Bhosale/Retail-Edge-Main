import React, { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "./Navbar";
import { toast } from "react-toastify";
import "animate.css"; // Ensure animate.css is imported

const AddProduct = () => {
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    quantity: "",
    price: "",
  });
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchProducts = async () => {
    try {
      const res = await axios.get("https://retail-edge-1ek4.onrender.com/api/products");
      setProducts(res.data);
    } catch {
      toast.error("Failed to load products");
    }
  };

  useEffect(() => {
    fetchProducts();
    const interval = setInterval(fetchProducts, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const lowStock = products.filter((p) => p.quantity < 3);
    if (lowStock.length > 0) {
      toast.warning(
        "⚠️ Low stock alert:\n" +
          lowStock.map((p) => `${p.name} (${p.quantity})`).join("\n")
      );
    }
  }, [products]);

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      quantity: Number(formData.quantity),
      price: Number(formData.price),
    };

    try {
      if (editingProduct) {
        await axios.put(
          `https://retail-edge-1ek4.onrender.com/api/products/${editingProduct._id}`,
          payload
        );
        toast.success("Product updated successfully");
      } else {
        await axios.post("https://retail-edge-1ek4.onrender.com/api/products", payload);
        toast.success("Product added successfully");
      }
      setFormData({ name: "", category: "", quantity: "", price: "" });
      setEditingProduct(null);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData(product);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product permanently?")) return;
    try {
      await axios.delete(`https://retail-edge-1ek4.onrender.com/api/products/${id}`);
      toast.success("Product deleted");
      fetchProducts();
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div>
      <Navbar />

      <div className="container-fluid px-4 py-5 mt-5 bg-light">
        {/* ===== Header with FadeInDown Animation ===== */}
        <div className="card shadow-lg border-0 mb-4 animate__animated animate__fadeInDown">
          <div
            className="card-body text-white rounded"
            style={{
              background: "linear-gradient(135deg, #1d2671, #c33764)",
            }}
          >
            <h2 className="fw-bold mb-1">
              {editingProduct ? "✏️ Update Product" : "📦 Product Management"}
            </h2>
            <p className="mb-0 opacity-75">
              Manage inventory with real-time stock insights
            </p>
          </div>
        </div>

        {/* ===== Form with FadeInUp Animation ===== */}
        <div className="card shadow-sm border-0 mb-5 animate__animated animate__fadeInUp">
          <div className="card-body p-4">
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                {[
                  { label: "Product Name", name: "name", type: "text" },
                  { label: "Category", name: "category", type: "text" },
                  { label: "Quantity", name: "quantity", type: "number" },
                  { label: "Price (₹)", name: "price", type: "number" },
                ].map((f) => (
                  <div className="col-md-6" key={f.name}>
                    <label className="form-label fw-semibold">{f.label}</label>
                    <input
                      type={f.type}
                      name={f.name}
                      value={formData[f.name]}
                      onChange={handleChange}
                      className="form-control form-control-lg custom-input"
                      required
                      min="0"
                    />
                  </div>
                ))}
              </div>

              <div className="text-end mt-4">
                {editingProduct && (
                  <button
                    type="button"
                    className="btn btn-outline-secondary me-2 animate__animated animate__fadeIn"
                    onClick={() => {
                      setEditingProduct(null);
                      setFormData({
                        name: "",
                        category: "",
                        quantity: "",
                        price: "",
                      });
                    }}
                  >
                    Cancel
                  </button>
                )}
                <button className="btn btn-primary btn-lg px-5 hover-lift">
                  {editingProduct ? "Update" : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* ===== Table Section with FadeInUp (delay) ===== */}
        <div className="card shadow-sm border-0 animate__animated animate__fadeInUp animate__delay-0s">
          <div className="card-header bg-dark text-white d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 py-3">
            <span className="fw-bold">🧾 Inventory Overview</span>
            
            <div className="position-relative" style={{ minWidth: "300px" }}>
              <input
                type="text"
                className="form-control form-control-sm border-0 shadow-none"
                placeholder="Search by name or category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ background: "rgb(255, 255, 255)", color: "black" }}
              />
              {searchTerm && (
                <span 
                  className="position-absolute top-50 end-0 translate-middle-y me-2" 
                  style={{ cursor: "pointer", color: "white" }}
                  onClick={() => setSearchTerm("")}
                >
                  ✕
                </span>
              )}
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Price</th>
                  <th>Total Value</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p, i) => (
                  <tr key={p._id} className="animate__animated animate__fadeInRow">
                    <td>{i + 1}</td>
                    <td className="fw-semibold text-primary">{p.name}</td>
                    <td><span className="text-muted">{p.category}</span></td>
                    <td>
                      <span
                        className={`badge rounded-pill ${
                          p.quantity < 3
                            ? "bg-danger"
                            : p.quantity < 10
                            ? "bg-warning text-dark"
                            : "bg-success"
                        }`}
                      >
                        {p.quantity}
                      </span>
                    </td>
                    <td>₹{p.price}</td>
                    <td className="fw-bold text-dark">
                      ₹{(p.price * p.quantity).toLocaleString()}
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary me-2 hover-scale"
                        onClick={() => handleEdit(p)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger hover-scale"
                        onClick={() => handleDelete(p._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan="7" className="text-center py-5 text-muted">
                      {searchTerm ? `No products found matching "${searchTerm}"` : "No products available"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ===== Custom Animations Style ===== */}
      <style>{`
        .hover-lift {
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .hover-lift:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 20px rgba(0,0,0,0.1);
        }
        .hover-scale {
          transition: transform 0.2s ease;
        }
        .hover-scale:hover {
          transform: scale(1.1);
        }
        .custom-input:focus {
          border-color: #c33764;
          box-shadow: 0 0 0 0.25rem rgba(195, 55, 100, 0.25);
        }
        @keyframes fadeInRow {
          from { opacity: 0; transform: translateX(-10px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate__fadeInRow {
          animation: fadeInRow 0.5s ease forwards;
        }
        .table-hover tbody tr {
          transition: background-color 0.3s ease;
        }
        .table-hover tbody tr:hover {
          background-color: rgba(0,0,0,0.02) !important;
        }
      `}</style>
    </div>
  );
};

export default AddProduct;