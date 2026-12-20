import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { ShoppingBag, Minus, Plus, Trash2 } from "lucide-react";
import { updateQuantity, removeFromCart } from "../store";
import { formatMoney, imageUrl } from "../api";

export default function Cart() {
  const items = useSelector(state => state.cart.items);
  const dispatch = useDispatch();

  const subtotal = items.reduce(
    (sum, item) =>
      sum + Math.round(item.price * 100) * item.quantity,
    0
  );

  const tax = Math.round(subtotal * 0.13);
  const total = subtotal + tax;

  if (items.length === 0) {
    return (
      <main className="empty-cart">
        <ShoppingBag size={60} />
        <h1>Your bag is empty.</h1>
        <Link to="/" className="primary-button">
          Continue shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <h1>Your shopping bag</h1>

      <div className="cart-layout">
        <section>
          {items.map(item => (
            <article className="cart-row" key={item._id}>
              <div className="cart-image">
                {item.image ? (
                  <img src={imageUrl(item.image)} alt={item.name} />
                ) : (
                  <ShoppingBag size={30} />
                )}
              </div>

              <div className="cart-details">
                <h3>{item.name}</h3>
                <p>{formatMoney(Math.round(item.price * 100))}</p>

                <div className="quantity-control">
                  <button
                    disabled={item.quantity <= 1}
                    onClick={() => dispatch(updateQuantity({
                      id: item._id,
                      quantity: item.quantity - 1
                    }))}
                  >
                    <Minus size={16} />
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    disabled={item.quantity >= Math.min(item.stock, 99)}
                    onClick={() => dispatch(updateQuantity({
                      id: item._id,
                      quantity: item.quantity + 1
                    }))}
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              <div>
                <strong>
                  {formatMoney(Math.round(item.price * 100) * item.quantity)}
                </strong>

                <button
                  className="remove-button"
                  onClick={() => dispatch(removeFromCart(item._id))}
                  aria-label={`Remove ${item.name}`}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </article>
          ))}
        </section>

        <aside className="summary-card">
          <h2>Order summary</h2>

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

          <Link to="/checkout" className="primary-button">
            Proceed to checkout
          </Link>

          <Link to="/" className="continue-shopping">
            Continue shopping
          </Link>
        </aside>
      </div>
    </main>
  );
}