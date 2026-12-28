
import "./CustomersManagement.css";
import { useEffect, useState } from "react";

const API_URL = "http://localhost:5102/api/Customers/admin/all";

function CustomersManagement() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("a2z_admin_token");

      if (!token) {
        throw new Error("Admin login required. Please login again.");
      }

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Customers load failed: ${response.status}`);
      }

      const data = await response.json();
      setCustomers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const activeCount = customers.filter((c) => c.isActive).length;
  const inactiveCount = customers.length - activeCount;

  const filteredCustomers = customers.filter((customer) => {
    const term = search.toLowerCase();

    const matchesSearch =
      String(customer.customerId).includes(term) ||
      (customer.fullName || "").toLowerCase().includes(term) ||
      (customer.email || "").toLowerCase().includes(term) ||
      (customer.mobile || "").toLowerCase().includes(term);

    const matchesStatus =
      filterStatus === "All" ||
      (filterStatus === "Active" && customer.isActive) ||
      (filterStatus === "Inactive" && !customer.isActive);

    return matchesSearch && matchesStatus;
  });

  const statCards = [
    {
      title: "Total Customers",
      value: customers.length,
      icon: "fa-users",
      color: "purple",
    },
    {
      title: "Active Customers",
      value: activeCount,
      icon: "fa-user-check",
      color: "green",
    },
    {
      title: "Inactive Customers",
      value: inactiveCount,
      icon: "fa-user-times",
      color: "red",
    },
  ];

  return (
    <div className="customers-management">

      {/* HEADER */}
      <div className="customers-page-header">
        <div>
          <span className="customers-eyebrow">A2Z STORE ADMIN</span>
          <h2>Customers Management</h2>
          <p>Manage and view your registered customers.</p>
        </div>

        <button
          className="customers-refresh-btn"
          onClick={loadCustomers}
          disabled={loading}
        >
          <i className="fas fa-sync-alt"></i>
          Refresh Customers
        </button>
      </div>

      {error && (
        <div className="customers-error">
          <i className="fas fa-exclamation-circle"></i>
          {error}
        </div>
      )}

      {/* STATISTICS */}
      <section className="customers-stats-grid">
        {statCards.map((item) => (
          <div className="customers-stat-card" key={item.title}>
            <div className={`customers-stat-icon ${item.color}`}>
              <i className={`fas ${item.icon}`}></i>
            </div>

            <div>
              <span>{item.title}</span>
              <h3>{loading ? "..." : item.value}</h3>
            </div>
          </div>
        ))}
      </section>

      {/* SEARCH AND FILTER */}
      <section className="customers-filter-panel">
        <div className="customers-search-box">
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Search name, email, mobile or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch("")}>
              <i className="fas fa-times"></i>
            </button>
          )}
        </div>

        <div className="customers-filter-box">
          <i className="fas fa-filter"></i>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="All">All Customers</option>
            <option value="Active">Active Customers</option>
            <option value="Inactive">Inactive Customers</option>
          </select>
        </div>
      </section>

      {/* CUSTOMER TABLE */}
      <section className="customers-table-panel">
        <div className="customers-table-heading">
          <div>
            <h3>All Customers</h3>
            <p>Registered customer information</p>
          </div>

          <span className="customers-count">
            {filteredCustomers.length} Customers
          </span>
        </div>

        <div className="table-responsive">
          <table className="customers-data-table">
            <thead>
              <tr>
                <th>CUSTOMER</th>
                <th>EMAIL</th>
                <th>MOBILE</th>
                <th>CITY</th>
                <th>JOINED DATE</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="customers-empty">
                    <i className="fas fa-spinner fa-spin"></i>
                    Loading customers...
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="customers-empty">
                    <i className="fas fa-users"></i>
                    No customers found.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr key={customer.customerId}>
                    <td>
                      <div className="customer-name-cell">
                        <div className="customer-avatar">
                          {(customer.fullName || "C")
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                        <div>
                          <strong>{customer.fullName}</strong>
                          <small>#{customer.customerId}</small>
                        </div>
                      </div>
                    </td>

                    <td>{customer.email}</td>
                    <td>{customer.mobile}</td>
                    <td>{customer.city || "-"}</td>
                    <td>{formatDate(customer.createdAt)}</td>

                    <td>
                      <span
                        className={`customer-status ${
                          customer.isActive ? "active" : "inactive"
                        }`}
                      >
                        {customer.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <button
                        className="customer-view-btn"
                        onClick={() => setSelectedCustomer(customer)}
                      >
                        <i className="fas fa-eye"></i>
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && (
          <div className="customers-table-footer">
            Showing {filteredCustomers.length} of {customers.length} customers
          </div>
        )}
      </section>

      {/* CUSTOMER DETAILS MODAL */}
      {selectedCustomer && (
        <div
          className="customer-modal-backdrop"
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            className="customer-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="customer-modal-header">
              <div>
                <span>CUSTOMER PROFILE</span>
                <h3>{selectedCustomer.fullName}</h3>
              </div>

              <button onClick={() => setSelectedCustomer(null)}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="customer-modal-body">
              <div className="customer-profile-avatar">
                {(selectedCustomer.fullName || "C")
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div className="customer-detail-grid">
                <div>
                  <span>Customer ID</span>
                  <strong>#{selectedCustomer.customerId}</strong>
                </div>

                <div>
                  <span>Full Name</span>
                  <strong>{selectedCustomer.fullName}</strong>
                </div>

                <div>
                  <span>Email Address</span>
                  <strong>{selectedCustomer.email}</strong>
                </div>

                <div>
                  <span>Mobile Number</span>
                  <strong>{selectedCustomer.mobile}</strong>
                </div>

                <div>
                  <span>City</span>
                  <strong>{selectedCustomer.city || "-"}</strong>
                </div>

                <div>
                  <span>State</span>
                  <strong>{selectedCustomer.state || "-"}</strong>
                </div>

                <div>
                  <span>Pincode</span>
                  <strong>{selectedCustomer.pincode || "-"}</strong>
                </div>

                <div>
                  <span>Registration Date</span>
                  <strong>{formatDate(selectedCustomer.createdAt)}</strong>
                </div>

                <div className="full-width">
                  <span>Address</span>
                  <strong>{selectedCustomer.address || "-"}</strong>
                </div>

                <div>
                  <span>Account Status</span>
                  <strong className={selectedCustomer.isActive ? "active-text" : "inactive-text"}>
                    {selectedCustomer.isActive ? "Active" : "Inactive"}
                  </strong>
                </div>
              </div>
            </div>

            <div className="customer-modal-footer">
              <button onClick={() => setSelectedCustomer(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CustomersManagement;
