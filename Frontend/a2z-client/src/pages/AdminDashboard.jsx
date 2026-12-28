
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import "./AdminDashboard.css";

const API_URL = "http://localhost:5102/api";

function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalRevenue: 0,
  });

  const [orders, setOrders] = useState([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [statsError, setStatsError] = useState("");
  const [ordersError, setOrdersError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("a2z_admin_token");

    if (!token) {
      setStatsError("Admin login required. Please login again.");
      setOrdersError("Admin login required. Please login again.");
      setStatsLoading(false);
      setOrdersLoading(false);
      return;
    }

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    const loadStats = async () => {
      try {
        const response = await fetch(`${API_URL}/AdminDashboard/stats`, {
          headers,
        });

        if (!response.ok) {
          throw new Error(`Dashboard error: ${response.status}`);
        }

        const data = await response.json();

        setStats({
          totalProducts: data.totalProducts ?? 0,
          totalOrders: data.totalOrders ?? 0,
          totalCustomers: data.totalCustomers ?? 0,
          totalRevenue: data.totalRevenue ?? 0,
        });
      } catch (error) {
        setStatsError(error.message);
      } finally {
        setStatsLoading(false);
      }
    };

    const loadOrders = async () => {
      try {
        const response = await fetch(`${API_URL}/Orders`, {
          headers,
        });

        if (!response.ok) {
          throw new Error(`Orders load nahi hue: ${response.status}`);
        }

        const data = await response.json();

        setOrders(Array.isArray(data) ? data : []);
        setOrdersError("");
      } catch (error) {
        setOrdersError(error.message);
      } finally {
        setOrdersLoading(false);
      }
    };

    loadStats();
    loadOrders();
  }, []);

  const formatAmount = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const getStatusClass = (status) => {
    const value = (status || "").toLowerCase();

    if (value === "delivered" || value === "completed") {
      return "delivered";
    }

    if (value === "processing" || value === "shipped") {
      return "processing";
    }

    if (value === "cancelled") {
      return "cancelled";
    }

    return "pending";
  };

  const statCards = [
    {
      title: "Total Products",
      value: stats.totalProducts,
      icon: "fa-box",
      color: "purple",
    },
    {
      title: "Total Orders",
      value: stats.totalOrders,
      icon: "fa-shopping-bag",
      color: "pink",
    },
    {
      title: "Total Customers",
      value: stats.totalCustomers,
      icon: "fa-users",
      color: "orange",
    },
    {
      title: "Total Revenue",
      value: formatAmount(stats.totalRevenue),
      icon: "fa-wallet",
      color: "green",
    },
  ];

  return (
    <AdminLayout>
      <div className="admin-dashboard-content">

        <section className="admin-welcome">
          <div>
            <span>WELCOME TO A2Z STORE</span>
            <h1>Manage Your Store</h1>
            <p>Everything you need to manage your business in one place.</p>
          </div>
          <div className="welcome-icon">🛍️</div>
        </section>

        {statsError && (
          <div className="alert alert-danger">{statsError}</div>
        )}

        <section className="admin-stats">
          {statCards.map((item) => (
            <div className="admin-stat-card" key={item.title}>
              <div className={`stat-icon ${item.color}`}>
                <i className={`fas ${item.icon}`}></i>
              </div>

              <div className="stat-details">
                <p>{item.title}</p>
                <h2>{statsLoading ? "Loading..." : item.value}</h2>
                <span>
                  <i className="fas fa-database"></i> Live database
                </span>
              </div>
            </div>
          ))}
        </section>

        <section className="admin-content-grid">

          {/* LIVE RECENT ORDERS */}
          <div className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <h3>Recent Orders</h3>
                <p>Latest customer orders</p>
              </div>

              <button
                className="admin-view-btn"
                onClick={() => navigate("/admin/orders")}
              >
                View All
              </button>
            </div>

            {ordersError && (
              <div className="alert alert-danger">
                {ordersError}
              </div>
            )}

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ORDER ID</th>
                    <th>CUSTOMER</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {ordersLoading ? (
                    <tr>
                      <td colSpan="4" className="text-center">
                        Loading orders...
                      </td>
                    </tr>
                  ) : ordersError ? (
                    <tr>
                      <td colSpan="4" className="text-center">
                        Orders load nahi ho sake.
                      </td>
                    </tr>
                  ) : orders.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center">
                        Abhi koi order available nahi hai.
                      </td>
                    </tr>
                  ) : (
                    orders.slice(0, 5).map((order) => (
                      <tr key={order.orderId}>
                        <td>#{order.orderId}</td>
                        <td>{order.fullName || "Customer"}</td>
                        <td>{formatAmount(order.totalAmount)}</td>
                        <td>
                          <span
                            className={`order-status ${getStatusClass(
                              order.status
                            )}`}
                          >
                            {order.status || "Pending"}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <small className="text-muted">
              Showing latest 5 orders from database.
            </small>
          </div>

          {/* QUICK OVERVIEW */}
          <div className="admin-panel quick-panel">
            <h3>Quick Overview</h3>
            <p>Your store activity</p>

            <div
              className="quick-item"
              onClick={() => navigate("/admin/products")}
              role="button"
            >
              <div className="quick-icon pink">
                <i className="fas fa-box"></i>
              </div>
              <div>
                <strong>Products</strong>
                <span>Manage inventory</span>
              </div>
              <i className="fas fa-chevron-right"></i>
            </div>

            <div
              className="quick-item"
              onClick={() => navigate("/admin/orders")}
              role="button"
            >
              <div className="quick-icon orange">
                <i className="fas fa-shopping-cart"></i>
              </div>
              <div>
                <strong>Orders</strong>
                <span>Track customer orders</span>
              </div>
              <i className="fas fa-chevron-right"></i>
            </div>

            <div
              className="quick-item"
              onClick={() => navigate("/admin/customers")}
              role="button"
            >
              <div className="quick-icon green">
                <i className="fas fa-users"></i>
              </div>
              <div>
                <strong>Customers</strong>
                <span>View your customers</span>
              </div>
              <i className="fas fa-chevron-right"></i>
            </div>
          </div>

        </section>

        <footer className="admin-footer">
          © 2026 A2Z Cosmetic & Bangle Store. All Rights Reserved.
        </footer>

      </div>
    </AdminLayout>
  );
}

export default AdminDashboard;
