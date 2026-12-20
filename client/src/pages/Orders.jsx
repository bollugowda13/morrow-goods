import { useLocation, Link } from "react-router-dom";
import useApi from "../hooks/useApi";
import { formatMoney } from "../api";

export default function Orders() {
  const { data, loading, error } = useApi("/orders/my-orders");
  const location = useLocation();

  return (
    <main className="page-shell">
      <h1>My orders</h1>

      {location.state?.placed && (
        <p className="notice">
          Your order has been placed successfully!
        </p>
      )}

      {loading && <p>Loading orders...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && data?.length === 0 && (
        <p>
          No orders yet. <Link to="/">Start shopping.</Link>
        </p>
      )}

      {data?.map(order => (
        <article className="order-card" key={order._id}>
          <div className="order-header">
            <div>
              <h3>Order #{order._id.slice(-8).toUpperCase()}</h3>
              <p>{new Date(order.createdAt).toLocaleDateString()}</p>
            </div>

            <span className={`order-status ${order.status.toLowerCase()}`}>
              {order.status}
            </span>
          </div>

          {order.items.map(item => (
            <div className="summary-line" key={item._id}>
              <span>{item.name} × {item.quantity}</span>
              <span>
                {formatMoney(item.priceCents * item.quantity)}
              </span>
            </div>
          ))}

          <hr />

          <div className="summary-line">
            <span>Tax</span>
            <span>{formatMoney(order.taxCents)}</span>
          </div>

          <div className="summary-line">
            <strong>Total paid</strong>
            <strong>{formatMoney(order.totalCents)}</strong>
          </div>

          <small>Mock payment</small>
        </article>
      ))}
    </main>
  );
}