import React, { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { useAxiosGetCall } from "../APICallRequest";
import FileDownloadIcon from "@mui/icons-material/FileDownload";

export default function UserManagement() {
  const { getAxiosPostCall } = useAxiosGetCall();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  

  // row-wise loading
  const [rowLoading, setRowLoading] = useState(null);
  const [rowMessage, setRowMessage] = useState({});

   // 🔹 sorting
  const [sortConfig, setSortConfig] = useState({
    key: "",
    direction: "",
  });

  // pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Assign Campaigns modal
const [showCampaignModal, setShowCampaignModal] = useState(false);
const [selectedUser, setSelectedUser] = useState(null);

const [assignedCampaigns, setAssignedCampaigns] = useState([]);
const [unassignedCampaigns, setUnassignedCampaigns] = useState([]);

const [selectedAssigned, setSelectedAssigned] = useState([]);
const [selectedUnassigned, setSelectedUnassigned] = useState([]);

const [assignedSearch, setAssignedSearch] = useState("");
const [unassignedSearch, setUnassignedSearch] = useState("");

const [campaignMsg, setCampaignMsg] = useState("");

// Loading for each block separately
const [assignedLoading, setAssignedLoading] = useState(false);
const [unassignedLoading, setUnassignedLoading] = useState(false);

 // Create User Modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [fullname, setFullname] = useState("");
  const [username, setUsername] = useState("");
  const [mobileNo, setMobileNo] = useState("");
  const [password, setPassword] = useState("");
  const [loadingUser, setLoadingUser] = useState(false);
  const [userError, setUserError] = useState("");
  const [userSuccess, setUserSuccess] = useState("");



  const companyId = sessionStorage.getItem("companyId");

  /* ================= FETCH USERS ================= */
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await getAxiosPostCall(
        "Campaign/manageUsersInACompany",
        { companyId: Number(companyId) }
      );

      // ✅ FIX: users come inside res.data
      setUsers(Array.isArray(res) ? res : []);
    } catch (err) {
      console.error("Failed to load users", err);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

    /* ================= SORT ================= */
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const sortedUsers = useMemo(() => {
    let sortable = [...users];

    if (sortConfig.key) {
      sortable.sort((a, b) => {
        const aVal = a[sortConfig.key] ?? "";
        const bVal = b[sortConfig.key] ?? "";

        if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }
    return sortable;
  }, [users, sortConfig]);

  /* ================= SEARCH ================= */
  const filteredUsers = useMemo(() => {
    if (!Array.isArray(users)) return [];
    return users.filter((u) =>
      `${u.fullname} ${u.username} ${u.mobileNo}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [users, search]);

  const totalPages = Math.ceil(filteredUsers.length / pageSize);

  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, currentPage]);

  /* ================= EXPORT ================= */
  const exportExcel = () => {
    const data = filteredUsers.map((u) => ({
      Fullname: u.fullname,
      Username: u.username,
      "Mobile No": u.mobileNo,
      Status: u.status,
      "Created By": u.createdName,
      "Created Time": u.createdTime,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Users");
    XLSX.writeFile(wb, "User_Management.xlsx");
  };

  /* ================= ACTIVATE / DEACTIVATE ================= */
  const updateStatus = async (userId, action) => {
  const url =
    action === "activate"
      ? "Campaign/activateUsers"
      : "Campaign/inactivateUsers";

  setRowLoading(userId);

  try {
    const res = await getAxiosPostCall(url, { userIds: [userId] });

    // update status locally
    setUsers((prev) =>
      prev.map((u) =>
        u.userId === userId
          ? { ...u, status: action === "activate" ? "Active" : "Inactive" }
          : u
      )
    );

    // show row-wise message
    setRowMessage((prev) => ({
      ...prev,
      [userId]: res?.message || "Status updated",
    }));

    // auto hide message
    setTimeout(() => {
      setRowMessage((prev) => {
        const copy = { ...prev };
        delete copy[userId];
        return copy;
      });
    }, 2500);
  } catch (err) {
    console.error("Status update failed", err);
  } finally {
    setRowLoading(null);
  }
};

   /* ================= SORT ICON ================= */
  const SortIcon = ({ column }) => {
    if (sortConfig.key !== column) return <span className="ms-1 text-muted">⇅</span>;
    return sortConfig.direction === "asc" ? (
      <span className="ms-1">▲</span>
    ) : (
      <span className="ms-1">▼</span>
    );
  };

  const openAssignCampaigns = async (user) => {
  setSelectedUser(user);
  setShowCampaignModal(true);
  setCampaignMsg("");
  setSelectedAssigned([]);
  setSelectedUnassigned([]);

  try {
    const res = await getAxiosPostCall(
      "Campaign/getListOfCampaignsForAUser",
      { assigneeId: user.userId }
    );

    setAssignedCampaigns(res?.assignedCampaigns || []);
    setUnassignedCampaigns(res?.unassignedCampaigns || []);
  } catch (err) {
    console.error("Failed to load campaigns", err);
  }
};

const assignCampaigns = async () => {
  if (!selectedUnassigned.length) return;

  setAssignedLoading(true);
  try {
    const res = await getAxiosPostCall("Campaign/assignCampaignsToUser", {
      assigneeId: selectedUser.userId,
      campaignIdsList: selectedUnassigned,
    });

    setCampaignMsg(res.message);

    // Move items locally
    const newlyAssigned = unassignedCampaigns.filter(c =>
      selectedUnassigned.includes(c.id)
    );

    setAssignedCampaigns(prev => [...prev, ...newlyAssigned]);
    setUnassignedCampaigns(prev =>
      prev.filter(c => !selectedUnassigned.includes(c.id))
    );
    setSelectedUnassigned([]);

    // Clear message after 5 seconds
    setTimeout(() => setCampaignMsg(""), 5000);
  } finally {
    setAssignedLoading(false);
  }
};

const unassignCampaigns = async () => {
  if (!selectedAssigned.length) return;

  setUnassignedLoading(true);
  try {
    const res = await getAxiosPostCall("Campaign/unassignCampaignsToUser", {
      assigneeId: selectedUser.userId,
      campaignIdsList: selectedAssigned,
    });

    setCampaignMsg(res.message);

    const newlyUnassigned = assignedCampaigns.filter(c =>
      selectedAssigned.includes(c.id)
    );

    setUnassignedCampaigns(prev => [...prev, ...newlyUnassigned]);
    setAssignedCampaigns(prev =>
      prev.filter(c => !selectedAssigned.includes(c.id))
    );
    setSelectedAssigned([]);

    // Clear message after 5 seconds
    setTimeout(() => setCampaignMsg(""), 5000);
  } finally {
    setUnassignedLoading(false);
  }
};


 /* ================= CREATE USER ================= */
  const handleCreateUser = async () => {
  setUserError("");
  setUserSuccess("");

  // ✅ Trim inputs
  const trimmedFullname = fullname.trim();
  const trimmedUsername = username.trim();
  const trimmedMobile = mobileNo.trim();
  const trimmedPassword = password.trim();

  // 🔹 Required fields check
  if (!trimmedFullname || !trimmedUsername || !trimmedMobile || !trimmedPassword) {
    setUserError("All fields are required");
    return;
  }

  // 🔹 Mobile number validation: only numbers and 10 digits
  const mobileRegex = /^[0-9]{10}$/;
  if (!mobileRegex.test(trimmedMobile)) {
    setUserError("Mobile number must be 10 digits and contain only numbers");
    return;
  }

  // 🔹 Password validation: minimum 6 characters
  if (trimmedPassword.length < 6) {
    setUserError("Password must be at least 6 characters long");
    return;
  }

  setLoadingUser(true);

  try {
    const res = await getAxiosPostCall("User/createUser", {
      fullname: trimmedFullname,
      username: trimmedUsername,
      mobileNo: trimmedMobile,
      password: trimmedPassword,
    });

    if (res?.status === "Success") {
      setUserSuccess("User created successfully!");
      setFullname("");
      setUsername("");
      setMobileNo("");
      setPassword("");

      // Auto close modal and refresh table
      setTimeout(() => {
        setShowCreateModal(false);
        fetchUsers();
      }, 3000);
    } else {
      setUserError(res?.message || "Failed to create user");
    }
  } catch (err) {
    console.error(err);
    setUserError("Something went wrong");
  } finally {
    setLoadingUser(false);
  }
};


  /* ================= UI ================= */
  return (
    <div className="container-fluid mt-4">
      <div className="card shadow-sm">
        {/* CARD HEADER */}
        <div className="card-header bg-white fw-bold fs-6 table-title">
          <i className="fas fa-users me-2"></i>
          User Management
        </div>

        {/* CARD BODY */}
        <div className="card-body">
          {/* SEARCH + EXPORT */}
          <div className="d-flex justify-content-end align-items-center gap-2 mb-3">
              <button
              className="btn btn-sm btn-success d-flex align-items-center gap-1"
              onClick={() => setShowCreateModal(true)}
            >
              <i className="fas fa-user-plus"></i> Create User
            </button>
            <input
              className="form-control form-control-sm"
              style={{ width: 260 }}
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
              <button
                onClick={exportExcel}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "6px 10px",
                  borderRadius: "6px",
                  border: "1px solid #16a34a",
                  background: "#ecfdf5",
                  color: "#166534",
                  cursor: "pointer",
                  height: "36px",
                }}
              >
                <FileDownloadIcon sx={{ fontSize: 18 }} />
              </button>
          </div>

          {/* TABLE */}
          <div className="table-responsive">
            <table className="table table-bordered table-hover table-sm align-middle table_custom">
               <thead className="table-light">
                <tr>
                  <th onClick={() => handleSort("fullname")} style={{ cursor: "pointer" }}>
                    Fullname <SortIcon column="fullname" />
                  </th>
                  <th onClick={() => handleSort("username")} style={{ cursor: "pointer" }}>
                    Username <SortIcon column="username" />
                  </th>
                  <th onClick={() => handleSort("mobileNo")} style={{ cursor: "pointer" }}>
                    Mobile No <SortIcon column="mobileNo" />
                  </th>
                  <th onClick={() => handleSort("status")} style={{ cursor: "pointer" }}>
                    Status <SortIcon column="status" />
                  </th>
                  <th>Created By</th>
                  <th onClick={() => handleSort("createdTime")} style={{ cursor: "pointer" }}>
                    Created Time <SortIcon column="createdTime" />
                  </th>
                  <th style={{ width: 450 }}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="text-center py-4">
                      <div className="spinner-border spinner-border-sm"></div>
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-4 text-muted">
                      No users found
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u.userId}>
                      <td>{u.fullname}</td>
                      <td>{u.username}</td>
                      <td>{u.mobileNo}</td>
                      <td>
                        <span
                          className={`badge ${
                            u.status === "Active"
                              ? "bg-success"
                              : "bg-danger"
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td>{u.createdName}</td>
                      <td>{u.createdTime}</td>

                      {/* ACTIONS */}
                      {/* INLINE ACTIONS */}
                      <td className="d-flex gap-1">
                       <button
                            className={`btn btn-sm d-flex align-items-center gap-1 ${
                              u.status === "Active" ? "btn-danger" : "btn-success"
                            }`}
                            disabled={rowLoading === u.userId}
                            onClick={() =>
                              updateStatus(
                                u.userId,
                                u.status === "Active" ? "deactivate" : "activate"
                              )
                            }
                          >
                            {rowLoading === u.userId ? (
                              <span className="spinner-border spinner-border-sm"></span>
                            ) : u.status === "Active" ? (
                              <>
                                <i className="fas fa-user-slash"></i>
                                Deactivate
                              </>
                            ) : (
                              <>
                                <i className="fas fa-user-check"></i>
                                Activate
                              </>
                            )}
                          </button>


                        <button className="btn btn-sm btn-warning f-12" title="Change Password">
                          <i className="fas fa-key"></i> Change Password
                        </button>

                        <button
                          className="btn btn-sm btn-primary f-12" title="Assign Campaigns"
                          onClick={() => openAssignCampaigns(u)}
                        >
                          <i className="fas fa-tasks"></i> Assign Campaigns
                        </button>

                         {/* SUCCESS MESSAGE INSIDE TD */}
                          {rowMessage[u.userId] && (
                            <h6 className="text-success small ms-2">
                              {rowMessage[u.userId]}
                            </h6>
                          )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {/* PAGINATION */}
          {totalPages > 1 && (
            <nav className="d-flex justify-content-end mt-3">
              <ul className="pagination pagination-sm">
                {[...Array(totalPages)].map((_, i) => (
                  <li
                    key={i}
                    className={`page-item ${currentPage === i + 1 ? "active" : ""}`}
                  >
                    <button className="page-link" onClick={() => setCurrentPage(i + 1)}>
                      {i + 1}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>

     
     {showCampaignModal && (
  <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,.5)" }}>
    <div className="modal-dialog modal-lg modal-dialog-centered">
      <div className="modal-content">
        <div className="modal-header">
          <h6 className="modal-title">
            Assign Campaigns – {selectedUser?.fullname}
          </h6>
          <button
            className="btn-close"
            onClick={() => setShowCampaignModal(false)}
          />
        </div>

        <div className="modal-body">
          <div className="row">
            {/* ================= ASSIGNED CAMPAIGNS ================= */}
            <div className="col-md-6">
              <h6 className="text-success">Assigned Campaigns</h6>

              {/* Search */}
              <input
                type="text"
                className="form-control form-control-sm mb-2"
                placeholder="Search assigned..."
                value={assignedSearch || ""}
                onChange={(e) => setAssignedSearch(e.target.value)}
              />

              {/* Campaign List */}
              <div
                className="border rounded p-2"
                style={{ maxHeight: 220, overflowY: "auto" }}
              >
                {assignedLoading ? (
                  <div className="text-center py-4">
                    <div className="spinner-border spinner-border-sm"></div> Loading...
                  </div>
                ) : assignedCampaigns.length === 0 ? (
                  <div className="text-muted text-center py-2">
                    Assigned Campaigns Not Available
                  </div>
                ) : (
                  assignedCampaigns
                    .filter((c) =>
                      c.name.toLowerCase().includes((assignedSearch || "").toLowerCase())
                    )
                    .map((c) => (
                      <div key={c.id} className="form-check">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          checked={selectedAssigned.includes(c.id)}
                          onChange={(e) =>
                            setSelectedAssigned((prev) =>
                              e.target.checked
                                ? [...prev, c.id]
                                : prev.filter((id) => id !== c.id)
                            )
                          }
                        />
                        <label className="form-check-label">{c.name}</label>
                      </div>
                    ))
                )}
              </div>

              {/* Unassign Button */}
              {assignedCampaigns.length > 0 && (
                <button
                  className="btn btn-danger btn-sm mt-2"
                  onClick={unassignCampaigns}
                  disabled={assignedLoading || selectedAssigned.length === 0}
                >
                  {assignedLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-1"></span>
                      Processing...
                    </>
                  ) : (
                    "Unassign Selected"
                  )}
                </button>
              )}
            </div>

            {/* ================= UNASSIGNED CAMPAIGNS ================= */}
            <div className="col-md-6">
              <h6 className="text-primary">Unassigned Campaigns</h6>

              {/* Search */}
              <input
                type="text"
                className="form-control form-control-sm mb-2"
                placeholder="Search unassigned..."
                value={unassignedSearch || ""}
                onChange={(e) => setUnassignedSearch(e.target.value)}
              />

              {/* Campaign List */}
              <div
                className="border rounded p-2"
                style={{ maxHeight: 220, overflowY: "auto" }}
              >
                {unassignedLoading ? (
                  <div className="text-center py-4">
                    <div className="spinner-border spinner-border-sm"></div> Loading...
                  </div>
                ) : unassignedCampaigns.length === 0 ? (
                  <div className="text-muted text-center py-2">
                    Unassigned Campaigns Not Available
                  </div>
                ) : (
                  unassignedCampaigns
                    .filter((c) =>
                      c.name.toLowerCase().includes((unassignedSearch || "").toLowerCase())
                    )
                    .map((c) => (
                      <div key={c.id} className="form-check">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          checked={selectedUnassigned.includes(c.id)}
                          onChange={(e) =>
                            setSelectedUnassigned((prev) =>
                              e.target.checked
                                ? [...prev, c.id]
                                : prev.filter((id) => id !== c.id)
                            )
                          }
                        />
                        <label className="form-check-label">{c.name}</label>
                      </div>
                    ))
                )}
              </div>

              {/* Assign Button */}
              {unassignedCampaigns.length > 0 && (
                <button
                  className="btn btn-success btn-sm mt-2"
                  onClick={assignCampaigns}
                  disabled={unassignedLoading || selectedUnassigned.length === 0}
                >
                  {unassignedLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-1"></span>
                      Processing...
                    </>
                  ) : (
                    "Assign Selected"
                  )}
                </button>
              )}
            </div>
          </div>

          {/* ================= STATUS MESSAGE ================= */}
          {campaignMsg && (
            <div className="alert alert-info mt-3 py-2">
              {campaignMsg}
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
)}

{/* ================= CREATE USER MODAL ================= */}
      {showCreateModal && (
        <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Create User</h5>
                <button className="btn-close" onClick={() => setShowCreateModal(false)} />
              </div>
              <div className="modal-body">
                {userError && <div className="alert alert-danger py-2">{userError}</div>}
                {userSuccess && <div className="alert alert-success py-2">{userSuccess}</div>}

                <input
                  type="text"
                  className="form-control mb-2"
                  placeholder="Full Name"
                  value={fullname}
                  onChange={(e) => setFullname(e.target.value)}
                />
                <input
                  type="text"
                  className="form-control mb-2"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
                <input
                  type="text"
                  className="form-control mb-2"
                  placeholder="Mobile No"
                  value={mobileNo}
                  onChange={(e) => setMobileNo(e.target.value)}
                />
                <input
                  type="password"
                  className="form-control"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowCreateModal(false)} disabled={loadingUser}>
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={handleCreateUser} disabled={loadingUser}>
                  {loadingUser ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-1"></span> Creating...
                    </>
                  ) : (
                    "Create User"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}


    </div>
  );
}
