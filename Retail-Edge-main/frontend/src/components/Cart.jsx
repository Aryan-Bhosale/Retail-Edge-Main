import React, { useEffect, useState, useCallback, useMemo } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { toast } from "react-toastify";
import StaffNavbar from "./StaffNavbar";
import "animate.css";
import * as XLSX from "xlsx";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

const Cart = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [productQtys, setProductQtys] = useState({});
  const [customer, setCustomer] = useState({ email: "", phone: "" });
  const [taxRate] = useState(10);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [allSales, setAllSales] = useState([]); 
  const [showCustomerTable, setShowCustomerTable] = useState(false); 

  // Export Inventory to Excel
  const exportToExcel = () => {
    if (products.length === 0) return toast.error("No data to export");

    const excelData = products.map((p) => ({
      "Product Name": p.name,
      Category: p.category,
      "Price (₹)": p.price,
      "Stock Available": p.quantity,
      "Total Inventory Value (₹)": p.price * p.quantity,
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Inventory Report");

    const wscols = [{ wch: 30 }, { wch: 20 }, { wch: 15 }, { wch: 15 }, { wch: 25 }];
    worksheet["!cols"] = wscols;

    XLSX.writeFile(workbook, `Inventory_Report_${new Date().toLocaleDateString()}.xlsx`);
    toast.success("Excel Report Downloaded!");
  };

  // --- Customer Table Helper Functions (Top 20 Recent) ---
  const uniqueCustomers = useMemo(() => {
    const map = {};
    allSales.forEach(sale => {
      const phone = sale.customer?.phone || "Unknown";
      const saleDate = new Date(sale.createdAt || sale.date);
      
      if (!map[phone]) {
        map[phone] = { 
          phone, 
          email: sale.customer?.email, 
          totalSpent: 0, 
          count: 0,
          lastDate: saleDate 
        };
      }
      map[phone].totalSpent += sale.total;
      map[phone].count += 1;
      if (saleDate > map[phone].lastDate) {
        map[phone].lastDate = saleDate;
      }
    });
    
    return Object.values(map)
      .sort((a, b) => b.lastDate - a.lastDate)
      .slice(0, 20);
  }, [allSales]);

  const exportCustomersToExcel = () => {
    const data = uniqueCustomers.map((c, i) => ({
      "#": i + 1,
      "Last Visit": c.lastDate.toLocaleDateString(),
      Phone: c.phone,
      Email: c.email || "N/A",
      Total_Orders: c.count,
      Total_Revenue: c.totalSpent.toFixed(2)
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Customers");
    XLSX.writeFile(wb, `Customer_Directory_Top20.xlsx`);
    toast.success("Customer Excel Downloaded!");
  };

  // Fetch products and Sales history
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const [prodRes, salesRes] = await Promise.all([
          axios.get("https://retail-edge-1ek4.onrender.com/api/products"),
          axios.get("https://retail-edge-1ek4.onrender.com/api/sales", {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);
        setProducts(prodRes.data || []);
        setAllSales(salesRes.data || []);
      } catch {
        toast.error("Failed to load products");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const addToCart = useCallback(
    (productId, qty) => {
      const quantity = parseInt(qty);
      if (!quantity || quantity <= 0) return;
      const product = products.find((p) => p._id === productId);
      if (!product) return;
      if (quantity > product.quantity) {
        toast.error(`Only ${product.quantity} in stock`);
        return;
      }
      setCart((prev) => {
        const existing = prev.find((i) => i.productId === productId);
        if (existing) {
          const newQty = existing.quantity + quantity;
          if (newQty > product.quantity) return prev;
          return prev.map((i) =>
            i.productId === productId ? { ...i, quantity: newQty } : i
          );
        }
        return [...prev, { productId, quantity }];
      });
      setProductQtys((prev) => ({ ...prev, [productId]: "" }));
    },
    [products]
  );

  const removeFromCart = (id) => setCart(cart.filter((item) => item.productId !== id));

  // Calculations
  const subtotal = cart.reduce((sum, item) => {
    const p = products.find((pr) => pr._id === item.productId);
    return sum + (p?.price || 0) * item.quantity;
  }, 0);
  const discountRate = subtotal >= 2000 ? 5 : 0; 
  const discountAmount = (subtotal * discountRate) / 100;
  const taxableAmount = subtotal - discountAmount;
  const taxAmount = (taxableAmount * taxRate) / 100;
  const total = taxableAmount + taxAmount;

  // Process Bill
  const processBill = async () => {
    if (cart.length === 0) return toast.error("Cart is empty");
    if (!customer.phone || customer.phone.trim() === "") {
        return toast.error("Phone number is required");
    }

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "https://retail-edge-1ek4.onrender.com/api/sales",
        {
          customer: { ...customer, name: "Walk-in" },
          items: cart,
          subtotal, discount: discountRate, discountAmount,
          taxRate, taxAmount, total,
          date: new Date(),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Bill processed successfully");
      setCart([]);
      setCustomer({ email: "", phone: "" });
      setProductQtys({});
      
      const [prodRes, salesRes] = await Promise.all([
        axios.get("https://retail-edge-1ek4.onrender.com/api/products"),
        axios.get("https://retail-edge-1ek4.onrender.com/api/sales", {
            headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      setProducts(prodRes.data);
      setAllSales(salesRes.data);
    } catch (err) {
      toast.error("Failed to process bill.");
    }
  };

  const generatePDF = () => {
    const input = document.getElementById("invoice");
    html2canvas(input, { scale: 2 }).then((canvas) => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      pdf.addImage(imgData, "PNG", 0, 0, 210, 0);
      pdf.save(`invoice-${Date.now()}.pdf`);
    });
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading)
    return (
      <>
        <StaffNavbar />
        <div className="d-flex justify-content-center mt-5">
          <div className="spinner-border text-primary" />
        </div>
      </>
    );

  return (
    <>
      <StaffNavbar />
      <div className="container-fluid mt-4">
        
        {/* Excel Export Button */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <button className="btn btn-dark shadow-sm px-4" onClick={exportToExcel}>
            <i className="fa-solid fa-file-excel me-2"></i> Export Inventory Excel
          </button>
        </div>

        {/* Customer Input Section */}
        <div className="card mb-4 glass p-4 animate__animated animate__fadeInUp" style={{ position: 'relative', zIndex: 20 }}>
          <div className="row g-3 align-items-center">
            <div className="col-md-6">
              <input 
                className="form-control" 
                placeholder="Email" 
                value={customer.email} 
                onChange={e => setCustomer({ ...customer, email: e.target.value })} 
              />
            </div>
            <div className="col-md-6">
              <PhoneInput
                country={'in'}
                value={customer.phone}
                onChange={phone => setCustomer({ ...customer, phone })}
                placeholder="Enter phone number *"
              />
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-3">
          <input className="form-control glass" placeholder="Search product..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        {/* Products Management Table */}
        <div className="card mb-4 glass p-4">
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-dark">
                <tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Qty</th><th>Action</th></tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p._id}>
                    <td className="fw-bold">{p.name}</td>
                    <td><span className="badge bg-light text-dark border">{p.category}</span></td>
                    <td>₹{p.price}</td>
                    <td className={p.quantity < 5 ? "text-danger fw-bold" : ""}>{p.quantity}</td>
                    <td>
                        <input 
                            type="number" 
                            className="form-control form-control-sm text-center" 
                            style={{ width: "80px" }}
                            value={productQtys[p._id] || ""} 
                            min="1" 
                            onChange={e => setProductQtys({ ...productQtys, [p._id]: e.target.value })} 
                        />
                    </td>
                    <td><button className="btn btn-sm btn-gradient px-3" onClick={() => addToCart(p._id, productQtys[p._id] || 1)}>Add</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Billing Queue Section */}
        <div className="card mb-4 glass shadow-lg overflow-hidden sticky-top">
          <div className="card-header bg-dark text-white py-3 d-flex justify-content-between align-items-center">
            <h5 className="mb-0"><i className="fa-solid fa-file-invoice me-2"></i> Current Billing Queue</h5>
            <button className="btn btn-light btn-sm fw-bold text-success shadow-sm" onClick={processBill}>
              COMPLETE TRANSACTION
            </button>
          </div>
          <div className="card-body p-0">
            {cart.length === 0 ? (
              <div className="p-5 text-center"><p className="text-muted fw-bold">Cart is empty.</p></div>
            ) : (
              <div className="table-responsive">
                <table className="table table-borderless table-striped mb-0">
                  <thead className="bg-light border-bottom">
                    <tr><th className="ps-4">#</th><th>Product Particulars</th><th className="text-center">Rate</th><th className="text-center">Qty</th><th className="text-end">Total</th><th className="text-center pe-4">Remove</th></tr>
                  </thead>
                  <tbody>
                    {cart.map((item, index) => {
                      const p = products.find(pr => pr._id === item.productId);
                      return (
                        <tr key={item.productId} className="align-middle border-bottom">
                          <td className="ps-4 text-muted">{index + 1}</td>
                          <td><div className="fw-bold text-dark">{p?.name}</div><small className="text-muted">{p?.category}</small></td>
                          <td className="text-center text-muted">₹{p?.price}</td>
                          <td className="text-center"><span className="badge bg-secondary px-3 py-2">{item.quantity}</span></td>
                          <td className="text-end fw-bold text-success">₹{(p?.price * item.quantity).toFixed(2)}</td>
                          <td className="text-center pe-4"><button className="btn btn-outline-danger btn-sm rounded-circle" onClick={() => removeFromCart(item.productId)}><i className="fa-solid fa-trash-can"></i></button></td>
                        </tr>
                      )
                    })}
                  </tbody>
                  <tfoot className="bg-light">
                    <tr><td colSpan="4" className="text-end fw-bold py-3">Payable Amount:</td><td className="text-end fw-bold text-primary fs-5 py-3">₹{total.toFixed(2)}</td><td></td></tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* RESTORED: Old Invoice Preview Format */}
        {cart.length > 0 && (
          <div className="card glass p-4 animate__animated animate__fadeInUp mb-5">
            <div className="d-flex justify-content-between mb-3">
              <h5>Invoice Preview</h5>
              <button className="btn btn-success btn-gradient" onClick={generatePDF}>📄 Download PDF</button>
            </div>
            <div id="invoice" className="border p-4 bg-white shadow-sm">
                <div className="row mb-4">
                    <div className="col-6">
                        <h2 className="text-dark fw-bold">🛒 Retail Edge</h2>
                        <p className="text-muted">Smart Inventory Solutions</p>
                    </div>
                    <div className="col-6 text-end">
                        <h4 className="mb-0">TAX INVOICE</h4>
                        <p className="text-muted mb-0">#{Date.now().toString().slice(-6)}</p>
                        <p className="text-muted">{new Date().toLocaleDateString()}</p>
                    </div>
                </div>

                <div className="row mb-4">
                    <div className="col-12">
                        <h6 className="border-bottom pb-2">BILL TO:</h6>
                        <strong>Customer:</strong> Walk-in<br />
                        {customer.phone && <><strong>Phone:</strong> +{customer.phone}<br /></>}
                        {customer.email && <><strong>Email:</strong> {customer.email}<br /></>}
                    </div>
                </div>

                <table className="table table-bordered border-secondary-subtle">
                    <thead className="table-light">
                        <tr>
                            <th>Item Description</th>
                            <th className="text-end">Qty</th>
                            <th className="text-end">Unit Price</th>
                            <th className="text-end">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                    {cart.map(item => {
                        const product = products.find(p => p._id === item.productId);
                        return (
                            <tr key={item.productId}>
                                <td>{product?.name}</td>
                                <td className="text-end">{item.quantity}</td>
                                <td className="text-end">₹{product?.price.toFixed(2)}</td>
                                <td className="text-end fw-bold">₹{(product?.price * item.quantity).toFixed(2)}</td>
                            </tr>
                        )
                    })}
                    </tbody>
                </table>

                <div className="row mt-4">
                    <div className="col-7">
                        <div className="alert alert-light border small text-muted">
                            Thank you for your business! Items once sold are non-refundable. Please keep this invoice for your records.
                        </div>
                    </div>
                    <div className="col-5">
                        <div className="d-flex justify-content-between mb-1"><span>Subtotal:</span><span>₹{subtotal.toFixed(2)}</span></div>
                        {discountRate > 0 && <div className="d-flex justify-content-between text-success"><span>Discount ({discountRate}%)</span><span>-₹{discountAmount.toFixed(2)}</span></div>}
                        <div className="d-flex justify-content-between mb-1 border-bottom pb-1"><span>GST ({taxRate}%)</span><span>+₹{taxAmount.toFixed(2)}</span></div>
                        <div className="d-flex justify-content-between fw-bold fs-4 text-success"><span>Total</span><span>₹{total.toFixed(2)}</span></div>
                    </div>
                </div>
            </div>
          </div>
        )}

        {/* CUSTOMER DETAILS SECTION (TOP 20) */}
        <div className="text-center mb-5">
            <button 
                className="btn btn-primary shadow-sm px-5 py-2 animate__animated animate__pulse animate__infinite"
                onClick={() => setShowCustomerTable(!showCustomerTable)}
            >
                {showCustomerTable ? "Hide Customer Records" : "Show Recent Customer Records (Top 20)"}
            </button>
        </div>

        {showCustomerTable && (
            <div className="card glass p-4 mb-5 animate__animated animate__fadeIn">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h5 className="fw-bold mb-0">Customer Directory (Recent First)</h5>
                    <button className="btn btn-outline-success btn-sm" onClick={exportCustomersToExcel}>
                        <i className="fa-solid fa-file-excel me-1"></i> Download Excel
                    </button>
                </div>
                <div className="table-responsive">
                    <table className="table table-striped border align-middle">
                        <thead className="table-secondary">
                            <tr><th>#</th><th>Date</th><th>Phone Number</th><th>Email</th><th className="text-center">Visits</th><th className="text-end">Total Spend</th></tr>
                        </thead>
                        <tbody>
                            {uniqueCustomers.map((cust, idx) => (
                                <tr key={cust.phone}>
                                    <td>{idx + 1}</td>
                                    <td>{cust.lastDate.toLocaleDateString()}</td>
                                    <td className="fw-bold">+{cust.phone}</td>
                                    <td>{cust.email || <span className="text-muted italic">N/A</span>}</td>
                                    <td className="text-center">{cust.count}</td>
                                    <td className="text-end fw-bold text-success">₹{cust.totalSpent.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        )}
      </div>

      <style>{`
        body { background: #f4f7f6; font-family: 'Segoe UI', sans-serif; }
        .glass { backdrop-filter: blur(14px) saturate(180%); background-color: rgba(255,255,255,0.85); border-radius: 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.08); border: 1px solid rgba(255,255,255,0.3); }
        .btn-gradient { background: linear-gradient(135deg,#20c997,#0dcaf0); border:none; color:white; transition:0.3s; }
        .sticky-top { position: sticky; top: 1rem; z-index: 100; }
        .react-tel-input .form-control { width: 100% !important; border-radius: 8px !important; height: 38px !important; }
      `}</style>
    </>
  );
};

export default Cart;