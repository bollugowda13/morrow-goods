import { Routes, Route, Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { ShoppingBag, UserRound, LogOut } from "lucide-react";
import { logout } from "./store";
import Shop from "./pages/Shop";
import Auth from "./pages/Auth";
import Cart from "./pages/Cart";
import ProtectedRoute from "./components/ProtectedRoute";
import "./App.css";
import "./Shopping.css";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import Admin from "./pages/Admin";

function App() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector(state => state.auth.user);

  const cartCount = useSelector(state =>
    state.cart.items.reduce((sum, item) => sum + item.quantity, 0)
  );

  function handleLogout() {
    dispatch(logout());
    navigate("/");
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

        <Route path="/login" element={<Auth mode="login" />} />

        <Route path="/register" element={<Auth mode="register" />} />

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

      <footer>
        © 2026 Morrow Goods. Everyday, considered.
      </footer>
    </>
  );
}

export default App;