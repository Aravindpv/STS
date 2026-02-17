import React, { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import * as XLSX from "xlsx";
import { useAxiosGetCall } from "../../APICallRequest";
import ReusableTable from "../../ReusableTable";
import ReusableTableAudioClips from "../../ReusableTableAudioClips";
import {CircularProgress,Button} from  "@mui/material";
import "./_allCampaign.css";
import ReusableTableNew from "../../ReusableTableNew";
import { color } from "highcharts";

/* ---------------- AUDIO PLAYER CELL ---------------- */
const AudioPlayerCell = ({ filePath}) => {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);

  const togglePlay = () => {
    if (!audioRef.current) return;
    playing ? audioRef.current.pause() : audioRef.current.play();
    setPlaying(!playing);
  };

  const toggleMute = () => {
    audioRef.current.muted = !muted;
    setMuted(!muted);
  };

  const format = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(
      Math.floor(s % 60)
    ).padStart(2, "0")}`;

     const forceDownload = async (url, filename = "audio-file.mp3") => {
      try {
        const response = await fetch(url);
        const blob = await response.blob();

        const blobUrl = window.URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = blobUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();

        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
      } catch (err) {
        console.error("Download failed", err);
      }
    };
  return (
    <div className="d-flex align-items-center gap-2">
      <i
        className={`fa-solid ${playing ? "fa-pause" : "fa-play"}`}
        onClick={togglePlay}
        style={{ cursor: "pointer" }}
      />

      <input
        type="range"
        min="0"
        max={duration || 0}
        value={current}
        onChange={(e) => {
          audioRef.current.currentTime = e.target.value;
          setCurrent(e.target.value);
        }}
        style={{ width: "200px" }}
      />

      <span style={{ fontSize: "12px", minWidth: "70px" }}>
        {format(current)} / {format(duration)}
      </span>

      <i
        className={`fa-solid ${
          muted ? "fa-volume-xmark" : "fa-volume-high"
        }`}
        onClick={toggleMute}
        style={{ cursor: "pointer" }}
      />

      {/* <i
        className="fa-solid fa-download"
        title="Download"
        style={{ cursor: "pointer" }}
        onClick={() =>
          forceDownload(
            filePath,
            filePath.split("/").pop() || "audio.mp3"
          )
        }
      />*/}

       <a href={filePath} download title="Download" target="_blank">
        <i className="fa-solid fa-download" />
      </a>
      <audio
        ref={audioRef}
        src={filePath}
        muted={muted}
        onTimeUpdate={() =>
          setCurrent(audioRef.current?.currentTime || 0)
        }
        onLoadedMetadata={() => {
          const d = audioRef.current?.duration || 0;
          setDuration(d);
          //onDurationLoad?.(d); // ✅ WORKING NOW
        }}
        onEnded={() => setPlaying(false)}
      />
    </div>
  );
};

export default function AllCampaignsSection() {
  const { getAxiosPostCall } = useAxiosGetCall();

  const navigate = useNavigate();

  const [campaigns, setCampaigns] = useState([]);
  const [loadingCampaigns, setLoadingCampaigns] = useState(false);
  const [campaignName, setCampaignName] = useState("");

  const [showAudioModal, setShowAudioModal] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");

  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [responses, setResponses] = useState([]);
  const [loadingResponses, setLoadingResponses] = useState(false);
  const [errorResponses, setErrorResponses] = useState(null);
  const responsesRef = useRef(null);
  const processingRef = useRef(null);

  const [showKeywordBlock, setShowKeywordBlock] = useState(false);
  const [keywords, setKeywords] = useState([]);
  const [loadingKeywords, setLoadingKeywords] = useState(false);
  const [newKeyword, setNewKeyword] = useState("");

  const [addingKeyword, setAddingKeyword] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [selectedCampaignId, setSelectedCampaignId] = useState(null);

  const [deletingKeywordId, setDeletingKeywordId] = useState(null);

  const [deletingAudioKey, setDeletingAudioKey] = useState(null);
  const [rowMessage, setRowMessage] = useState({});

 const [deletingCampaignId, setDeletingCampaignId] = useState(null);
const [campaignRowStatus, setCampaignRowStatus] = useState({});

const [showProcessingPanel, setShowProcessingPanel] = useState(false);
const [activeCampaign, setActiveCampaign] = useState(null);
const [processingStatus, setProcessingStatus] = useState(null);


const [loadingStatus, setLoadingStatus] = useState(false);
const [audioLoading, setAudioLoading] = useState(false);
const [textLoading, setTextLoading] = useState(false);


const [processSuccess, setProcessSuccess] = useState("");
const [processError, setProcessError] = useState("");

const [selectedCampaignStatus,setSelectedCampaignStatus] = useState("")

// 📌 Excel upload states
const [campaignId, setCampaignId] = useState(null);
const [excelFile, setExcelFile] = useState(null);
const [uploadLoading, setUploadLoading] = useState(false);
const [uploadError, setUploadError] = useState(null);
const [uploadMessage, setUploadMessage] = useState(null);


const fileInputRef = useRef(null);

 
const resetAllBlocks = () => {
  // keyword section
  setShowKeywordBlock(false);
  setKeywords([]);
  setSelectedCampaignId(null);

  // responses section
  setSelectedCampaign(null);
  setResponses([]);
  setErrorResponses(null);
  setLoadingResponses(false);

  // processing panel
  setShowProcessingPanel(false);
  setActiveCampaign(null);
  setProcessingStatus(null);
  setProcessError("");
  setProcessSuccess("");
};


  useEffect(() => {
    fetchCampaigns();
  }, []);

  useEffect(() => {
  if (selectedCampaign) {
    responsesRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }
}, [selectedCampaign]);

useEffect(() => {
  if (!showProcessingPanel) return;

  requestAnimationFrame(() => {
    processingRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  });
}, [showProcessingPanel, activeCampaign]);



  const fetchCampaigns = async () => {
    try {
      setLoadingCampaigns(true);
      //const cached = sessionStorage.getItem("myCampaigns");
      //if (cached) return JSON.parse(cached);
      
      const res = await getAxiosPostCall(
        "Campaign/getMyCampaigns",
        {}
      );
      setCampaigns(Array.isArray(res) ? res : []);
      sessionStorage.setItem("myCampaigns", JSON.stringify(res));
    } finally {
      setLoadingCampaigns(false);
    }
  };

  const openAudioModal = (filePath) => {
    if (!filePath) return;
    setAudioUrl(`${filePath}`);
    setShowAudioModal(true);
  };

  const closeAudioModal = () => {
    setShowAudioModal(false);
    setAudioUrl("");
  };

  const fetchResponses = async (campaign) => {
  try {
    resetKeywordSection();
    setSelectedCampaign(campaign);
    setLoadingResponses(true);
    setErrorResponses(null);

    const res = await getAxiosPostCall(
      "Campaign/getAudioResponseDetailsOfACampaign",
      { campaignId: campaign.campaignId }
    );

    const formatted = Array.isArray(res)
      ? res.map((item, index) => ({
          id: index + 1,
          filePath: item.fileUrl,     // ✅ REQUIRED BY AudioPlayerCell
          bucketName: item.bucketName,
          key: item.key,
          fileSize: item.fileSize,
          mobileNo: item.mobileNo,
          time: item.time,
        }))
      : [];

    setResponses(formatted);
  } catch (err) {
    setErrorResponses("Failed to load responses");
    setResponses([]);
  } finally {
    setLoadingResponses(false);
  }
};


  
  const columns = useMemo(() => [
    
  {
  accessorKey: "campaignName",
  header: "Campaign Name",
  Cell: ({ row }) => (
    <div
      className="d-flex align-items-center justify-content-start"
      style={{ gap: "5px" }}
    >
      {/* Campaign Name */}
      <span
        className="fw-bold"
        style={{
          color: "#6f42c1",
          cursor: "pointer",
          whiteSpace: "nowrap",
        }}
        onClick={() => {
          localStorage.setItem(
            "selectedCampaign",
            JSON.stringify({
              value: row.original.campaignId,
              label: row.original.campaignName,
            })
          );
          navigate("/reports");
        }}
      >
        {row.original.campaignName}
      </span>

      {/* Process Button */}
      <button
        className="btn btn-sm"
        title="Proceesing Audio & Text Files"
        style={{
          background: "linear-gradient(135deg,#20c997,#0dcaf0)",
          color: "#fff",
          borderRadius: "20px",
          fontSize: "12px",
          whiteSpace: "nowrap",
        }}
        onClick={() => {
          resetAllBlocks();
          setShowProcessingPanel(false);

          setTimeout(() => {
            setActiveCampaign(row.original);
            setCampaignId(row.original.campaignId);
            setSelectedCampaignStatus(row.original.statusName);
            setShowProcessingPanel(true);
            loadProcessingStatus(row.original.campaignCode);
          }, 800);


          console.log("row.original.campaignStatusId",row.original.statusName)
        }}
      >
        <i className="fa-solid fa-gears me-1" /> 
      </button>
    </div>
  ),
},

  {
    accessorKey: "typeName",
    header: "Campaign Type",
     id: "typeName",
  },

  /* ✅ STATUS (SORTS BY TEXT, SHOWS BADGE) */
  {
    accessorKey: "statusName",
    header: "Campaign Status",
    id: "statusName",
    sortingFn: "alphanumeric",
    Cell: ({ cell }) => {
      const status = cell.getValue();
      let badgeClass = "badge bg-secondary";

      if (status === "Active") badgeClass = "badge bg-success bages-size";
      else if (status === "Created") badgeClass = "badge bg-warning bages-size";
      else if (status === "Inactive") badgeClass = "badge bg-warning bages-size";
      else if (status === "Completed") badgeClass = "badge bg-primary bages-size";
      else if (status === "Failed") badgeClass = "badge bg-danger bages-size";

      return <span className={badgeClass}>{status}</span>;
    },
  },

  /* ❌ AUDIO COLUMN → DISABLE SORTING */
  {
    accessorKey: "filePath",
    header: "Audio Clip",
    id: "filePath",
    enableSorting: false,
    Cell: ({ cell, row }) => {
      const filePath = cell.getValue();
      if (!filePath) return "-";

      return (
        <span
          className="audio-play-link"
          onClick={() => {
            setCampaignName(row.original.campaignName);
            openAudioModal(filePath);
          }}
        >
          <i className="fa-regular fa-circle-play"></i>
          <span> Play Audio</span>
        </span>
      );
    },
  },

  /* ✅ DATE SORT (SORTS BY TIMESTAMP) */
  {
    header: "Start Time",
    id: "startTime",
    accessorFn: (row) =>
      row.startTime ? new Date(row.startTime).getTime() : 0,
    Cell: ({ cell }) =>
      cell.getValue()
        ? moment(cell.getValue()).format("DD MMM YYYY, hh:mm A")
        : "-",
    sortingFn: "basic",
  },

  /* ✅ NUMERIC SORT */
  {
    header: "Recorded Duration",
    accessorFn: (row) => Number(row.recordDuration) || 0,
    id: "recordDuration",
    Cell: ({ cell }) => cell.getValue() || "-",
    sortingFn: "basic",
  },

  {
    accessorKey: "campaignCode",
    header: "Campaign Code",
    id: "campaignCode",
  },

  /* ✅ KEYWORD COUNT (NUMERIC SORT + CLICKABLE) */
  {
    header: "Keywords Count",
    id: "keywordCnt",
    accessorFn: (row) => Number(row.keywordCnt) || 0,
    sortingFn: "basic",
    Cell: ({ cell, row }) =>
      cell.getValue() ? (
        <span
          className="pointer_cls text-primary"
          onClick={() => {
            resetAllBlocks();
            setSelectedCampaignStatus("");
            setCampaignName(row.original.campaignName);
            fetchKeywords(row.original);
          }}
        >
          {cell.getValue()}
        </span>
      ) : "-",
  },

  /* ✅ RESPONSE COUNT */
  {
    header: "Responses Received",
    id: "responseCnt",
    accessorFn: (row) => Number(row.responseCnt) || 0,
    sortingFn: "basic",
    Cell: ({ cell, row }) =>
      cell.getValue() ? (
        <span
          className="pointer_cls text-primary"
          onClick={() => {
            resetAllBlocks();
            setSelectedCampaignStatus("");
            setCampaignName(row.original.campaignName);
            fetchResponses(row.original);
          }}
        >
          {cell.getValue()}
        </span>
      ) : "-",
  },
  {
    //accessorKey: "delete",
    header: "Delete",
    id: "delete",
    Cell: ({ row  }) => {
      const id = row.original.campaignId;
      const status = campaignRowStatus[id];
      return (
         <div className="d-flex flex-column align-items-center gap-1">
        {deletingCampaignId == id ? (
          <CircularProgress size={20} />
        ) : (
          <i
            className="fa-solid fa-trash text-danger pointer_cls"
            title="Delete Campaign"
            onClick={() => deleteCampaign(id)}
          />
        )}

        {status && (
          <span
            style={{
              fontSize: "11px",
              color: status.type === "success" ? "green" : "red",
              textAlign: "center",
            }}
          >
            {status.text}
          </span>
        )}
      </div>
      )
     
    },
  },
], [deletingCampaignId, campaignRowStatus,navigate]);


const deleteCampaign = async (campaignId) => {
  try {
    setDeletingCampaignId(campaignId);

    // clear old message
    setCampaignRowStatus((prev) => ({
      ...prev,
      [campaignId]: null,
    }));

    const res = await getAxiosPostCall(
      "Campaign/deleteCampaign",
      { campaignId }
    );

    if (res?.status === "Success") {
      // ✅ show success message
      setCampaignRowStatus((prev) => ({
        ...prev,
        [campaignId]: {
          type: "success",
          text: "Campaign deleted",
        },
      }));

      // ⏱ remove row after short delay
      setTimeout(() => {
        setCampaigns((prev) =>
          prev.filter((c) => c.campaignId !== campaignId)
        );

        setCampaignRowStatus((prev) => {
          const copy = { ...prev };
          delete copy[campaignId];
          return copy;
        });
      }, 1500);
    } else {
      throw new Error("Delete failed");
    }
  } catch (err) {
    console.error(err);

    setCampaignRowStatus((prev) => ({
      ...prev,
      [campaignId]: {
        type: "error",
        text: "Failed to delete campaign",
      },
    }));

    setTimeout(() => {
      setCampaignRowStatus((prev) => {
        const copy = { ...prev };
        delete copy[campaignId];
        return copy;
      });
    }, 3000);
  } finally {
    setDeletingCampaignId(null);
  }
};


const responseColumns = useMemo(() => [
  {
    accessorKey: "id",
    header: "ID",
  },
  {
    accessorKey: "mobileNo",
    header: "Mobile No",
  },
 /* {
    accessorKey: "time",
    header: "Date & Time",
    Cell: ({ cell }) =>
      cell.getValue()
        ? moment(cell.getValue(), "YYYYMMDD HHmmss")
            .format("DD MMM YYYY, hh:mm A")
        : "-",
  },*/
  {
    accessorKey: "fileSize",
    header: "File Size",
  },
  {
    accessorKey: "filePath",
    header: "Audio Clip",
    enableSorting: false,
    Cell: ({ row }) => (
      <AudioPlayerCell filePath={row.original.filePath} />
    ),
  },
  {
    header: "Action",
    enableSorting: false,
    Cell: ({ row }) => {
      const msg = rowMessage[row.original.key];

      return (
        <div className="d-flex flex-column align-items-center gap-1">
          {deletingAudioKey === row.original.key ? (
            <CircularProgress size={25} />
          ) : (
            <i
              className="fa-solid fa-trash text-danger pointer_cls"
              onClick={() => deleteAudioFile(row.original)}
            />
          )}

          {msg && (
            <span
              style={{
                fontSize: "11px",
                color: msg.type === "success" ? "green" : "red",
                textAlign: "center",
              }}
            >
              {msg.text}
            </span>
          )}
        </div>
      );
    },
  },
], [deletingAudioKey, rowMessage]);



const deleteAudioFile = async (row) => {
  try {
    setDeletingAudioKey(row.key);

    // Clear previous message for this row
    setRowMessage((prev) => ({
      ...prev,
      [row.key]: null,
    }));

    const res = await getAxiosPostCall(
      "Campaign/deleteObject",
      {
        bucketName: row.bucketName,
        key: row.key,
      }
    );

    if (res === "Success") {
      // ✅ show success message in same row
      setRowMessage((prev) => ({
        ...prev,
        [row.key]: {
          text: "Audio deleted successfully",
          type: "success",
        },
      }));

      // ⏱ remove row after 3 sec
      setTimeout(() => {
        setResponses((prev) =>
          prev.filter((r) => r.key !== row.key)
        );

        setRowMessage((prev) => {
          const copy = { ...prev };
          delete copy[row.key];
          return copy;
        });
      }, 2000);
    } else {
      throw new Error("Delete failed");
    }
  } catch (err) {
    setRowMessage((prev) => ({
      ...prev,
      [row.key]: {
        text: "Failed to delete audio",
        type: "error",
      },
    }));

    setTimeout(() => {
      setRowMessage((prev) => {
        const copy = { ...prev };
        delete copy[row.key];
        return copy;
      });
    }, 3000);
  } finally {
    setDeletingAudioKey(null);
  }
};


const handleExportExcel = (exportData) => {
  const title = "Campaigns_Details";

  const formattedData = exportData.map((row) => {
    const obj = {};
    columns.forEach((col) => {
      let value;
      if (col.accessorKey) {
        value = col.accessorKey.split(".").reduce((o, k) => o?.[k], row);
      } else if (col.accessorFn) {
        value = col.accessorFn(row);
      }
      obj[col.header] = value ?? "-";
    });
    return obj;
  });

  const worksheet = XLSX.utils.json_to_sheet(formattedData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Data");
  XLSX.writeFile(workbook, `${title}.xlsx`);
};


  
  const fetchKeywords = async (campaign) => {
  try {
    resetResponsesSection(); // ✅ CLEAR RESPONSES
    setShowKeywordBlock(true);
    setLoadingKeywords(true);
    setSelectedCampaignId(campaign.campaignId); // ✅ SAVE ID

    const res = await getAxiosPostCall(
      "Campaign/getCampaignKeywordsByCampaignId",
      { campaignId: campaign.campaignId }
    );

    setKeywords(Array.isArray(res) ? res : []);
  } catch {
    setKeywords([]);
  } finally {
    setLoadingKeywords(false);
  }
};


const addKeyword = async () => {
  if (!newKeyword.trim() || !selectedCampaignId) return;

  try {
    setAddingKeyword(true);
    setSuccessMsg("");

    // 🔹 API–1: Create Keyword
    const created = await getAxiosPostCall(
      "Campaign/createKeyword",
      { keyword: newKeyword }
    );

    if (!created?.id) return;

    // 🔹 API–2: Assign keyword to campaign
    const assignRes = await getAxiosPostCall(
      "Campaign/saveAssignKeywordsToACampaign",
      {
        campaignId: selectedCampaignId,
        keywordIds: [created.id],
      }
    );

    if (assignRes?.status === "Success") {
      setKeywords((prev) => [created, ...prev]); // append
      setNewKeyword("");
      setSuccessMsg("Keyword added successfully");
      setTimeout(() => {
         setSuccessMsg("")
      }, 1000);
    }
  } catch (err) {
    console.error("Failed to add keyword", err);
  } finally {
    setAddingKeyword(false);
  }
};

const deleteKeyword = async (keywordId) => {
  if (!selectedCampaignId || !keywordId) return;

  try {
    setDeletingKeywordId(keywordId);
    setSuccessMsg("");

    const res = await getAxiosPostCall(
      "Report/deleteKeywordFromACampaign",
      {
        campaignId: selectedCampaignId,
        keywordId: keywordId,
      }
    );

    if (res?.status === "Success") {
      setKeywords((prev) =>
        prev.filter((k) => k.id !== keywordId)
      );
      setSuccessMsg("Keyword deleted successfully");
    } else {
      setSuccessMsg("Failed to delete keyword");
    }
  } catch (err) {
    console.error(err);
    setSuccessMsg("Failed to delete keyword");
  } finally {
    setDeletingKeywordId(null);
    setTimeout(() => setSuccessMsg(""), 1500);
  }
};


const resetResponsesSection = () => {
  setSelectedCampaign(null);
  setResponses([]);
  setLoadingResponses(false);
  setErrorResponses(null);
};

const resetKeywordSection = () => {
  setShowKeywordBlock(false);
  setKeywords([]);
  setLoadingKeywords(false);
  setNewKeyword("");
  setAddingKeyword(false);
  setSuccessMsg("");
  setSelectedCampaignId(null);
  setDeletingKeywordId(null);
};
/* ================= PROCESSING APIs ================= */
const loadProcessingStatus = async (campaignCode) => {
try {
setLoadingStatus(true);
const res = await getAxiosPostCall(
"/Processor/getCampaignProcessingStatus",
{ campaignCode }
);
setProcessingStatus(res);
} catch {
setProcessError("Failed to load processing status");
} finally {
setLoadingStatus(false);
}
};


const processAudio = async () => {
try {
setAudioLoading(true);
setProcessSuccess("");
await getAxiosPostCall("/Processor/convertAudioFilesToText", {
campaignCode: activeCampaign.campaignCode,
});
setProcessSuccess("Audio processing started");
loadProcessingStatus(activeCampaign.campaignCode);
} catch {
setProcessError("Audio processing failed");
} finally {
setAudioLoading(false);
}
};


const processText = async () => {
try {
setTextLoading(true);
setProcessSuccess("");
await getAxiosPostCall("/Processor/processAudioTextFiles", {
campaignCode: activeCampaign.campaignCode,
});
setProcessSuccess("Text processing started");
loadProcessingStatus(activeCampaign.campaignCode);
} catch {
setProcessError("Text processing failed");
} finally {
setTextLoading(false);
}
};


const handleExcelChange = (e) => {
  const file = e.target.files[0];
  setUploadError(null);
  setUploadMessage(null);

  if (!file) return;

  if (!file.name.match(/\.(xls|xlsx)$/)) {
    setUploadError("Only Excel (.xls or .xlsx) files are allowed");
    return;
  }

  setExcelFile(file);
};


  const uploadMobileNumbers = async () => {
  setUploadError(null);
  setUploadMessage(null);

  if (!campaignId) {
    setUploadError("Please select a campaign first");
    return;
  }

  if (!excelFile) {
    setUploadError("Please upload an Excel file");
    return;
  }

  try {
    setUploadLoading(true);

    const reader = new FileReader();
    reader.readAsDataURL(excelFile);

    reader.onload = async () => {
      const base64Str = reader.result.split(",")[1];

      const res = await getAxiosPostCall(
        "/Campaign/uploadMobileNosFromExcel",
        {
          campaignId,
          base64Str,
        }
      );

      if (res?.status === "Success") {
        setUploadMessage(res.message || "Mobile numbers uploaded successfully");

        // 🔄 Reset input after success
        setTimeout(() => {
          setExcelFile(null);
          fileInputRef.current.value = "";
        }, 1500);
      } else {
        setUploadError(res?.message || "Upload failed");
      }
    };
  } catch (err) {
    console.error(err);
    setUploadError("Upload failed. Please try again.");
  } finally {
    setUploadLoading(false);
  }
};


  return (
    <>
      <ReusableTableNew
        title="Campaign Details"
        columns={columns}
        data={campaigns}
        loading={loadingCampaigns}
        handleExportExcel={() => handleExportExcel(campaigns)}
        columnOrder={[
              "campaignName",
              "typeName",
              "statusName",
              "filePath",
              "startTime",
              "recordDuration",
              "campaignCode",
              "keywordCnt",
              "responseCnt",
              "delete"
            ]}
        stickyLeftColumns={["campaignName","typeName",'statusName']}
        stickyRightColumns={["keywordCnt","responseCnt","delete"]}
        defaultSorting={[
        { id: "startTime", desc: true }
      ]}
        
      />

      {/* ================= PROCESSING PANEL ================= */}
{showProcessingPanel && activeCampaign && (
  <div className={selectedCampaignStatus == "Completed" ? "justify-content-center mt-5 row" : "mt-5 row"}  ref={processingRef}>
    <div className="col-sm-7">
      <div className="card shadow-lg">
        <div className="card-body text-center">
          <h5 className="mb-4">
            Processing –{" "}
            <span className="text-primary">
              {activeCampaign.campaignName}
            </span>
          </h5>

          {/* Loader */}
          {loadingStatus && (
            <div className="py-4">
              <CircularProgress sx={{ color: "#6f42c1" }} />
              <div className="mt-2 fw-semibold">Loading status…</div>
            </div>
          )}

          {/* Content */}
          {!loadingStatus && processingStatus && (
            <div className="row g-4">

              {/* 🎧 AUDIO PROCESSING */}
              <div className="col-md-6">
                <div className="border rounded p-4 h-100">
                  <h6 className="mb-3">🎧 Audio Processing</h6>

                  <p>Pending: {processingStatus.audioPendingCnt}</p>
                  <p>Completed: {processingStatus.audioCompletedCnt}</p>

                  <button
                    className="btn btn-primary px-4 mt-2"
                    disabled={audioLoading}
                    onClick={processAudio}
                  >
                    {audioLoading ? (
                      <>
                        <CircularProgress size={16} sx={{ color: "#fff" }} />
                        <span className="ms-2">Processing…</span>
                      </>
                    ) : (
                      "Process Audio"
                    )}
                  </button>
                </div>
              </div>

              {/* 📝 TEXT PROCESSING */}
              <div className="col-md-6">
                <div className="border rounded p-4 h-100">
                  <h6 className="mb-3">📝 Text Processing</h6>

                  <p>Pending: {processingStatus.textPendingCnt}</p>
                  <p>Completed: {processingStatus.textCompletedCnt}</p>

                  <button
                    className="btn btn-success px-4 mt-2"
                    disabled={textLoading}
                    onClick={processText}
                  >
                    {textLoading ? (
                      <>
                        <CircularProgress size={16} sx={{ color: "#fff" }} />
                        <span className="ms-2">Processing…</span>
                      </>
                    ) : (
                      "Process Text"
                    )}
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* Messages */}
          {processSuccess && (
            <div className="alert alert-success mt-4">
              {processSuccess}
            </div>
          )}

          {processError && (
            <div className="alert alert-danger mt-4">
              {processError}
            </div>
          )}
        </div>
      </div>
    </div>
    
       {(selectedCampaignStatus) != "Completed" && (
        <div className="col-md-5">
          <div className="card campaign-card">
            <div className="card-header">
              <i className="fa-solid fa-file-excel me-2"></i>
              Upload Mobile Numbers
            </div>

            <div className="card-body">
              <input
                type="file"
                ref={fileInputRef}
                className="form-control mb-3"
                accept=".xls,.xlsx"
                onChange={handleExcelChange}
              />

              <Button
                className="btn border-0 center-auto btn_custom w-100" style={{color:"#fff !important"}}
                variant="contained"
                onClick={uploadMobileNumbers}
                disabled={uploadLoading || !campaignId}
              >
                {uploadLoading ? (
                  <>
                    <CircularProgress size={18} sx={{ color: "#fff" }} />
                    <span className="ms-2">Uploading…</span>
                  </>
                ) : (
                  "Upload Excel"
                )}
              </Button>

              {uploadError && (
                <div className="alert alert-danger mt-3">{uploadError}</div>
              )}

              {uploadMessage && (
                <div className="alert alert-success mt-3">{uploadMessage}</div>
              )}
            </div>
          </div>
           </div>
        )
      }
      
   

  </div>
)}



      {showAudioModal && (
        <>
          {/* Backdrop */}
          <div
            className="modal-backdrop fade show"
            onClick={closeAudioModal}
          />

          {/* Modal */}
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">

                <div className="modal-header">
                  <h6 className="modal-title">CAMPAIGN NAME : {campaignName}</h6>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={closeAudioModal}
                  />
                </div>

                <div className="modal-body text-center">
                  {audioUrl && (
                    <audio
                      key={audioUrl}
                      src={audioUrl}
                      controls
                      autoPlay
                      style={{ width: "100%" }}
                    />
                  )}
                </div>

              </div>
            </div>
          </div>
        </>
      )}


      {showKeywordBlock && (
        <div className="mt-4 mb-5" ref={responsesRef}>
          <div className="row justify-content-center">
            <div className="col-sm-12">

              <div className="card">
                <div className="card-header table-title bg-white" >
                 Keywords — {campaignName}
                </div>


                <div className="card-body">

                  {/* ADD KEYWORD INPUT (INSIDE BODY) */}
                 <div className="row">
                    <div className="col-sm-6">
                      <div className="row">
                        <div className="col-sm-12 mb-4">
                          <div className="d-flex gap-2 align-items-center">

                            <input
                              type="text"
                              className="form-control"
                              placeholder="Enter keyword"
                              autoFocus
                              value={newKeyword}
                              onChange={(e) => setNewKeyword(e.target.value)}
                            />

                           <button
                                className="btn btn-sm btn-outline-success d-flex align-items-center gap-1 fw-bold"
                                style={{ fontSize: "12px" }}
                                onClick={addKeyword}
                                disabled={!newKeyword.trim() || addingKeyword}
                              >
                                <i className="fa-solid fa-plus" />
                                ADD&nbsp;Keyword
                              </button>

                              <button
                                className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1 fw-bold"
                                style={{ fontSize: "12px" }}
                                onClick={() => setNewKeyword("")}
                                disabled={addingKeyword}
                              >
                                <i className="fa-solid fa-xmark" />
                                CLEAR
                              </button>

                              {/* 🔄 Loader */}
                              {addingKeyword && (
                                <CircularProgress size={18} className="ms-2" />
                              )}




                          </div>
                        </div>
                      </div>
                      <div className="row">
                          <div className="col-sm-12">
                             {successMsg && (
                                <h6
                                  className="mt-2"
                                  style={{
                                    color: successMsg.includes("Failed") ? "red" : "green",
                                    fontSize: "12px",
                                  }}
                                >
                                  {successMsg}
                                </h6>
                              )}

                          </div>
                      </div>
                    </div>
                  </div>



                  {/* Loader */}
                  {loadingKeywords && (
                    <div className="text-center my-3">
                      <CircularProgress size={24} />
                    </div>
                  )}

                  {/* Keywords */}
                  {!loadingKeywords && (
                    <div className="d-flex flex-wrap gap-2">
                      {keywords.length === 0 && (
                        <span className="text-muted">
                          No keywords found
                        </span>
                      )}

                      {keywords.map((k) => (
                        <span
                          key={k.id}
                          className="badge bg-primary-custom d-flex align-items-center gap-2 px-3 py-2"
                        >
                          {k.name}

                          {/* delete icon (UI only for now) */}
                         {deletingKeywordId === k.id ? (
                            <CircularProgress size={14} />
                          ) : (
                            <i
                              className="fa-solid fa-trash-can pointer_cls_red"
                              title="Delete"
                              style={{ fontSize: "12px", cursor: "pointer" }}
                              onClick={() => deleteKeyword(k.id)}
                            />
                          )}

                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}


      {/* -------- RESPONSES BELOW TABLE -------- */}
      {selectedCampaign && (
        <div className="mt-4" ref={responsesRef}>
          
          {loadingResponses && (
            <div className="text-center my-3">
              <CircularProgress />
            </div>
          )}

          {errorResponses && (
            <div className="alert alert-danger">
              {errorResponses}
            </div>
          )}

          {!loadingResponses && !errorResponses && (
            <>
               <div className="row justify-content-center">
                <div className="col-sm-12">
                    <ReusableTableAudioClips
                      title={campaignName}
                      columns={responseColumns}
                      data={responses}
                      defaultSorting={[
                      { id: "fileSize", desc: true }
                    ]}
                    />
                </div>
                   
              </div>
            </>
           
            
           

          )}
        </div>
      )}

      
    </>
  );
}
