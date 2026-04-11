import React, { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "./Navbar";
import { toast } from "react-toastify";
import * as XLSX from "xlsx"; // New Change 1: Import XLSX
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#AF19FF",
  "#FF4D4D",
  "#FF99C8",
  "#33CCFF",
];

const Report = () => {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [timeFilter, setTimeFilter] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [showSalesTable, setShowSalesTable] = useState(false);
  const [showProductTable, setShowProductTable] = useState(false);

  // New States for Search and Row Expansion
  const [customerSearch, setCustomerSearch] = useState("");
  const [expandedCustomer, setExpandedCustomer] = useState(null);

  // Fetch sales and products
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");

        const salesRes = await axios.get("https://retail-edge-1ek4.onrender.com/api/sales", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const productsRes = await axios.get(
          "https://retail-edge-1ek4.onrender.com/api/products"
        );

        setSales(salesRes.data);
        setProducts(productsRes.data);
      } catch (error) {
        toast.error("Error fetching report data");
      }
    };

    fetchData();
  }, []);

  // Low stock alert
  useEffect(() => {
    const veryLowStock = products.filter((p) => p.quantity < 5);

    if (veryLowStock.length > 0) {
      toast.warning(
        `⚠️ Warning: The following products have stock less than 5!\n` +
          veryLowStock.map((p) => `${p.name} (Stock: ${p.quantity})`).join("\n")
      );
    }
  }, [products]);

  // New Change 2: Helper Function to generate Excel
  const exportToExcel = (data, fileName) => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Report");
    XLSX.writeFile(workbook, `${fileName}.xlsx`);
  };

  const handleDateRangeFilter = () => {
    if (!fromDate || !toDate) {
      toast.error("Please select both From and To dates!");
      return;
    }
    setTimeFilter("range");
  };

  // Filter sales
  const filteredSales = sales.filter((sale) => {
    const saleDate = new Date(sale.createdAt || sale.date);
    const today = new Date();

    if (timeFilter === "range" && fromDate && toDate) {
      const start = new Date(fromDate);
      const end = new Date(toDate);
      end.setHours(23, 59, 59, 999);
      return saleDate >= start && saleDate <= end;
    }

    if (timeFilter === "daily") {
      return (
        saleDate.getDate() === today.getDate() &&
        saleDate.getMonth() === today.getMonth() &&
        saleDate.getFullYear() === today.getFullYear()
      );
    }

    // New "This Month" logic
    if (timeFilter === "thisMonth") {
      return (
        saleDate.getMonth() === today.getMonth() &&
        saleDate.getFullYear() === today.getFullYear()
      );
    }

    // Logic for Monthly Dropdown Filters
    if (timeFilter === "prevMonth") {
      const firstDayPrevMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const lastDayPrevMonth = new Date(today.getFullYear(), today.getMonth(), 0, 23, 59, 59);
      return saleDate >= firstDayPrevMonth && saleDate <= lastDayPrevMonth;
    }

    if (timeFilter === "last3Months") {
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(today.getMonth() - 3);
      return saleDate >= threeMonthsAgo && saleDate <= today;
    }

    if (timeFilter === "last6Months") {
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(today.getMonth() - 6);
      return saleDate >= sixMonthsAgo && saleDate <= today;
    }

    // Logic for All (Indian Financial Year: April - March)
    if (timeFilter === "all") {
      const currentYear = today.getFullYear();
      const currentMonth = today.getMonth(); // 0-indexed
      let fyStartYear = currentMonth >= 3 ? currentYear : currentYear - 1;
      const fyStartDate = new Date(fyStartYear, 3, 1);
      const fyEndDate = new Date(fyStartYear + 1, 2, 31, 23, 59, 59);
      return saleDate >= fyStartDate && saleDate <= fyEndDate;
    }

    return true;
  });

  // Product summary
  const productWiseSales = {};
  filteredSales.forEach((sale) => {
    sale.items.forEach((item) => {
      const productName = item.productName || item.product?.name || "Unknown";
      const product = products.find((p) => p.name === productName);
      const category = product ? product.category : "Uncategorized";

      if (productWiseSales[productName]) {
        productWiseSales[productName].quantity += item.quantity;
        productWiseSales[productName].revenue += item.quantity * item.price;
      } else {
        productWiseSales[productName] = {
          quantity: item.quantity,
          revenue: item.quantity * item.price,
          category,
        };
      }
    });
  });

  // Staff summary - UPDATED: Include all filtered sales to ensure Daily chart works
  const staffWiseSales = {};
  filteredSales.forEach((sale) => {
    if (sale.staff && sale.staff.fullname) {
      const staffName = sale.staff.fullname;
      staffWiseSales[staffName] =
        (staffWiseSales[staffName] || 0) + (sale.total || 0);
    }
  });

  // CUSTOMER SUMMARY (Phone-wise, 10-Digits, Sorted)
  const customerPhoneMap = {};
  filteredSales.forEach((sale) => {
    let rawPhone = sale.customerPhone || sale.customer?.phone || "N/A";
    let phone = rawPhone !== "N/A" ? rawPhone.toString().replace(/\D/g, '').slice(-10) : "N/A";

    const name = sale.customerName || sale.customer?.name || "Unknown";
    const saleDateObj = new Date(sale.createdAt || sale.date);

    if (customerPhoneMap[phone]) {
      customerPhoneMap[phone].totalSpent += (sale.total || 0);
      customerPhoneMap[phone].orderCount += 1;
      customerPhoneMap[phone].allSales.push(sale); // Store for history
      if (saleDateObj > customerPhoneMap[phone].latestDate) {
        customerPhoneMap[phone].latestDate = saleDateObj;
      }
    } else {
      customerPhoneMap[phone] = {
        name: name,
        totalSpent: (sale.total || 0),
        orderCount: 1,
        latestDate: saleDateObj,
        allSales: [sale], // Initialize history
      };
    }
  });

  // Apply Search, Sort by Date, and LIMIT TO LAST 20 CUSTOMERS
  const sortedCustomers = Object.entries(customerPhoneMap)
    .map(([phone, stats]) => ({ 
      phone, 
      ...stats,
      allSales: stats.allSales.sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date))
    }))
    .filter((c) => c.phone.includes(customerSearch)) // Search filter
    .sort((a, b) => b.latestDate - a.latestDate)
    .slice(0, 20); // LIMIT TO LAST 20 CUSTOMERS

  const staffSalesArray = Object.entries(staffWiseSales)
    .map(([name, total]) => ({ name, total }))
    .sort((a, b) => b.total - a.total);

  const productPieData = Object.entries(productWiseSales).map(
    ([name, data]) => ({
      name,
      value: data.revenue,
    })
  );

  const staffPieData = staffSalesArray.map((s) => ({
    name: s.name,
    value: s.total,
  }));

  const totalRevenue = filteredSales
    .reduce((acc, s) => acc + (s.total || 0), 0)
    .toFixed(2);

  const totalProductsSold = filteredSales.reduce(
    (acc, s) => acc + s.items.reduce((iAcc, item) => iAcc + item.quantity, 0),
    0
  );

  const totalSales = filteredSales.length;

  return (
    <div>
      <Navbar />

      <div className="container py-5 mt-5">
        <h2 className="text-center text-primary fw-bold mb-4">
          📊 Sales Report Dashboard
        </h2>

        {/* KPI CARDS */}
        <div className="d-flex flex-wrap justify-content-center mb-4 gap-3">
          <div className="card shadow-sm border-0 p-3 text-center" style={{ width: "180px", borderRadius: "1rem", cursor: "pointer" }} onClick={() => setShowSalesTable(!showSalesTable)}>
            <h6 className="text-muted">Total Sales</h6>
            <h4 className="fw-bold">{totalSales}</h4>
            <small className="text-primary">Click to view details</small>
          </div>

          <div className="card shadow-sm border-0 p-3 text-center" style={{ width: "180px", borderRadius: "1rem", cursor: "pointer" }} onClick={() => setShowProductTable(!showProductTable)}>
            <h6 className="text-muted">Total Products Sold</h6>
            <h4 className="fw-bold">{totalProductsSold}</h4>
            <small className="text-primary">Click to view details</small>
          </div>

          <div className="card shadow-sm border-0 p-3 text-center" style={{ width: "180px", borderRadius: "1rem" }}>
            <h6 className="text-muted">Total Revenue (₹)</h6>
            <h4 className="fw-bold">₹{totalRevenue}</h4>
          </div>
        </div>

        {/* SALES TABLE */}
        {showSalesTable && (
          <div className="card shadow-sm border-0 mb-4">
            <div className="card-header bg-black text-white fw-bold d-flex justify-content-between">
              <span>🧾 All Sales Records</span>
              <div>
                <button className="btn btn-sm btn-success me-5" onClick={() => {
                    const data = filteredSales.map((s, i) => ({
                      "#": i + 1,
                      Date: new Date(s.createdAt || s.date).toLocaleDateString(),
                      Staff: s.staff?.fullname || "N/A",
                      Total_Items: s.items.reduce((acc, item) => acc + item.quantity, 0),
                      Total_Amount: s.total
                    }));
                    exportToExcel(data, "Sales_Report");
                  }}>Print Excel</button>
                <span style={{ cursor: "pointer", fontSize: "25px" }} onClick={() => setShowSalesTable(false)}>❌</span>
              </div>
            </div>
            <div className="card-body table-responsive">
              <table className="table table-striped align-middle">
                <thead className="table-dark"><tr><th>#</th><th>Date</th><th>Staff</th><th>Total Items</th><th>Total Amount (₹)</th></tr></thead>
                <tbody>
                  {filteredSales.map((sale, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{new Date(sale.createdAt || sale.date).toLocaleDateString()}</td>
                      <td>{sale.staff?.fullname || "N/A"}</td>
                      <td>{sale.items.reduce((acc, item) => acc + item.quantity, 0)}</td>
                      <td>₹{sale.total?.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PRODUCT TABLE */}
        {showProductTable && (
          <div className="card shadow-sm border-0 mb-4">
            <div className="card-header bg-black text-white fw-bold d-flex justify-content-between">
              <span>📦 All Sold Products</span>
              <div>
                <button className="btn btn-sm btn-success me-5" onClick={() => {
                    const data = filteredSales.flatMap(sale => 
                      sale.items.map(item => ({
                        Date: new Date(sale.createdAt || sale.date).toLocaleDateString(),
                        Product: item.productName || item.product?.name,
                        Quantity: item.quantity,
                        Price: item.price,
                        Total: item.quantity * item.price
                      }))
                    );
                    exportToExcel(data, "Sold_Products_Report");
                  }}>Print Excel</button>
                <span style={{ cursor: "pointer", fontSize: "25px" }} onClick={() => setShowProductTable(false)}>❌</span>
              </div>
            </div>
            <div className="card-body table-responsive">
              <table className="table table-striped align-middle">
                <thead className="table-dark"><tr><th>#</th><th>Date</th><th>Product</th><th>Quantity</th><th>Price (₹)</th><th>Total (₹)</th></tr></thead>
                <tbody>
                  {filteredSales.flatMap((sale, saleIndex) =>
                    sale.items.map((item, index) => (
                      <tr key={`${saleIndex}-${index}`}>
                        <td>{saleIndex + 1}</td>
                        <td>{new Date(sale.createdAt || sale.date).toLocaleDateString()}</td>
                        <td>{item.productName || item.product?.name}</td>
                        <td>{item.quantity}</td>
                        <td>₹{item.price}</td>
                        <td>₹{(item.quantity * item.price).toFixed(2)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* FILTERS SECTION */}
        <div className="d-flex flex-wrap justify-content-center align-items-center mb-4 gap-2">
          <button className={`btn btn-sm ${timeFilter === "all" ? "btn-primary" : "btn-outline-primary"}`} onClick={() => { setTimeFilter("all"); setFromDate(""); setToDate(""); }}>All</button>
          <button className={`btn btn-sm ${timeFilter === "daily" ? "btn-primary" : "btn-outline-primary"}`} onClick={() => { setTimeFilter("daily"); setFromDate(""); setToDate(""); }}>Daily</button>
          
          <select 
            className="form-select form-select-sm w-auto" 
            value={["thisMonth", "prevMonth", "last3Months", "last6Months"].includes(timeFilter) ? timeFilter : ""} 
            onChange={(e) => { setTimeFilter(e.target.value); setFromDate(""); setToDate(""); }}
          >
            <option value="" disabled>Monthly</option>
            <option value="thisMonth">This Month</option>
            <option value="prevMonth">Previous Month</option>
            <option value="last3Months">Last 3 Months</option>
            <option value="last6Months">Last 6 Months</option>
          </select>

          <input type="date" className="form-control form-control-sm w-auto" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          <input type="date" className="form-control form-control-sm w-auto" value={toDate} onChange={(e) => setToDate(e.target.value)} />
          <button onClick={handleDateRangeFilter} className="btn btn-sm btn-success">Apply Range</button>
        </div>

        {/* PIE CHARTS */}
        <div className="row mb-5">
          <div className="col-md-6 mb-4">
            <div className="card shadow-lg border-0 p-3">
              <h5 className="text-center mb-3 fw-bold">📦 Product Revenue Distribution</h5>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={productPieData} dataKey="value" nameKey="name" outerRadius={100} innerRadius={50} paddingAngle={5} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {productPieData.map((entry, index) => (<Cell key={index} fill={COLORS[index % COLORS.length]} />))}
                  </Pie>
                  <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="col-md-6 mb-4">
            <div className="card shadow-lg border-0 p-3">
              <h5 className="text-center mb-3 fw-bold">🧑‍💼 Staff Sales Distribution</h5>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={staffPieData} dataKey="value" nameKey="name" outerRadius={100} innerRadius={50} paddingAngle={5} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {staffPieData.map((entry, index) => (<Cell key={index} fill={COLORS[index % COLORS.length]} />))}
                  </Pie>
                  <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* PRODUCT-WISE SUMMARY */}
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-header bg-primary text-white fw-bold">📦 Product-wise Sales Summary</div>
          <div className="card-body table-responsive">
            <table className="table table-striped align-middle">
              <thead className="table-primary"><tr><th>#</th><th>Product</th><th>Category</th><th>Quantity Sold</th><th>Revenue (₹)</th></tr></thead>
              <tbody>
                {Object.entries(productWiseSales).map(([name, data], index) => (
                  <tr key={index}><td>{index + 1}</td><td>{name}</td><td>{data.category}</td><td>{data.quantity}</td><td>₹{data.revenue.toFixed(2)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* STAFF-WISE SUMMARY */}
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-header bg-success text-white fw-bold">🧑‍💼 Staff-wise Sales Summary</div>
          <div className="card-body table-responsive">
            <table className="table table-striped align-middle">
              <thead className="table-success"><tr><th>#</th><th>Staff</th><th>Total Sales (₹)</th></tr></thead>
              <tbody>
                {staffSalesArray.map((staff, index) => (
                  <tr key={index}><td>{index + 1}</td><td>{staff.name}</td><td>₹{staff.total.toFixed(2)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* CUSTOMER SUMMARY TABLE */}
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-header bg-dark text-white fw-bold d-flex justify-content-between align-items-center">
            <span> Customer Details (Showing Last 20 Active Customers)</span>
            <div className="d-flex gap-2">
                <input 
                    type="text" 
                    placeholder="Search Phone..." 
                    className="form-control form-control-sm w-auto"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                />
                <button className="btn btn-sm btn-success" onClick={() => {
                    const data = sortedCustomers.map((c, i) => ({
                    "#": i + 1,
                    Date: c.latestDate.toLocaleDateString(),
                    Phone: c.phone,
                    Customer: c.name,
                    Total_Orders: c.orderCount,
                    Total_Amount: c.totalSpent.toFixed(2)
                    }));
                    exportToExcel(data, "Customer_Summary");
                }}>Print Excel</button>
            </div>
          </div>
          <div className="card-body table-responsive">
            <table className="table table-striped align-middle table-hover">
              <thead className="table-dark">
                <tr><th>#</th><th>Last Transaction Date</th><th>Phone Number</th><th>Customer Name</th><th>Total Orders</th><th>Total Spent (₹)</th><th>History</th></tr>
              </thead>
              <tbody>
                {sortedCustomers.map((cust, index) => (
                  <React.Fragment key={index}>
                    <tr onClick={() => setExpandedCustomer(expandedCustomer === index ? null : index)} style={{ cursor: "pointer" }}>
                        <td>{index + 1}</td>
                        <td>{cust.latestDate.toLocaleDateString()}</td>
                        <td className="fw-bold">{cust.phone}</td>
                        <td>{cust.name}</td>
                        <td>{cust.orderCount}</td>
                        <td>₹{cust.totalSpent.toFixed(2)}</td>
                        <td className="text-primary">{expandedCustomer === index ? "Close" : "View"}</td>
                    </tr>
                    {expandedCustomer === index && (
                        <tr>
                            <td colSpan="7" className="bg-light p-3">
                                <div className="card card-body shadow-sm">
                                    <h6 className="fw-bold">Recent History for {cust.name}</h6>
                                    <table className="table table-sm table-bordered">
                                        <thead><tr className="table-secondary"><th>Date</th><th>Items</th><th>Total</th></tr></thead>
                                        <tbody>
                                            {cust.allSales.slice(0, 20).map((sale, i) => (
                                                <tr key={i}>
                                                    <td>{new Date(sale.createdAt || sale.date).toLocaleDateString()}</td>
                                                    <td>{sale.items.map(it => `${it.productName || it.product?.name} (x${it.quantity})`).join(", ")}</td>
                                                    <td>₹{sale.total.toFixed(2)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </td>
                        </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Report;