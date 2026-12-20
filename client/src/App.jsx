import { useState, useEffect } from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { ShoppingBag, UserRound, LogOut } from "lucide-react";
import { logout } from "./store";

import Shop from "./pages/Shop";
import Auth from "./pages/Auth";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import Admin from "./pages/Admin";
import ProtectedRoute from "./components/ProtectedRoute";

import "./App.css";
import "./Shopping.css";

function App() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [notification, setNotification] = useState(null);

  const user = useSelector(state => state.auth.user);

  const cartCount = useSelector(state =>
    state.cart.items.reduce((sum, item) => sum + item.quantity, 0)
  );

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification(null);
    }, 4000);

    return () => clearTimeout(timer);
  }, [notification]);

  function handleLogout() {
  dispatch(logout());

  setNotification({
    title: "Logout successful",
    message: "You have been logged out successfully."
  });

  navigate("/login", { replace: true });
}

  return (
    <>
      <header className="navbar">
        <Link to="/" className="logo">morrow.</Link>

        <nav>
          <Link to="/">Shop</Link>

          {user?.role === "customer" && (
            <Link to="/orders">My Orders</Link>
          )}

          {user?.role === "admin" && (
            <Link to="/admin">Admin Dashboard</Link>
          )}

          {user ? (
            <>
              <span>Hi, {user.name}</span>

              <button className="nav-button" onClick={handleLogout}>
                <LogOut size={18} />
                Logout
              </button>
            </>
          ) : (
            <Link to="/login">
              <UserRound size={20} /> Login
            </Link>
          )}

          {user?.role !== "admin" && (
            <Link to="/cart">
              <ShoppingBag size={20} /> {cartCount}
            </Link>
          )}
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<Shop />} />

        <Route path="/login" element={
          <Auth
            key="login"
            mode="login"
            onNotify={setNotification}
          />
        } />

        <Route path="/register" element={
          <Auth
            key="register"
            mode="register"
            onNotify={setNotification}
          />
        } />

        <Route path="/cart" element={<Cart />} />

        <Route path="/checkout" element={
          <ProtectedRoute role="customer">
            <Checkout />
          </ProtectedRoute>
        } />

        <Route path="/orders" element={
          <ProtectedRoute role="customer">
            <Orders />
          </ProtectedRoute>
        } />

        <Route path="/admin" element={
          <ProtectedRoute role="admin">
            <Admin />
          </ProtectedRoute>
        } />
      </Routes>

      {notification && (
        <div className="cart-toast" role="status">
          <div>
            <strong>✓ {notification.title}</strong>
            <p>{notification.message}</p>
          </div>

          <button
            onClick={() => setNotification(null)}
            aria-label="Close notification"
          >
            ×
          </button>
        </div>
      )}

      <footer>
        © 2026 Morrow Goods. Everyday, considered.
      </footer>
    </>
  );
}

export default App;