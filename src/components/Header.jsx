import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import { useAxiosGetCall } from "../APICallRequest";

export default function Header({ toggleSidebar }) {
  const navigate = useNavigate();
  const { getAxiosPostCall } = useAxiosGetCall();

  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");

  const [loadingPwd, setLoadingPwd] = useState(false);
  const [pwdError, setPwdError] = useState("");
  const [pwdSuccess, setPwdSuccess] = useState("");

  const { role, company, fullname } = useMemo(() => ({
    role: sessionStorage.getItem("role"),
    company: sessionStorage.getItem("company"),
    fullname: sessionStorage.getItem("fullname"),
  }), []);

  const initials = fullname
    ? fullname.split(" ").map(n => n[0]).join("").toUpperCase()
    : "U";

  const handleLogout = () => {
    sessionStorage.clear();
    navigate("/", { replace: true });
  };

  const handleChangePassword = async () => {
  setPwdError("");
  setPwdSuccess("");

  // 🔐 validations
  if (!currentPwd || !newPwd || !confirmPwd) {
    setPwdError("All fields are required");
    return;
  }

  if (newPwd !== confirmPwd) {
    setPwdError("New password and confirm password do not match");
    return;
  }

  setLoadingPwd(true);

  try {
    const response = await getAxiosPostCall(
      "User/changePassword",
      {
        password: currentPwd,
        newPassword: newPwd,
      }
    );

    if (response?.status === "Success") {
      setPwdSuccess(response.message || "Password changed successfully");
      setCurrentPwd("");
      setNewPwd("");
      setConfirmPwd("");

      // ✅ auto close after 5 seconds
      setTimeout(() => {
        const modal = document.getElementById("changePasswordModal");
        const backdrop = document.querySelector(".modal-backdrop");
        modal?.classList.remove("show");
        modal.style.display = "none";
        backdrop?.remove();
      }, 5000);
    } else {
      setPwdError(response?.data?.message || "Failed to change password");
    }
  } catch (err) {
    setPwdError("Something went wrong. Please try again.");
  } finally {
    setLoadingPwd(false);
  }
};


  return (
    <>
      <div className="header d-flex align-items-center justify-content-between px-3">

        <button className="hamburger-btn" onClick={toggleSidebar}>
          <i className="fas fa-bars"></i>
        </button>

        {/* ✅ HOVER DROPDOWN WRAPPER */}
        <div className="dropdown header-dropdown">

          {/* ❌ removed data-bs-toggle */}
          <button
            className="btn header-user-pill d-flex align-items-center gap-2"
            type="button"
          >
            <div className="avatar-circle">{initials}</div>

            <div className="text-start lh-sm">
              <div className="fw-semibold">Role : {role}</div>
              <small className="text-muted">Company : {company}</small>
            </div>

            <i className="fas fa-chevron-down dropdown-arrow"></i>
          </button>

          {/* MENU */}
          <ul className="dropdown-menu dropdown-menu-end shadow">
            <li className="px-3 py-2">
              <small className="text-muted">Signed in as</small>
              <div className="fw-semibold">{fullname}</div>
            </li>

            <li><hr className="dropdown-divider" /></li>

            <li>
              <button
                className="dropdown-item"
                data-bs-toggle="modal"
                data-bs-target="#changePasswordModal"
              >
                <i className="fas fa-key me-2"></i>
                Change Password
              </button>
            </li>

            {role === "Admin" && (
              <li>
                <button
                  className="dropdown-item"
                  onClick={() => navigate("/user-management")}
                >
                  <i className="fas fa-users me-2"></i>
                  User Management
                </button>
              </li>
            )}

            <li><hr className="dropdown-divider" /></li>

            <li>
              <button className="dropdown-item text-danger" onClick={handleLogout}>
                <i className="fas fa-sign-out-alt me-2"></i>
                Logout
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* CHANGE PASSWORD MODAL */}
      <div className="modal fade" id="changePasswordModal">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">

            <div className="modal-header">
              <h5 className="modal-title">Change Password</h5>
              <button className="btn-close" data-bs-dismiss="modal"></button>
            </div>

            <div className="modal-body">

              {/* ERROR */}
              {pwdError && (
                <div className="alert alert-danger py-2">{pwdError}</div>
              )}

              {/* SUCCESS */}
              {pwdSuccess && (
                <div className="alert alert-success py-2">{pwdSuccess}</div>
              )}

              <input
                type="password"
                className="form-control mb-3"
                placeholder="Current Password"
                value={currentPwd}
                onChange={(e) => setCurrentPwd(e.target.value)}
              />

              <input
                type="password"
                className="form-control mb-3"
                placeholder="New Password"
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
              />

              <input
                type="password"
                className="form-control"
                placeholder="Confirm Password"
                value={confirmPwd}
                onChange={(e) => setConfirmPwd(e.target.value)}
              />

            </div>

            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                data-bs-dismiss="modal"
                disabled={loadingPwd}
              >
                Cancel
              </button>

              <button
                className="btn btn-primary"
                onClick={handleChangePassword}
                disabled={loadingPwd}
              >
                {loadingPwd ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Updating...
                  </>
                ) : (
                  "Update Password"
                )}
              </button>
            </div>

          </div>
        </div>
      </div>

    </>
  );
}
