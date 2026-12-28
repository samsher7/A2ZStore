
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function CustomerDashboard() {
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("a2z_token");

      if (!token) {
        localStorage.removeItem("a2z_customer");
        navigate("/login");
        return;
      }

      try {
        const response = await axios.get(
          "http://localhost:5102/api/Customers/me",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setCustomer(response.data);

      } catch (error) {
        console.error("Profile Error:", error);

        if (error.response?.status === 401) {
          localStorage.removeItem("a2z_customer");
          localStorage.removeItem("a2z_token");
          navigate("/login");
          return;
        }

        setCustomer(null);

      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("a2z_customer");
    localStorage.removeItem("a2z_token");
    navigate("/login");
  };

  const handlePasswordChange = (e) => {
    setPasswordForm({
      ...passwordForm,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (passwordForm.newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    if (passwordForm.currentPassword === passwordForm.newPassword) {
      setPasswordError("New password must be different from current password.");
      return;
    }

    const token = localStorage.getItem("a2z_token");

    if (!token) {
      handleLogout();
      return;
    }

    try {
      setUpdatingPassword(true);

      const response = await axios.post(
        "http://localhost:5102/api/Customers/change-password",
        passwordForm,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setPasswordMessage(
        response.data.message || "Password changed successfully!"
      );

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

    } catch (error) {
      console.error("Change Password Error:", error);

      if (error.response?.status === 401) {
        handleLogout();
        return;
      }

      setPasswordError(
        error.response?.data?.message ||
        "Unable to change password. Please try again."
      );

    } finally {
      setUpdatingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-danger"></div>
        <p className="mt-3">Loading Profile...</p>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="container py-5 text-center">
        <h4>Unable to load profile</h4>
        <button
          className="btn btn-primary mt-3"
          onClick={() => navigate("/login")}
        >
          Login Again
        </button>
      </div>
    );
  }

  return (
    <div className="container py-5">

      <div className="mb-4">
        <span className="text-muted">
          A2Z COSMETIC & BANGLE STORE
        </span>
        <h2 className="fw-bold mt-2">My Dashboard</h2>
        <p className="text-muted">
          Welcome back, {customer.fullName}!
        </p>
      </div>

      <div className="row g-4">

        <div className="col-lg-4">
          <div className="card shadow-sm border-0 p-4 h-100">
            <div className="text-center">
              <div
                className="rounded-circle bg-light mx-auto mb-3 d-flex align-items-center justify-content-center"
                style={{
                  width: "90px",
                  height: "90px",
                  fontSize: "40px"
                }}
              >
                👤
              </div>

              <h4 className="fw-bold">
                {customer.fullName}
              </h4>

              <p className="text-muted mb-1">
                Customer ID: {customer.customerId}
              </p>
            </div>

            <hr />

            <p><strong>Email:</strong> {customer.email}</p>
            <p><strong>Mobile:</strong> {customer.mobile}</p>
            <p><strong>City:</strong> {customer.city || "Not added"}</p>
            <p><strong>State:</strong> {customer.state || "Not added"}</p>
            <p><strong>Address:</strong> {customer.address || "Not added"}</p>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="row g-3">

            <div className="col-md-6">
              <button
                className="card shadow-sm border-0 p-4 w-100 text-start h-100"
                onClick={() => navigate("/my-orders")}
              >
                <h2>📦</h2>
                <h5 className="fw-bold">My Orders</h5>
                <p className="text-muted mb-0">
                  View your orders and order status.
                </p>
              </button>
            </div>

            <div className="col-md-6">
              <button
                className="card shadow-sm border-0 p-4 w-100 text-start h-100"
                onClick={() => navigate("/products")}
              >
                <h2>🛍️</h2>
                <h5 className="fw-bold">Continue Shopping</h5>
                <p className="text-muted mb-0">
                  Explore our latest collection.
                </p>
              </button>
            </div>

            <div className="col-md-6">
              <button
                className="card shadow-sm border-0 p-4 w-100 text-start h-100"
                onClick={() => {
                  setShowPasswordForm(!showPasswordForm);
                  setPasswordMessage("");
                  setPasswordError("");
                }}
              >
                <h2>🔐</h2>
                <h5 className="fw-bold">Change Password</h5>
                <p className="text-muted mb-0">
                  Manage your account password.
                </p>
              </button>
            </div>

            <div className="col-md-6">
              <button
                className="card shadow-sm border-0 p-4 w-100 text-start h-100"
                onClick={handleLogout}
              >
                <h2>🚪</h2>
                <h5 className="fw-bold">Logout</h5>
                <p className="text-muted mb-0">
                  Logout from your account.
                </p>
              </button>
            </div>

          </div>

          {showPasswordForm && (
            <div className="card shadow-sm border-0 p-4 mt-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="fw-bold mb-0">
                  Change Password
                </h4>

                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowPasswordForm(false)}
                ></button>
              </div>

              {passwordMessage && (
                <div className="alert alert-success">
                  {passwordMessage}
                </div>
              )}

              {passwordError && (
                <div className="alert alert-danger">
                  {passwordError}
                </div>
              )}

              <form onSubmit={handleUpdatePassword}>

                <div className="mb-3">
                  <label className="form-label">
                    Current Password
                  </label>

                  <input
                    type={showPasswords ? "text" : "password"}
                    className="form-control"
                    name="currentPassword"
                    value={passwordForm.currentPassword}
                    onChange={handlePasswordChange}
                    required
                    autoComplete="current-password"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">
                    New Password
                  </label>

                  <input
                    type={showPasswords ? "text" : "password"}
                    className="form-control"
                    name="newPassword"
                    value={passwordForm.newPassword}
                    onChange={handlePasswordChange}
                    minLength="8"
                    required
                    autoComplete="new-password"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">
                    Confirm New Password
                  </label>

                  <input
                    type={showPasswords ? "text" : "password"}
                    className="form-control"
                    name="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordChange}
                    minLength="8"
                    required
                    autoComplete="new-password"
                  />
                </div>

                <div className="form-check mb-3">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="showPasswords"
                    checked={showPasswords}
                    onChange={(e) => setShowPasswords(e.target.checked)}
                  />

                  <label
                    className="form-check-label"
                    htmlFor="showPasswords"
                  >
                    Show Passwords
                  </label>
                </div>

                <button
                  type="submit"
                  className="btn btn-dark w-100"
                  disabled={updatingPassword}
                >
                  {updatingPassword
                    ? "Updating Password..."
                    : "Update Password"}
                </button>

              </form>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}

export default CustomerDashboard;
