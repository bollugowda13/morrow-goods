import { useState } from "react";
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  DollarSign,
  AlertTriangle
} from "lucide-react";
import useApi from "../hooks/useApi";
import { apiRequest, formatMoney } from "../api";
import AdminProducts from "./AdminProducts";

function Dashboard() {
  const { data, loading, error } = useApi("/admin/dashboard");

  if (loading) return <p>Loading dashboard...</p>;
  if (error) return <p className="error">{error}</p>;
  if (!data) return null;

  return (
    <>
      <h2>Store overview</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <DollarSign />
          <p>Total sales</p>
          <h2>{formatMoney(data.totalSalesCents)}</h2>
        </div>

        <div className="stat-card">
          <ClipboardList />
          <p>Total orders</p>
          <h2>{data.totalOrders}</h2>
        </div>

        <div className="stat-card">
          <Package />
          <p>Total products</p>
          <h2>{data.totalProducts}</h2>
        </div>

        <div className="stat-card">
          <AlertTriangle />
          <p>Low-stock products</p>
          <h2>{data.lowStockProducts.length}</h2>
        </div>
      </div>

      <div className="admin-panel">
        <h3>Orders by status</h3>

        {Object.entries(data.ordersByStatus).map(([status, count]) => (
          <div className="chart-row" key={status}>
            <span>{status}</span>

            <div className="chart-track">
              <div
                className="chart-bar"
                style={{
                  width: `${data.totalOrders
                    ? count / data.totalOrders * 100
                    : 0}%`
                }}
              />
            </div>

            <strong>{count}</strong>
          </div>
        ))}
      </div>

      <div className="admin-panel">
        <h3>Low-stock products</h3>

        {data.lowStockProducts.length === 0 && (
          <p>All products have sufficient stock.</p>
        )}

        {data.lowStockProducts.map(product => (
          <div className="summary-line" key={product._id}>
            <span>{product.name}</span>
            <strong>{product.stock} left</strong>
          </div>
        ))}
      </div>
    </>
  );
}

function ManageOrders() {
  const { data, loading, error, reload } = useApi("/admin/orders");

  const [updateError, setUpdateError] = useState("");
  const [updating, setUpdating] = useState(null);

  const transitions = {
    Placed: ["Placed", "Shipped", "Cancelled"],
    Shipped: ["Shipped", "Delivered", "Cancelled"],
    Delivered: ["Delivered"],
    Cancelled: ["Cancelled"]
  };

  async function updateStatus(id, status) {
    setUpdating(id);
    setUpdateError("");

    try {
      await apiRequest(`/admin/orders/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });

      reload();

    } catch (err) {
      setUpdateError(err.message);
    } finally {
      setUpdating(null);
    }
  }

  return (
    <>
      <h2>Manage orders</h2>

      {loading && <p>Loading orders...</p>}
      {error && <p className="error">{error}</p>}
      {updateError && <p className="error">{updateError}</p>}

      {data?.map(order => (
        <article className="order-card" key={order._id}>
          <div className="order-header">
            <h3>Order #{order._id.slice(-8).toUpperCase()}</h3>

            <select
              value={order.status}
              disabled={updating === order._id}
              onChange={e => updateStatus(order._id, e.target.value)}
            >
              {transitions[order.status].map(status => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <p>{order.user?.name} — {order.user?.email}</p>

          {order.items.map(item => (
            <div className="summary-line" key={item._id}>
              <span>{item.name} × {item.quantity}</span>
              <span>{formatMoney(item.priceCents * item.quantity)}</span>
            </div>
          ))}

          <hr />

          <div className="summary-line">
            <strong>Total</strong>
            <strong>{formatMoney(order.totalCents)}</strong>
          </div>
        </article>
      ))}
    </>
  );
}

export default function Admin() {
  const [tab, setTab] = useState("dashboard");

  return (
    <main className="admin-layout">
      <aside className="admin-sidebar">
        <h2>Morrow Admin</h2>

        <button onClick={() => setTab("dashboard")}>
          <LayoutDashboard size={20} />
          Dashboard
        </button>

        <button onClick={() => setTab("products")}>
          <Package size={20} />
          Products
        </button>

        <button onClick={() => setTab("orders")}>
          <ClipboardList size={20} />
          Orders
        </button>
      </aside>

      <section className="admin-content">
        {tab === "dashboard" && <Dashboard />}
        {tab === "orders" && <ManageOrders />}
        {tab === "products" && <AdminProducts />}
      </section>
    </main>
  );
}