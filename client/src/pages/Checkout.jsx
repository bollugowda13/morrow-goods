import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest, formatMoney } from "../api";
import { clearCart } from "../store";

export default function Checkout() {
  const items = useSelector(state => state.cart.items);
  const user = useSelector(state => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    name: user?.name || "",
    address: "",
    city: "",
    postalCode: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const subtotal = items.reduce(
    (sum, item) =>
      sum + Math.round(item.price * 100) * item.quantity,
    0
  );

  const tax = Math.round(subtotal * 0.13);
  const total = subtotal + tax;

  function handleChange(event) {
    setAddress({
      ...address,
      [event.target.name]: event.target.value
    });
  }

  async function handleCheckout(event) {
    event.preventDefault();

    if (loading || items.length === 0) return;

    setLoading(true);
    setError("");

    try {
      await apiRequest("/orders", {
        method: "POST",
        body: JSON.stringify({
          items: items.map(item => ({
            product: item._id,
            quantity: item.quantity
          })),
          shippingAddress: address
        })
      });

      dispatch(clearCart());

      navigate("/orders", {
        state: { placed: true }
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <main className="empty-cart">
        <h1>Your bag is empty.</h1>
        <Link to="/" className="primary-button">Shop now</Link>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <h1>Checkout</h1>

      <div className="cart-layout">
        <form
          className="checkout-form"
          onSubmit={handleCheckout}
        >
          <h2>Shipping details</h2>

          {error && <p className="error" role="alert">{error}</p>}

          <label>
            Full name
            <input
              name="name"
              value={address.name}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Street address
            <input
              name="address"
              value={address.address}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            City
            <input
              name="city"
              value={address.city}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Postal code
            <input
              name="postalCode"
              value={address.postalCode}
              onChange={handleChange}
              required
            />
          </label>

          <h2>Payment</h2>
          <p>Mock payment — no real money will be charged.</p>

          <label className="payment-checkbox">
            <input type="checkbox" required />
            Confirm simulated payment
          </label>

          <button
            className="primary-button"
            disabled={loading}
          >
            {loading ? "Placing order..." : "Place order"}
          </button>
        </form>

        <aside className="summary-card">
          <h2>Order summary</h2>

          {items.map(item => (
            <div className="summary-line" key={item._id}>
              <span>{item.name} × {item.quantity}</span>
              <span>
                {formatMoney(Math.round(item.price * 100) * item.quantity)}
              </span>
            </div>
          ))}

          <hr />

          <div className="summary-line">
            <span>Subtotal</span>
            <span>{formatMoney(subtotal)}</span>
          </div>

          <div className="summary-line">
            <span>Tax (13%)</span>
            <span>{formatMoney(tax)}</span>
          </div>

          <hr />

          <div className="summary-line">
            <strong>Total</strong>
            <strong>{formatMoney(total)}</strong>
          </div>
        </aside>
      </div>
    </main>
  );
}