import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Ticket, Eye, EyeOff, ArrowRight } from "lucide-react";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const { token, user } = response.data;

      if (!token || !user) {
        setError("Unable to retrieve account details");
        return;
      }

      localStorage.setItem("token", token);

      localStorage.setItem("user", JSON.stringify(user));

      navigate("/dashboard");
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to connect to the server",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="brand light">
          <span className="brand-icon">
            <Ticket size={26} />
          </span>
          gather<span className="gold">.</span>
        </div>

        <div className="auth-heading">
          <p className="eyebrow">YOUR PASS TO MORE</p>

          <h1>
            Life happens
            <br />
            live<span className="gold">.</span>
          </h1>

          <p className="auth-description">
            Find the moments worth showing up for.
          </p>
        </div>

        <div className="auth-decoration" aria-hidden="true">
          ✳
        </div>

        <p className="auth-footer">EVENT DISCOVERY & TICKETING · 2026</p>
      </div>

      <div className="auth-right">
        <div className="auth-form">
          <p className="eyebrow green">WELCOME TO GATHER</p>

          <h2>Good to see you.</h2>

          <p className="subtitle">
            Sign in to explore and manage your tickets.
          </p>

          <form onSubmit={handleLogin}>
            <label htmlFor="login-email">Email address</label>

            <input
              id="login-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

            <label htmlFor="login-password">Password</label>

            <div className="password-box">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}

            <button className="primary-btn w-full mt-6" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}

              <ArrowRight size={19} />
            </button>
          </form>

          <p className="mt-6 text-gray-500">
            New here?{" "}
            <Link className="text-link" to="/register">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
