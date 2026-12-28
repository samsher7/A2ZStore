
import { useNavigate, useLocation } from "react-router-dom";
import "./AdminDashboard.css";

function AdminLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const admin = JSON.parse(localStorage.getItem("a2z_admin") || "{}");

  const logout = () => {
    localStorage.removeItem("a2z_admin");
    localStorage.removeItem("a2z_admin_token");
    navigate("/admin/login");
  };

  const menuItems = [
    { label: "Dashboard", icon: "fa-th-large", path: "/admin/dashboard" },
    { label: "Products", icon: "fa-box", path: "/admin/products" },
    { label: "Orders", icon: "fa-shopping-bag", path: "/admin/orders" },
    { label: "Customers", icon: "fa-users", path: "/admin/customers" },
    { label: "Categories", icon: "fa-layer-group", path: "/admin/categories" },
    { label: "Reports", icon: "fa-chart-line", path: "/admin/reports" },
    { label: "Settings", icon: "fa-cog", path: "/admin/settings" },
  ];

  return (
    <div className="admin-layout">

      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">A2Z</div>
          <div>
            <h3>A2Z STORE</h3>
            <span>ADMIN PANEL</span>
          </div>
        </div>

        <div className="admin-menu-label">MAIN MENU</div>

        <button
          className={`admin-menu ${location.pathname === "/admin/dashboard" ? "active" : ""}`}
          onClick={() => navigate("/admin/dashboard")}
        >
          <i className="fas fa-th-large"></i>
          Dashboard
        </button>

        <div className="admin-menu-label">MANAGEMENT</div>

        {menuItems.slice(1, 5).map((item) => (
          <button
            key={item.path}
            className={`admin-menu ${location.pathname === item.path ? "active" : ""}`}
            onClick={() => navigate(item.path)}
          >
            <i className={`fas ${item.icon}`}></i>
            {item.label}
          </button>
        ))}

        <div className="admin-menu-label">SYSTEM</div>

        {menuItems.slice(5).map((item) => (
          <button
            key={item.path}
            className={`admin-menu ${location.pathname === item.path ? "active" : ""}`}
            onClick={() => navigate(item.path)}
          >
            <i className={`fas ${item.icon}`}></i>
            {item.label}
          </button>
        ))}

        <div className="admin-sidebar-bottom">
          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>{admin.fullName || "Administrator"}</strong>
              <span>Super Admin</span>
            </div>
          </div>

          <button className="admin-logout" onClick={logout}>
            <i className="fas fa-sign-out-alt"></i>
            Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div className="admin-header-title">
            <h2>A2Z Store Admin</h2>
            <p>Welcome back, {admin.fullName || "Administrator"}!</p>
          </div>

          <div className="admin-header-right">
            <span className="admin-status">
              <i className="fas fa-circle"></i> Online
            </span>
            <div className="admin-header-avatar">A</div>
          </div>
        </header>

        {children}
      </main>

    </div>
  );
}

export default AdminLayout;
