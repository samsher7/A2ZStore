
import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:5102/api/Customers/login",
        formData
      );

      // Save customer details
      const customerData = {
        customerId: response.data.customerId,
        fullName: response.data.fullName,
        email: response.data.email,
        token: response.data.token,
      };

      // Save customer and JWT token
      localStorage.setItem(
        "a2z_customer",
        JSON.stringify(customerData)
      );

      // Save token separately for API requests
      localStorage.setItem(
        "a2z_token",
        response.data.token
      );

      alert("Login successful! Welcome " + response.data.fullName);

      navigate("/");
    } catch (error) {
      const message =
        typeof error.response?.data === "string"
          ? error.response.data
          : error.response?.data?.title ||
            "Invalid email or password. Please try again.";

      alert(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card shadow border-0 p-4">

            <div className="text-center mb-4">
              <h2 className="fw-bold">A2Z</h2>
              <h5>Welcome Back</h5>
              <p className="text-muted">
                Login to your account
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <label className="form-label">
                Email Address
              </label>

              <input
                className="form-control mb-3"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email"
                required
              />

              <label className="form-label">
                Password
              </label>

              <input
                className="form-control mb-4"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter password"
                required
              />

              <button
                className="btn btn-dark w-100 py-2"
                type="submit"
                disabled={loading}
              >
                {loading ? "Please wait..." : "Login"}
              </button>
            </form>

            <div className="text-center mt-4">
              Don't have an account?{" "}
              <Link to="/register">
                Register
              </Link>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
