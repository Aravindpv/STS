import React, { useEffect, useState,useRef  } from "react";
import "./_campaign.css";
import Select from "react-select";
import moment from "moment";
import dayjs from "dayjs";
import { useAxiosGetCall } from "../../APICallRequest";
import { TextField, Button, CircularProgress } from "@mui/material";
import { LocalizationProvider, DateTimePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";



export default function CreateCampaignSection() {
  const { getAxiosPostCall } = useAxiosGetCall();
  const fileInputRef = useRef(null);
  const companyId = sessionStorage.getItem("companyId");

  /* ------------------ DROPDOWN DATA ------------------ */
  const [campaignTypes, setCampaignTypes] = useState([]);
  const [audioOptions, setAudioOptions] = useState([]);

  /* ------------------ CREATE CAMPAIGN ------------------ */
  const [campaignName, setCampaignName] = useState("");
  const [startTime, setStartTime] = useState(dayjs());
  const [selectedCampaignType, setSelectedCampaignType] = useState(null);
  const [recordingDuration, setRecordingDuration] = useState("");
  const [selectedAudio, setSelectedAudio] = useState(null);
  const [campaignId, setCampaignId] = useState(null);

  /* ------------------ UPLOAD ------------------ */
  const [excelFile, setExcelFile] = useState(null);

  /* ------------------ LOADERS ------------------ */
  const [campaignLoading, setCampaignLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);

  /* ------------------ MESSAGES ------------------ */
  const [campaignError, setCampaignError] = useState(null);
  const [campaignMessage, setCampaignMessage] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const [uploadMessage, setUploadMessage] = useState(null);

  /* ================= ASSIGN KEYWORDS ================= */
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const [categoryKeywords, setCategoryKeywords] = useState([]);
  const [selectedKeywordIds, setSelectedKeywordIds] = useState([]);

  const [newKeyword, setNewKeyword] = useState("");

  const [loadingCategories, setLoadingCategories] = useState(false);
  const [loadingKeywords, setLoadingKeywords] = useState(false);
  const [addingKeyword, setAddingKeyword] = useState(false);
  const [savingKeywords, setSavingKeywords] = useState(false);

  const [assignMsg, setAssignMsg] = useState("");
  const [assignError, setAssignError] = useState("");

  const [selectAllKeywords, setSelectAllKeywords] = useState(false);


  // -------------------- USERS STATE --------------------
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [userSearch, setUserSearch] = useState("");
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [selectAllUsers, setSelectAllUsers] = useState(false);
  const [assigningUsers, setAssigningUsers] = useState(false);
  const [assignUserMsg, setAssignUserMsg] = useState("");
  const [assignUserError, setAssignUserError] = useState("");

  // -------------------- SORT --------------------
  const [userSortConfig, setUserSortConfig] = useState({ key: "", direction: "" });

  // -------------------- PAGINATION --------------------
  const [currentUserPage, setCurrentUserPage] = useState(1);
  const userPageSize = 10;


  useEffect(() => {
    loadCampaignTypes();
    loadApprovedAudios();
    loadCategories();
    fetchUsers();
  }, []);

  const loadCampaignTypes = async () => {
    const res = await getAxiosPostCall("/Campaign/getAllCampaignTypes", {});
    setCampaignTypes(res.map(x => ({ value: x.id, label: x.name })));
  };

  const loadCategories = async () => {
  try {
    setLoadingCategories(true);
    const res = await getAxiosPostCall(
      "Campaign/getCampaignCategory",
      {}
    );
    setCategories(res.map(x => ({ value: x.id, label: x.name })));
  } finally {
    setLoadingCategories(false);
  }
};


  const loadApprovedAudios = async () => {
    const res = await getAxiosPostCall(
      "/Campaign/getUserApprovedCampaignAudios",
      { isDeleted: "N", approvalStatus: "Approved" }
    );
    setAudioOptions(res.map(x => ({ value: x.id, label: x.name })));
  };

  /* ================= CREATE CAMPAIGN ================= */
  const createCampaign = async () => {
    if (!campaignName || !selectedCampaignType || !recordingDuration || !selectedAudio) {
      setCampaignError("All fields are required");
      return;
    }

    try {
      setCampaignLoading(true);
      setCampaignError(null);
      setCampaignMessage(null);

      const payload = {
        campaignName,
        startTime: moment(startTime.toDate()).format("YYYY-MM-DD HH:mm:ss"),
        campaignTypeId: selectedCampaignType.value,
        recordingDuration: Number(recordingDuration),
        campaignAudioId: selectedAudio.value
      };

      const res = await getAxiosPostCall("Campaign/createCampaign", payload);

      if (res?.status === "Success") {
        setCampaignId(res.campaignId || res.id);
        setCampaignMessage("Campaign created successfully");
      } else {
        setCampaignError("Failed to create campaign");
      }
    } catch {
      setCampaignError("Failed to create campaign");
    } finally {
      setCampaignLoading(false);
    }
  };

  /* ================= UPLOAD EXCEL ================= */
  const handleExcelChange = (e) => {
    const file = e.target.files[0];
    setUploadError(null);
    setUploadMessage(null);

    if (!file || !file.name.match(/\.(xls|xlsx)$/)) {
      setUploadError("Only Excel files allowed");
      return;
    }
    setExcelFile(file);
  };

  const uploadMobileNumbers = async () => {
    setUploadError(null);
    setUploadMessage(null);

    if (!campaignId) {
      setUploadError("Please create campaign first");
      return;
    }

    if (!excelFile) {
      setUploadError("Please upload Excel file");
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(excelFile);

    reader.onload = async () => {
      try {
        setUploadLoading(true);

        const base64Str = reader.result.split(",")[1];
        const res = await getAxiosPostCall(
          "/Campaign/uploadMobileNosFromExcel",
          { campaignId, base64Str }
        );

        setUploadMessage(res?.message || "Upload successful");
        
        
         setTimeout(() => {
          setExcelFile(null);
          fileInputRef.current.value = ""; 
          setCampaignName("");
          setStartTime(dayjs());
          setSelectedCampaignType(null);
          setRecordingDuration("");
          setSelectedAudio(null)
          setCampaignId(null);
          setCampaignMessage(null);
          //setUploadMessage(null)
        }, 2000);

       

      } catch {
        setUploadError("Upload failed");
      } finally {
        setUploadLoading(false);
      }
    };
  };

  const loadKeywordsByCategory = async (category) => {
  setSelectedCategory(category);
  setSelectedKeywordIds([]);
  setSelectAllKeywords(false);
  setAssignMsg("");
  setAssignError("");

  try {
    setLoadingKeywords(true);
    const res = await getAxiosPostCall(
      "Campaign/getKeywordsByCampaignCategoryId",
      { campaignCategoryId: category.value }
    );
    setCategoryKeywords(Array.isArray(res) ? res : []);
  } finally {
    setLoadingKeywords(false);
  }
};

const handleSelectAllKeywords = (checked) => {
  setSelectAllKeywords(checked);

  if (checked) {
    // select all keyword IDs
    const allIds = categoryKeywords.map(k => k.id);
    setSelectedKeywordIds(allIds);
    console.log("allIds",allIds)
  } else {
    // deselect all
    setSelectedKeywordIds([]);
  }
};


const addKeyword = async () => {
  if (!newKeyword.trim()) return;

  try {
    setAddingKeyword(true);

    const res = await getAxiosPostCall(
      "Campaign/createKeyword",
      { keyword: newKeyword }
    );

    if (res?.id) {
      setCategoryKeywords(prev => [res, ...prev]); // prepend
      setNewKeyword("");
    }
  } finally {
    setAddingKeyword(false);
  }
};

const toggleKeyword = (id) => {
  setSelectedKeywordIds(prev => {
    const updated = prev.includes(id)
      ? prev.filter(x => x !== id)
      : [...prev, id];

    // auto update Select All checkbox
    setSelectAllKeywords(
      updated.length === categoryKeywords.length && categoryKeywords.length > 0
    );

    return updated;
  });
};


const saveAssignedKeywords = async () => {
  if (!campaignId || selectedKeywordIds.length === 0) {
    setAssignError("Please select at least one keyword");
    return;
  }

  try {
    setSavingKeywords(true);
    setAssignError("");
    setAssignMsg("");

    const res = await getAxiosPostCall(
      "Campaign/saveAssignKeywordsToACampaign",
      {
        campaignId,
        keywordIds: selectedKeywordIds,
      }
    );

    if (res?.status === "Success") {
      setAssignMsg("Keywords assigned successfully");
      setSelectedKeywordIds([]);
      setTimeout(() => {
         setAssignMsg("")
      }, 1000);
    } else {
      setAssignError("Failed to assign keywords");
    }
  } catch {
    setAssignError("Failed to assign keywords");
  } finally {
    setSavingKeywords(false);
  }
};

const fetchUsers = async () => {
  setLoadingUsers(true);
  try {
    const res = await getAxiosPostCall(
      "Campaign/manageUsersInACompany",
      { companyId: Number(companyId) }
    );
    // Only Active users
    setUsers(Array.isArray(res) ? res.filter(u => u.status == "Active") : []);
  } catch (err) {
    console.error(err);
    setUsers([]);
  } finally {
    setLoadingUsers(false);
  }
};


const handleUserSort = (key) => {
  let direction = "asc";
  if (userSortConfig.key === key && userSortConfig.direction === "asc") direction = "desc";
  setUserSortConfig({ key, direction });
};

const renderUserSortIcon = (key) => {
  if (userSortConfig.key !== key) return <span className="ms-1 text-muted">⇅</span>;
  return userSortConfig.direction === "asc" ? <span className="ms-1">▲</span> : <span className="ms-1">▼</span>;
};

// -------------------- FILTER & PAGINATION --------------------
const filteredUsers = users.filter(u =>
  `${u.username} ${u.mobileNo}`.toLowerCase().includes(userSearch.toLowerCase())
);

const sortedUsers = [...filteredUsers].sort((a, b) => {
  if (!userSortConfig.key) return 0;
  const aVal = a[userSortConfig.key] || "";
  const bVal = b[userSortConfig.key] || "";
  if (aVal < bVal) return userSortConfig.direction === "asc" ? -1 : 1;
  if (aVal > bVal) return userSortConfig.direction === "asc" ? 1 : -1;
  return 0;
});

const totalUserPages = Math.ceil(sortedUsers.length / userPageSize);

const paginatedUsers = sortedUsers.slice(
  (currentUserPage - 1) * userPageSize,
  currentUserPage * userPageSize
);

// -------------------- SELECT / TOGGLE --------------------
const toggleUser = (userId) => {
  setSelectedUserIds(prev => {
    const updated = prev.includes(userId)
      ? prev.filter(id => id !== userId)
      : [...prev, userId];

    setSelectAllUsers(updated.length === users.length && users.length > 0);
    return updated;
  });
};

const handleSelectAllUsers = (checked) => {
  setSelectAllUsers(checked);
  setSelectedUserIds(checked ? users.map(u => u.userId) : []);
};

// -------------------- ASSIGN USERS --------------------
const assignUsersToCampaign = async () => {
  if (!selectedUserIds.length) return;

  try {
    setAssigningUsers(true);
    const res = await getAxiosPostCall("Campaign/assignCampaignUsers", {
      userIds: selectedUserIds,
      campaignId,
    });

    if (res?.status === "Success") {
      setAssignUserMsg(res.message || "Users assigned successfully");
      setSelectedUserIds([]);
      setSelectAllUsers(false);

      setTimeout(() => {
        setAssignUserMsg("");
      }, 5000);
    } else {
      setAssignUserError("Failed to assign users");
      setTimeout(() => setAssignUserError(""), 5000);
    }
  } catch (err) {
    console.error(err);
    setAssignUserError("Failed to assign users");
    setTimeout(() => setAssignUserError(""), 5000);
  } finally {
    setAssigningUsers(false);
  }
};

  return (
    <section className="container campaign-container">
      <div className="row g-4">

        {/* ================= LEFT : CREATE CAMPAIGN ================= */}
        <div className="col-md-6">
          <div className="card campaign-card">
            <div className="card-header">
              <i className="fa-solid fa-people-roof"></i> Create Campaign
            </div>
            <div className="card-body">

              <TextField
                label="Campaign Name"
                fullWidth
                size="small"
                className="mb-3"
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
              />

              <div className="row mb-3">
                <div className="col-md-6">
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DateTimePicker
                      label="Start Time"
                      value={startTime}
                      onChange={setStartTime}
                      renderInput={(params) => (
                        <TextField {...params} size="small" fullWidth />
                      )}
                    />
                  </LocalizationProvider>
                </div>

                <div className="col-md-6">
                  <Select
                    placeholder="Campaign Type"
                    options={campaignTypes}
                    value={selectedCampaignType}
                    onChange={setSelectedCampaignType}
                  />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <TextField
                    label="Recording Duration (Sec)"
                    type="number"
                    size="small"
                    fullWidth
                    value={recordingDuration}
                    onChange={(e) =>
                      setRecordingDuration(e.target.value.replace(/\D/g, ""))
                    }
                  />
                </div>

                <div className="col-md-6">
                  <Select
                    placeholder="Campaign Audio"
                    options={audioOptions}
                    value={selectedAudio}
                    onChange={setSelectedAudio}
                  />
                </div>
              </div>

              <Button
                className="w-100 btn_custom"
                variant="contained"
                onClick={createCampaign}
                disabled={campaignLoading}
              >
                {campaignLoading ? <CircularProgress size={20} /> : "Create Campaign"}
              </Button>

              {campaignError && <div className="alert alert-danger mt-3">{campaignError}</div>}
              {campaignMessage && <div className="alert alert-success mt-3">{campaignMessage}</div>}

            </div>
          </div>
        </div>

        {/* ================= RIGHT : UPLOAD ================= */}
        <div className="col-md-6">
          <div className="card campaign-card">
            <div className="card-header">
              <i className="fa-solid fa-file-excel"></i> Upload Mobile Numbers
            </div>
            <div className="card-body">

              <div className="color_info mb-4 mt-4 f-14">
                <strong>Note: Please create a campaign before uploading mobile numbers.</strong>
              </div>

              <input
                type="file"
                ref={fileInputRef}
                className="form-control mb-4"
                accept=".xls,.xlsx"
                onChange={handleExcelChange}
              />

              <Button
                className="w-100 mt-3"
                variant="contained"
                color="success"
                onClick={uploadMobileNumbers}
                disabled={!campaignId || uploadLoading}
              >
                {uploadLoading ? <CircularProgress size={20} /> : "Upload Excel"}
              </Button>

              {uploadError && <div className="alert alert-danger mt-3">{uploadError}</div>}
              {uploadMessage && <div className="alert alert-success mt-3">{uploadMessage}</div>}

            </div>
          </div>
        </div>

      </div>
      <div className="row">
          <div className="col-md-12 mt-3">
          <div className="card campaign-card">
            <div className="card-header">
              <i className="fa-solid fa-tags"></i> Assign Keywords
            </div>
            <div className="card-body">
                    <div className="color_info mb-3 f-14">
                      <strong>Note: Please create a campaign before Assign Keywords.</strong>
                    </div>
                {/* ================= TOP ROW ================= */}
                <div className="row">

                  {/* -------- LEFT : CATEGORY + CREATE KEYWORD -------- */}
                  <div className="col-md-3">

                    {/* CATEGORY SELECT */}
                    <div className="mb-3">
                      <label className="f-12 mb-1">Campaign Category</label>
                      <Select
                        placeholder="Select Campaign Category"
                        options={categories}
                        value={selectedCategory}
                        onChange={loadKeywordsByCategory}
                        isDisabled={!campaignId || loadingCategories}
                      />
                    </div>
                   
                  </div>

                  {/* -------- RIGHT : ASSIGN BUTTON -------- */}
                  <div className="col-md-6">
                   {/* CREATE KEYWORD */}
                    <div className="d-flex gap-2 align-items-center mt-4">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Enter keyword"
                        value={newKeyword}
                        onChange={(e) => setNewKeyword(e.target.value)}
                        disabled={!selectedCategory}
                      />

                      <button
                        className="btn btn-sm btn-outline-success fw-bold d-flex align-items-center gap-1"
                        style={{ fontSize: "12px" }}
                        onClick={addKeyword}
                        disabled={!newKeyword.trim() || addingKeyword}
                      >
                        <i className="fa-solid fa-plus" />
                        ADD
                      </button>

                      <button
                        className="btn btn-sm btn-outline-danger fw-bold d-flex align-items-center gap-1"
                        style={{ fontSize: "12px" }}
                        onClick={() => setNewKeyword("")}
                        disabled={addingKeyword}
                      >
                        <i className="fa-solid fa-xmark" />
                        CLEAR
                      </button>

                      {addingKeyword && <CircularProgress size={30} />}
                    </div>
                  </div>

                </div>

                {/* ================= KEYWORDS BADGES ================= */}
                {!loadingKeywords && 
                  <h6 className="f-12">Keywords : </h6>
                }
                 {categoryKeywords.length > 0 && !loadingKeywords && (
                    <div className="form-check mt-3">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="selectAllKeywords"
                        checked={selectAllKeywords}
                        onChange={(e) => handleSelectAllKeywords(e.target.checked)}
                      />
                      <label className="form-check-label fw-bold f-13" htmlFor="selectAllKeywords">
                        Select All Keywords
                      </label>
                    </div>
                  )}
                <div className="d-flex flex-wrap gap-2 mt-2">
                  {loadingKeywords && <CircularProgress size={22} />}

                  {!loadingKeywords &&
                    categoryKeywords.map((k) => {
                      const active = selectedKeywordIds.includes(k.id);
                      return (
                        <span
                          key={k.id}
                          onClick={() => toggleKeyword(k.id)}
                          className={`badge px-3 py-2 d-flex align-items-center gap-1 pointer_def_cls
                            ${active ? "bg-success color_white" : "default-bg"}`}
                        >
                          {k.name}
                          {active && <i className="fa-solid fa-check" />}
                        </span>
                      );
                    })}
                </div>

                <div className="row">
                    <div className="col-sm-12"> 
                      <Button
                          className={`mt-3 float-right-cls ${campaignId == null ? "" : "btn_custom color_white" }`}
                          variant="contained"
                          onClick={saveAssignedKeywords}
                          disabled={!campaignId}
                        >
                          {savingKeywords ? (
                            <CircularProgress size={50} color="inherit" />
                          ) : (
                            <>
                              Assign Keywords
                            </>
                          )}
                        </Button>
                    </div>
                </div>
                

                {/* ================= MESSAGES ================= */}
                {assignError && (
                  <div className="mt-3 color_red">{assignError}</div>
                )}
                {assignMsg && (
                  <div className="mt-3 color_green">{assignMsg}</div>
                )}

              </div>

          </div>
        </div>
      </div>


    {/* ================= BLOCK: ASSIGN CAMPAIGN TO USER ================= */}
<div className="row mt-4">
  <div className="col-md-12">
    <div className="card campaign-card">
      <div className="card-header">
        <i className="fa-solid fa-user-plus"></i> Assign Campaign to Users
      </div>
      <div className="card-body">

        {/* NOTE */}
        <div className="color_info mb-3 f-14">
          <strong>Note: Please create a campaign first. then users will be enabled.</strong>
        </div>

        {/* SEARCH + EXPORT */}
        <div className="d-flex justify-content-end align-items-center gap-2 mb-3">
          <input
            type="text"
            className="form-control form-control-sm"
            style={{ width: 260 }}
            placeholder="Search users..."
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            disabled={!campaignId || loadingUsers}
          />
        </div>

        {/* USERS TABLE */}
        <div className="table-responsive">
          <table className="table table-bordered table-hover table-sm align-middle table_custom">
            <thead className="table-light">
              <tr>
                <th>
                  <input
                    type="checkbox"
                    checked={selectAllUsers}
                    onChange={handleSelectAllUsers}
                    disabled={!campaignId || loadingUsers || users.length === 0}
                  />
                </th>
                <th onClick={() => handleUserSort("username")} style={{ cursor: "pointer" }}>
                  Username {renderUserSortIcon("username")}
                </th>
                <th onClick={() => handleUserSort("mobileNo")} style={{ cursor: "pointer" }}>
                  Mobile No {renderUserSortIcon("mobileNo")}
                </th>
              </tr>
            </thead>
            <tbody>
              {loadingUsers ? (
                <tr>
                  <td colSpan={3} className="text-center py-4">
                    <div className="spinner-border spinner-border-sm"></div> Loading...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={3} className="text-center text-muted py-4">
                    No users found
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((u) => (
                  <tr key={u.userId}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedUserIds.includes(u.userId)}
                        onChange={() => toggleUser(u.userId)}
                        disabled={!campaignId}
                      />
                    </td>
                    <td>{u.username}</td>
                    <td>{u.mobileNo}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        {totalUserPages > 1 && (
          <nav className="d-flex justify-content-end mt-3">
            <ul className="pagination pagination-sm">
              {[...Array(totalUserPages)].map((_, i) => (
                <li
                  key={i}
                  className={`page-item ${currentUserPage === i + 1 ? "active" : ""}`}
                >
                  <button
                    className="page-link"
                    onClick={() => setCurrentUserPage(i + 1)}
                  >
                    {i + 1}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {/* ASSIGN BUTTON */}
        <div className="mt-3 text-end">
          <Button
            variant="contained"
            color="primary"
            disabled={
              !campaignId || selectedUserIds.length === 0 || assigningUsers
            }
            onClick={assignUsersToCampaign}
          >
            {assigningUsers ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              "Assign Selected Users"
            )}
          </Button>
        </div>

        {/* STATUS MESSAGE */}
        {assignUserMsg && (
          <div className="alert alert-success mt-3 py-2">{assignUserMsg}</div>
        )}
        {assignUserError && (
          <div className="alert alert-danger mt-3 py-2">{assignUserError}</div>
        )}
      </div>
    </div>
  </div>
</div>


    </section>
  );
}
