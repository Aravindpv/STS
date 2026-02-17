import React, { useEffect, useState } from "react";
import { useAxiosGetCall } from "../../APICallRequest";
import { CircularProgress } from "@mui/material";
import "bootstrap/dist/css/bootstrap.min.css";
import "../AllCampaigns/_allCampaign.css";

export default function ExcludeKeywordsSection() {
  const { getAxiosPostCall } = useAxiosGetCall();

  const [keywords, setKeywords] = useState([]);
  const [loading, setLoading] = useState(false); // for fetch/add
  const [status, setStatus] = useState("");
  const [newKeyword, setNewKeyword] = useState("");
  const [rowLoading, setRowLoading] = useState({}); // per-keyword delete loading

  useEffect(() => {
    fetchKeywords();
  }, []);

  const fetchKeywords = async () => {
    setLoading(true);
    setStatus("Loading keywords...");
    try {
      const response = await getAxiosPostCall("/Campaign/getExcludeKeywords", {});
      if (response && Array.isArray(response)) {
        setKeywords(response);
        setStatus("");
      } else {
        setStatus("No keywords found.");
      }
    } catch (error) {
      console.error(error);
      setStatus("Failed to load keywords.");
    }
    setLoading(false);
  };

  const addKeyword = async () => {
    const keywordTrimmed = newKeyword.trim();
    if (!keywordTrimmed) return;

    setLoading(true);
    setStatus(`Adding "${keywordTrimmed}"...`);
    try {
      const response = await getAxiosPostCall("/Campaign/saveExclueKeywords", {
        keyword: keywordTrimmed,
      });

      if (response?.status === "Fail") {
        setStatus(response.message || `Failed to add "${keywordTrimmed}".`);
      } else {
        setKeywords((prev) => [
          ...prev,
          { name: keywordTrimmed, id: Date.now() }, // temp ID
        ]);
        setStatus(`Keyword "${keywordTrimmed}" added successfully.`);
        setNewKeyword("");
      }
    } catch (error) {
      console.error(error);
      setStatus(`Error adding keyword "${keywordTrimmed}".`);
    }
    setLoading(false);
  };

  const clearInput = () => setNewKeyword("");

  const removeKeyword = async (id, name) => {
    setRowLoading((prev) => ({ ...prev, [id]: true }));
    try {
      const response = await getAxiosPostCall("/Campaign/deleteExcludeKeyword", {
        excludeKeywordsId: id,
      });
      if (response && response.status === "Success") {
        setKeywords((prev) => prev.filter((k) => k.id !== id));
        setStatus(`Keyword "${name}" removed successfully.`);
        setTimeout(() => {
             setStatus("");
          }, 2000);
      } else {
        setStatus(`Failed to remove "${name}".`);
      }
    } catch (error) {
      console.error(error);
      setStatus(`Error removing "${name}".`);
    }
    setRowLoading((prev) => ({ ...prev, [id]: false }));
  };

  return (
    <div className="exclude-keywords-section container my-4">
      <div className="row">
        <div className="col-sm-6">
            <h6 className="mb-3">ADD New Exclude Keywords</h6>

              {/* Input with Add & Clear */}
              <div className="d-flex mb-3 gap-2">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter keyword"
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                />

                <button
                  className="btn btn-sm btn-outline-success fw-bold d-flex align-items-center gap-1"
                  style={{ fontSize: "12px" }}
                  onClick={addKeyword}
                  disabled={loading}
                >
                  <i className="fa-solid fa-plus" />
                  ADD
                </button>

                <button
                  className="btn btn-sm btn-outline-danger fw-bold d-flex align-items-center gap-1"
                  style={{ fontSize: "12px" }}
                  onClick={clearInput}
                >
                  <i className="fa-solid fa-xmark" />
                  CLEAR
                </button>
              </div>
        </div>
      </div>
      

      {/* Status message */}
      {status && (
        <div className="mb-3">
          {loading && <CircularProgress size={16} style={{ marginRight: 5 }} />}
          <span>{status}</span>
        </div>
      )}

      {/* Single card with all keywords */}
      <div className="card shadow-sm">
        <div className="card-header bg-white table-title">Your Exclude Keywords</div>
        <div className="card-body">
          {keywords.length > 0 ? (
            <div className="d-flex flex-wrap gap-3">
              {keywords.map((k) => (
                <span
                  key={k.id}
                  className="badge text-dark d-flex align-items-center"
                  style={{ padding: "0.5rem 0.75rem", fontSize: "0.9rem",background:"#fff !important",border:"1px solid #ddd" }}
                >
                  {k.name}
                  
                  <i className="fa-solid fa-circle-xmark ms-2 pointer" style={{ fontSize: "14px",color:"red" }} disabled={rowLoading[k.id]} onClick={() => removeKeyword(k.id, k.name)}>
                    {rowLoading[k.id] && (
                      <CircularProgress size={12} color="inherit" />
                    )}
                  </i>

                </span>
              ))}
            </div>
          ) : (
            <div className="text-muted">No keywords added yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}
