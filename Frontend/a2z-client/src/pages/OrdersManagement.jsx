
import "./OrdersManagement.css";
import { useEffect, useState } from "react";

const API_URL = "http://localhost:5102/api/Orders";

function OrdersManagement() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const statuses = [
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];

  const token = localStorage.getItem("a2z_admin_token");

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        throw new Error("Admin login required. Please login again.");
      }

      const response = await fetch(API_URL, { headers });

      if (!response.ok) {
        throw new Error(`Orders load failed: ${response.status}`);
      }

      const data = await response.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      setError("");

      const response = await fetch(`${API_URL}/${orderId}/status`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed.");
      }

      setOrders((previous) =>
        previous.map((order) =>
          order.orderId === orderId
            ? { ...order, status: data.status }
            : order
        )
      );

      setSelectedOrder((previous) =>
        previous?.orderId === orderId
          ? { ...previous, status: data.status }
          : previous
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const formatAmount = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getStatusClass = (status) => {
    const value = (status || "").toLowerCase();

    if (value === "delivered") return "delivered";
    if (value === "processing" || value === "shipped") return "processing";
    if (value === "cancelled") return "cancelled";

    return "pending";
  };

  const countStatus = (status) =>
    orders.filter(
      (order) =>
        (order.status || "").toLowerCase() === status.toLowerCase()
    ).length;

  const statCards = [
    {
      title: "Total Orders",
      value: orders.length,
      icon: "fa-shopping-bag",
      color: "purple",
    },
    {
      title: "Pending",
      value: countStatus("Pending"),
      icon: "fa-clock",
      color: "orange",
    },
    {
      title: "Processing",
      value: countStatus("Processing"),
      icon: "fa-sync-alt",
      color: "blue",
    },
    {
      title: "Delivered",
      value: countStatus("Delivered"),
      icon: "fa-check-circle",
      color: "green",
    },
    {
      title: "Cancelled",
      value: countStatus("Cancelled"),
      icon: "fa-times-circle",
      color: "red",
    },
  ];

  const filteredOrders = orders.filter((order) => {
    const term = search.toLowerCase();

    const matchesSearch =
      String(order.orderId).includes(term) ||
      (order.fullName || "").toLowerCase().includes(term) ||
      (order.mobile || "").toLowerCase().includes(term);

    const matchesStatus =
      filterStatus === "All" ||
      (order.status || "").toLowerCase() === filterStatus.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="orders-management">

      {/* PAGE HEADER */}
      <div className="orders-page-header">
        <div>
          <span className="orders-eyebrow">A2Z STORE ADMIN</span>
          <h2>Orders Management</h2>
          <p>Manage, track and update your customer orders.</p>
        </div>

        <button
          className="orders-refresh-btn"
          onClick={loadOrders}
          disabled={loading}
        >
          <i className="fas fa-sync-alt"></i>
          {loading ? "Loading..." : "Refresh Orders"}
        </button>
      </div>

      {error && (
        <div className="orders-error">
          <i className="fas fa-exclamation-circle"></i>
          {error}
        </div>
      )}

      {/* STATISTICS - ALL FIVE CARDS IN ONE GRID */}
      <section className="orders-stats-grid">
        {statCards.map((item) => (
          <div className="orders-stat-card" key={item.title}>
            <div className={`orders-stat-icon ${item.color}`}>
              <i className={`fas ${item.icon}`}></i>
            </div>

            <div className="orders-stat-info">
              <span>{item.title}</span>
              <h3>{loading ? "..." : item.value}</h3>
            </div>
          </div>
        ))}
      </section>

      {/* SEARCH AND FILTER */}
      <section className="orders-filter-panel">
        <div className="orders-search-box">
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Search by order ID, customer or mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch("")} title="Clear search">
              <i className="fas fa-times"></i>
            </button>
          )}
        </div>

        <div className="orders-filter-box">
          <i className="fas fa-filter"></i>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="All">All Status</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* ORDERS TABLE */}
      <section className="orders-table-panel">
        <div className="orders-table-heading">
          <div>
            <h3>All Orders</h3>
            <p>Latest customer order records</p>
          </div>

          <span className="orders-count">
            {filteredOrders.length} Orders
          </span>
        </div>

        <div className="table-responsive">
          <table className="orders-data-table">
            <thead>
              <tr>
                <th>ORDER ID</th>
                <th>CUSTOMER</th>
                <th>MOBILE</th>
                <th>DATE</th>
                <th>AMOUNT</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="orders-empty">
                    <i className="fas fa-spinner fa-spin"></i>
                    Loading orders...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="orders-empty">
                    <i className="fas fa-box-open"></i>
                    No orders found.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.orderId}>
                    <td>
                      <span className="orders-id">
                        #{order.orderId}
                      </span>
                    </td>

                    <td>
                      <strong className="orders-customer">
                        {order.fullName || "Customer"}
                      </strong>
                    </td>

                    <td>{order.mobile || "-"}</td>
                    <td>{formatDate(order.orderDate)}</td>

                    <td>
                      <strong className="orders-amount">
                        {formatAmount(order.totalAmount)}
                      </strong>
                    </td>

                    <td>
                      <select
                        className={`orders-status-select ${getStatusClass(
                          order.status
                        )}`}
                        value={order.status || "Pending"}
                        disabled={updatingId === order.orderId}
                        onChange={(e) =>
                          updateStatus(order.orderId, e.target.value)
                        }
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>

                      {updatingId === order.orderId && (
                        <small className="orders-updating">
                          Updating...
                        </small>
                      )}
                    </td>

                    <td>
                      <button
                        className="orders-view-btn"
                        onClick={() => setSelectedOrder(order)}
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
          <div className="orders-table-footer">
            Showing {filteredOrders.length} of {orders.length} orders
          </div>
        )}
      </section>

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div
          className="orders-modal-backdrop"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="orders-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="orders-modal-header">
              <div>
                <span>ORDER DETAILS</span>
                <h3>Order #{selectedOrder.orderId}</h3>
              </div>

              <button
                className="orders-modal-close"
                onClick={() => setSelectedOrder(null)}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="orders-modal-body">
              <div className="orders-detail-grid">
                <div>
                  <span>Customer Name</span>
                  <strong>{selectedOrder.fullName || "-"}</strong>
                </div>

                <div>
                  <span>Mobile Number</span>
                  <strong>{selectedOrder.mobile || "-"}</strong>
                </div>

                <div>
                  <span>Order Date</span>
                  <strong>{formatDate(selectedOrder.orderDate)}</strong>
                </div>

                <div>
                  <span>Payment Method</span>
                  <strong>{selectedOrder.paymentMethod || "-"}</strong>
                </div>

                <div className="full-width">
                  <span>Delivery Address</span>
                  <strong>
                    {selectedOrder.address || "-"}
                    {selectedOrder.city ? `, ${selectedOrder.city}` : ""}
                    {selectedOrder.state ? `, ${selectedOrder.state}` : ""}
                    {selectedOrder.pincode
                      ? ` - ${selectedOrder.pincode}`
                      : ""}
                  </strong>
                </div>
              </div>

              <h4 className="orders-products-heading">
                <i className="fas fa-shopping-basket"></i>
                Ordered Products
              </h4>

              <div className="table-responsive">
                <table className="orders-products-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Qty</th>
                      <th>Price</th>
                      <th>Total</th>
                    </tr>
                  </thead>

                  <tbody>
                    {(selectedOrder.orderItems || []).map((item) => (
                      <tr key={item.orderItemId}>
                        <td>{item.productName}</td>
                        <td>{item.quantity}</td>
                        <td>{formatAmount(item.unitPrice)}</td>
                        <td>{formatAmount(item.lineTotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="orders-modal-total">
                <span>Order Total</span>
                <strong>{formatAmount(selectedOrder.totalAmount)}</strong>
              </div>
            </div>

            <div className="orders-modal-footer">
              <button onClick={() => setSelectedOrder(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default OrdersManagement;
