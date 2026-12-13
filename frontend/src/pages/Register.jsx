import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Ticket, ArrowRight } from "lucide-react";
import api from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      await api.post("/auth/register", {
        name,
        email,
        password,
      });

      navigate("/login");
    } catch (error) {
      setError(error.response?.data?.message || "Unable to register");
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
          <p className="eyebrow">GOOD TIMES AWAIT</p>

          <h1>
            Make it
            <br />
            memorable<span className="gold">.</span>
          </h1>

          <p className="auth-description">
            From live music to match days, find your next plan.
          </p>
        </div>

        <div className="auth-decoration" aria-hidden="true">
          ✳
        </div>

        <p className="auth-footer">EVENT DISCOVERY & TICKETING · 2026</p>
      </div>

      <div className="auth-right">
        <div className="auth-form">
          <p className="eyebrow green">JOIN GATHER</p>

          <h2>Create an account.</h2>

          <p className="subtitle">Your next experience starts here.</p>

          <form onSubmit={handleRegister}>
            <label htmlFor="register-name">Full name</label>

            <input
              id="register-name"
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label htmlFor="register-email">Email address</label>

            <input
              id="register-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label htmlFor="register-password">Password</label>

            <input
              id="register-password"
              type="password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />

            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}

            <button className="primary-btn w-full mt-6" disabled={loading}>
              {loading ? "Creating account..." : "Create account"}

              <ArrowRight size={19} />
            </button>
          </form>

          <p className="mt-6 text-gray-500">
            Already a member?{" "}
            <Link to="/login" className="text-link">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
