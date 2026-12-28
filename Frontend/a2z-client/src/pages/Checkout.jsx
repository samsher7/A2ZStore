
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Checkout.css";

function Checkout({ cart = [], onOrderSuccess }) {
  const navigate = useNavigate();

  const [payment, setPayment] = useState("COD");
  const [placingOrder, setPlacingOrder] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    mobile: "",
    address: "",
    city: "",
    state: "Bihar",
    pincode: "",
  });

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  );

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!cart.length) {
      alert("Your cart is empty!");
      navigate("/products");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(form.mobile)) {
      alert("Enter a valid 10 digit mobile number.");
      return;
    }

    if (!/^\d{6}$/.test(form.pincode)) {
      alert("Enter a valid 6 digit PIN code.");
      return;
    }

    if (payment !== "COD") {
      alert("Online payment is not available yet. Please select COD.");
      return;
    }

    let customer;

    try {
      customer = JSON.parse(
        localStorage.getItem("a2z_customer") || "null"
      );
    } catch {
      customer = null;
    }

    const token = localStorage.getItem("a2z_token");

    if (!customer?.customerId || !token) {
      alert("Please login before placing your order.");
      navigate("/login");
      return;
    }

    // Secure payload: backend gets product prices from database.
    const orderData = {
      fullName: form.fullName.trim(),
      mobile: form.mobile.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim(),
      paymentMethod: "COD",
      items: cart.map((item) => ({
       productId: Number(item.productId ?? item.id),
        quantity: Number(item.quantity),
      })),
    };

    try {
      setPlacingOrder(true);

      const response = await axios.post(
        "http://localhost:5102/api/Orders",
        orderData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert(
        `Order placed successfully!\nOrder ID: ${response.data.orderId}\nTotal: ₹${response.data.totalAmount}\nStatus: ${response.data.status}`
      );

      onOrderSuccess?.();
      navigate("/my-orders");

    } catch (error) {
      console.error("Order Error:", error.response?.data || error);

      if (error.response?.status === 401) {
        localStorage.removeItem("a2z_customer");
        localStorage.removeItem("a2z_token");

        alert("Your login session has expired. Please login again.");
        navigate("/login");
        return;
      }

      const message =
        error.response?.data?.message ||
        "Unable to place order. Please try again.";

      alert(message);

    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="a2z-checkout-page">
      <div className="container">

        <div className="checkout-heading">
          <span className="checkout-eyebrow">
            A2Z COSMETIC & BANGLE STORE
          </span>
          <h1>Complete Your <span>Order</span></h1>
          <p>Just a few details and your favourite products are on their way.</p>

          <div className="checkout-steps">
            <span className="step-done">✓ Shopping</span>
            <i></i>
            <span className="step-active">2. Checkout</span>
            <i></i>
            <span>3. Confirmation</span>
          </div>
        </div>

        <div className="row g-4 align-items-start">

          {/* Delivery Form */}
          <div className="col-lg-7">
            <div className="checkout-panel">

              <div className="checkout-panel-heading">
                <div className="checkout-icon">📍</div>
                <div>
                  <h4>Delivery Information</h4>
                  <p>Where should we deliver your order?</p>
                </div>
              </div>

              <form onSubmit={handleSubmit}>

                <div className="checkout-form-grid">

                  <div className="checkout-field full-width">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      name="fullName"
                      value={form.fullName}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div className="checkout-field">
                    <label>Mobile Number *</label>
                    <input
                      type="tel"
                      name="mobile"
                      maxLength="10"
                      value={form.mobile}
                      onChange={handleChange}
                      placeholder="10 digit mobile number"
                      required
                    />
                  </div>

                  <div className="checkout-field">
                    <label>PIN Code *</label>
                    <input
                      type="text"
                      name="pincode"
                      maxLength="6"
                      value={form.pincode}
                      onChange={handleChange}
                      placeholder="6 digit PIN code"
                      required
                    />
                  </div>

                  <div className="checkout-field full-width">
                    <label>Full Address *</label>
                    <textarea
                      name="address"
                      rows="3"
                      value={form.address}
                      onChange={handleChange}
                      placeholder="House number, street, area..."
                      required
                    />
                  </div>

                  <div className="checkout-field">
                    <label>City / District *</label>
                    <input
                      type="text"
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      placeholder="Enter your city"
                      required
                    />
                  </div>

                  <div className="checkout-field">
                    <label>State *</label>
                    <input
                      type="text"
                      name="state"
                      value={form.state}
                      onChange={handleChange}
                      required
                    />
                  </div>

                </div>

                <div className="checkout-divider"></div>

                <div className="checkout-panel-heading payment-heading">
                  <div className="checkout-icon">💳</div>
                  <div>
                    <h4>Payment Method</h4>
                    <p>Select your preferred payment option.</p>
                  </div>
                </div>

                <label className={`checkout-payment-option ${payment === "COD" ? "selected" : ""}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="COD"
                    checked={payment === "COD"}
                    onChange={(e) => setPayment(e.target.value)}
                  />
                  <span className="payment-symbol">💵</span>
                  <span className="payment-text">
                    <strong>Cash on Delivery</strong>
                    <small>Pay when your order arrives.</small>
                  </span>
                  <span className="payment-check">✓</span>
                </label>

                <label className="checkout-payment-option disabled-payment">
                  <input
                    type="radio"
                    name="payment"
                    value="Online"
                    disabled
                  />
                  <span className="payment-symbol">💳</span>
                  <span className="payment-text">
                    <strong>Online Payment</strong>
                    <small>Coming soon</small>
                  </span>
                  <span className="payment-coming">Soon</span>
                </label>

                <button
                  className="checkout-place-btn"
                  type="submit"
                  disabled={cart.length === 0 || placingOrder}
                >
                  {placingOrder ? (
                    "Placing Your Order..."
                  ) : (
                    <>Place Order <span>→</span></>
                  )}
                </button>

                <p className="checkout-secure-note">
                  🔒 Your order details are securely processed.
                </p>

              </form>
            </div>
          </div>

          {/* Order Summary */}
          <div className="col-lg-5">
            <div className="checkout-summary">

              <div className="summary-heading">
                <div>
                  <h4>Order Summary</h4>
                  <p>{cart.length} item(s) in your cart</p>
                </div>
                <span className="summary-bag">🛍️</span>
              </div>

              <div className="checkout-items">
                {cart.length === 0 ? (
                  <p className="empty-cart-message">
                    Your cart is empty.
                  </p>
                ) : (
                  cart.map((item) => (
                    <div className="checkout-product" key={item.id}>
                      <div className="checkout-product-image">
                        <img
                          src={item.image || "/placeholder.png"}
                          alt={item.name}
                        />
                      </div>

                      <div className="checkout-product-info">
                        <h6>{item.name}</h6>
                        <p>Quantity: {item.quantity}</p>
                      </div>

                      <strong>
                        ₹{(
                          Number(item.price) * Number(item.quantity)
                        ).toLocaleString("en-IN")}
                      </strong>
                    </div>
                  ))
                )}
              </div>

              <div className="summary-calculation">
                <div>
                  <span>Subtotal</span>
                  <strong>₹{total.toLocaleString("en-IN")}</strong>
                </div>
                <div>
                  <span>Delivery</span>
                  <strong className="delivery-free">To be confirmed</strong>
                </div>
              </div>

              <div className="summary-grand-total">
                <span>Estimated Total</span>
                <strong>₹{total.toLocaleString("en-IN")}</strong>
              </div>

              <div className="summary-bottom-note">
                <span>❤️</span>
                <p>Thank you for shopping with A2Z Store!</p>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Checkout;
