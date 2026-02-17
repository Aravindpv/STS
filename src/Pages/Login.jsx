import React, { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Particles from "react-tsparticles";
import { loadFull } from "tsparticles";

import "bootstrap/dist/css/bootstrap.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./Login.css";

import bgImage from "../assets/img-15.jpg"; // background image
import logo from "../assets/logo_new.png";

export default function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState(""); // changed from email
  const [password, setPassword] = useState("");
  const [error, setError] = useState(""); // for error messages
  const [loading, setLoading] = useState(false);

  const particlesInit = useCallback(async (engine) => {
    await loadFull(engine);
  }, []);

  // ===========================
  // LOGIN WEBSERVICE CALL
  // ===========================
  
const getApiBaseUrl = () => {
  const { origin, pathname } = window.location;

  // check if URL contains /Sentlysis
  if (pathname.toLowerCase().includes("/sentlysis")) {
    return `${origin}/Sentlysis`;
  }

  return origin;
};

const handleLogin = async (e) => {
  e.preventDefault();
  setError("");

  // ---------- VALIDATIONS ----------
  if (!username.trim()) {
    setError("Username is required");
    return;
  }
  if (!password.trim()) {
    setError("Password is required");
    return;
  }

  setLoading(true);

const apiBaseUrl = getApiBaseUrl();

//const apiBaseUrl = 'http://localhost:8080/Sentlysis';

  console.log("API Base URL:", apiBaseUrl);

  try {
    const response = await fetch(
      `${apiBaseUrl}/WebService/User/loginUser`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      }
    );

    const data = await response.json();
    setLoading(false);

    if (data.status === "Success") {
      sessionStorage.setItem("authToken", data.authToken);
      sessionStorage.setItem("lastActivityTime", Date.now());
      sessionStorage.setItem("fullname", data.fullname);
      sessionStorage.setItem("role", data.role);
      sessionStorage.setItem("company", data.company);
      sessionStorage.setItem("companyId", data.companyId);
      sessionStorage.setItem("userId", data.userId);
      navigate("/getAllCampaigns", { replace: true });
    } else {
      setError("Invalid username or password");
    }
  } catch (err) {
    setLoading(false);
    setError("Something went wrong. Try again later");
  }
};


  return (
    <div className="login-main">
      {/* Background image */}
      <img src={bgImage} alt="background" className="login-bg-img" />

      <Particles
        id="tsparticles"
        init={particlesInit}
        className="particles"
        options={{
          background: { color: "transparent" },
          particles: {
            number: { value: 60 },
            size: { value: 3 },
            color: { value: "#ffffff" },
            opacity: { value: 0.4 },
            links: {
              enable: true,
              color: "#fff",
              opacity: 0.15,
              distance: 150,
            },
            move: { enable: true, speed: 1.2 },
          },
          fullScreen: { enable: false },
        }}
      />

      
      <div className="login-card-wrapper">
        <div className="login-card shadow">

          <img src={logo} className="mb-3"/>
          <h5 className="text-center mb-4">Sign Into Your Account</h5>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="alert alert-danger py-2">{error}</div>
          )}

          <form onSubmit={handleLogin}>
            {/* Username */}
            <div className="input-group mb-4 login-input">
              <span className="input-group-text">
                <i className="fa fa-user"></i>
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            {/* Password */}
            <div className="input-group mb-3 login-input">
              <span className="input-group-text">
                <i className="fa fa-lock"></i>
              </span>
              <input
                type="password"
                className="form-control"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

           {/* <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <input type="checkbox" /> <small>Remember me</small>
              </div>
              <a href="#" className="forgot-text">Forgot Password</a>
            </div>*/}

           <button
                className="btn login-btn w-100 mt-4 d-flex justify-content-center align-items-center"
                type="submit"
                disabled={loading}
                >
                {loading ? (
                    <i className="fa fa-spinner fa-spin fa-lg"></i>
                ) : (
                    "LOGIN"
                )}
                </button>


          </form>
        </div>
      </div>
    </div>
  );
}
