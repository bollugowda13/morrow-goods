import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { apiRequest } from "../api";
import { loginSuccess } from "../store";

export default function Auth({ mode, onNotify }) {
  const isRegister = mode === "register";

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await apiRequest(
        isRegister ? "/auth/register" : "/auth/login",
        {
          method: "POST",
          body: JSON.stringify(
            isRegister
              ? { name, email, password }
              : { email, password }
          )
        }
      );

      if (isRegister) {
        onNotify({
          title: "Registration successful",
          message: "Your account has been created. Please log in."
        });

        navigate("/login", {
          state: { from: location.state?.from }
        });

      } else {
        dispatch(loginSuccess({
          user: data.user,
          token: data.token
        }));

        onNotify({
          title: "Login successful",
          message: `Welcome back, ${data.user.name}!`
        });

        navigate(
          data.user.role === "admin"
            ? "/admin"
            : location.state?.from || "/"
        );
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <span className="eyebrow">MORROW GOODS</span>

        <h1>{isRegister ? "Create account" : "Welcome back."}</h1>

        {error && (
          <p className="error" role="alert">{error}</p>
        )}

        {isRegister && (
          <label>
            Full name
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </label>
        )}

        <label>
          Email address
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            minLength={isRegister ? 8 : 1}
            required
          />
        </label>

        <button className="primary-button" disabled={loading}>
          {loading
            ? "Please wait..."
            : isRegister
              ? "Register"
              : "Log in"}
        </button>

        <p>
          {isRegister
            ? "Already have an account? "
            : "New customer? "}

          <Link
            to={isRegister ? "/login" : "/register"}
            state={{ from: location.state?.from }}
          >
            {isRegister ? "Log in" : "Create an account"}
          </Link>
        </p>
      </form>
    </main>
  );
}