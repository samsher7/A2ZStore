import { useNavigate } from "react-router-dom";

function Cart({ cart, updateQuantity, removeFromCart }) {
  const navigate = useNavigate();
  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <div className="container section-space">
      <h2 className="mb-4">🛒 My Shopping Cart</h2>

      {cart.length === 0 ? (
        <div className="empty-cart">
          <div>🛍️</div>
          <h4>Your Cart is Empty</h4>
          <p>Add some beautiful products to your cart.</p>
          <a href="/products" className="shop-btn">
            Continue Shopping
          </a>
        </div>
      ) : (
        <>
          {cart.map((item) => (
            <div className="cart-item" key={item.id}>
              <div className="cart-item-icon">{item.icon}</div>

              <div className="cart-item-details">
                <h6>{item.name}</h6>
                <p>₹{item.price}</p>
              </div>

              <div className="quantity-control">
                <button onClick={() => updateQuantity(item.id, -1)}>−</button>

                <span>{item.quantity}</span>

                <button onClick={() => updateQuantity(item.id, 1)}>+</button>
              </div>

              <strong>₹{item.price * item.quantity}</strong>

              <button
                className="remove-cart-btn"
                onClick={() => removeFromCart(item.id)}
              >
                ✕
              </button>
            </div>
          ))}

          <div className="cart-summary">
            <h4>Order Summary</h4>

            <p>Total Items: {cartCount}</p>
            <h5>Total Amount: ₹{cartTotal}</h5>

            <button
              className="checkout-btn"
              onClick={() => navigate("/checkout")}
            >
              Proceed to Checkout →
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default Cart;
