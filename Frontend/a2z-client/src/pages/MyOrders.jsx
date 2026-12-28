
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function MyOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      let customer = null;

      try {
        customer = JSON.parse(
          localStorage.getItem("a2z_customer") || "null"
        );
      } catch {
        customer = null;
      }

      const token = localStorage.getItem("a2z_token");

      if (!customer?.customerId || !token) {
        localStorage.removeItem("a2z_customer");
        localStorage.removeItem("a2z_token");
        setLoading(false);
        navigate("/login");
        return;
      }

      try {
        const response = await axios.get(
          "http://localhost:5102/api/Orders/my-orders",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setOrders(
          Array.isArray(response.data) ? response.data : []
        );

      } catch (err) {
        console.error("Orders API Error:", err);

        if (err.response?.status === 401) {
          localStorage.removeItem("a2z_customer");
          localStorage.removeItem("a2z_token");
          navigate("/login");
          return;
        }

        setError(
          err.response?.data?.message ||
          "Unable to load your orders. Please try again."
        );

      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [navigate]);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="container py-5">

      <h2 className="fw-bold mb-4">My Orders</h2>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-danger"></div>
          <p className="mt-3">Loading your orders...</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="card shadow-sm p-5 text-center">
          <h4>No Orders Yet</h4>
          <p className="text-muted">
            You haven't placed any orders yet.
          </p>

          <button
            className="btn btn-primary mt-3"
            onClick={() => navigate("/products")}
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="row g-4">

          {orders.map((order) => (
            <div className="col-12" key={order.orderId}>

              <div className="card shadow-sm border-0 p-3 p-md-4">

                <div className="d-flex justify-content-between flex-wrap gap-3 mb-3">

                  <div>
                    <h5 className="fw-bold mb-1">
                      Order #{order.orderId}
                    </h5>

                    <small className="text-muted">
                      Date: {formatDate(order.orderDate)}
                    </small>
                  </div>

                  <div>
                    <span
                      className={`badge ${
                        order.status === "Completed"
                          ? "bg-success"
                          : order.status === "Cancelled"
                          ? "bg-danger"
                          : "bg-warning text-dark"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                </div>

                <hr />

                <h6 className="fw-bold mb-3">
                  Ordered Products
                </h6>

                {order.orderItems?.map((item) => (
                  <div
                    className="d-flex justify-content-between border-bottom py-2"
                    key={item.orderItemId}
                  >
                    <div>
                      <strong>{item.productName}</strong>

                      <div className="text-muted small">
                        Quantity: {item.quantity}
                      </div>
                    </div>

                    <strong>
                      ₹{item.lineTotal}
                    </strong>
                  </div>
                ))}

                <div className="row mt-3">

                  <div className="col-md-6">
                    <p className="mb-1">
                      <strong>Payment:</strong>{" "}
                      {order.paymentMethod}
                    </p>

                    <p className="mb-1">
                      <strong>Delivery Address:</strong>{" "}
                      {order.address}, {order.city}, {order.state} - {order.pincode}
                    </p>
                  </div>

                  <div className="col-md-6 text-md-end">
                    <h5 className="fw-bold">
                      Total: ₹{order.totalAmount}
                    </h5>
                  </div>

                </div>

              </div>
            </div>
          ))}

        </div>
      )}

    </div>
  );
}

export default MyOrders;
