import React, { useEffect, useMemo, useRef, useState,useLayoutEffect } from "react";
import Select from "react-select";
import { Alert, CircularProgress } from "@mui/material";
import { useAxiosGetCall } from "../../APICallRequest";
import ReusableTable from "../../ReusableTable";
import AttributeWiseReportContainer from "./AttributeWiseReportContainer";
import "../AllCampaigns/_allCampaign.css";
import moment from "moment";
import * as XLSX from "xlsx";
import  TagAssignModal from "./TagAssignModal";
import  AnalysisModal from "./AnalysisModal";
import  MergeKeywordModal from "./MergeKeywordModal";
import  ResponseTextModal from "./ResponseTextModal";
import  KeywordResponsesModal from "./KeywordResponsesModal";
import ResponseTableNew from "./ResponseTableNew";
import AudioPlayerCell from "./AudioPlayerCell";
import SummaryModal from "./SummaryModal";
import SummaryModalAI from "./SummaryModalAI";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import Tooltip from "@mui/material/Tooltip";
import ClickAwayListener from "@mui/material/ClickAwayListener";
 
import Highcharts from "highcharts";
import HighchartsMore from "highcharts/highcharts-more";
import HighchartsReact from "highcharts-react-official";
//import Wordcloud from "highcharts/modules/wordcloud";

/* ✅ SAFE INIT (handles v11 + v12 + Vite) */
const initHighchartsMore =
  typeof HighchartsMore === "function"
    ? HighchartsMore
    : HighchartsMore?.default;

if (initHighchartsMore) {
  initHighchartsMore(Highcharts);
}

export default function ReportsSection() {
  const { getAxiosPostCall } = useAxiosGetCall();

  /* ================= STATE ================= */
  const [campaignList, setCampaignList] = useState([]);
  const [selectedCampaignForReport, setSelectedCampaignForReport] = useState(null);

  const [totalMobiles, setTotalMobiles] = useState(0);
  const [totalResponses, setTotalResponses] = useState(0);

  const [responses, setResponses] = useState([]);

  const [campaignKeywordAnalysis, setCampaignKeywordAnalysis] = useState([]);
  const [campaignSentimentAnalysis, setCampaignSentimentAnalysis] = useState([]);
  const [tagsResponses, setTagsResponses] = useState([]);

  const [contentKeywordAnalysis, setContentKeywordAnalysis] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [rowLoading, setRowLoading] = useState({}); // { keyword: true }
  const [rowStatus, setRowStatus] = useState({});  // { keyword: "Success message" }

  const [modalTitle, setModalTitle] = useState("");
  const [modalData, setModalData] = useState([]);
  const [modalText, setModalText] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);

  const [showTextModal, setShowTextModal] = useState(false);
  const [fullText, setFullText] = useState("");

  const [keywordType, setKeywordType] = useState(2);

  const [keywordLoading, setKeywordLoading] = useState(false);

  const [keywordPopupOpen, setKeywordPopupOpen] = useState(false);
  const [keywordPopupLoading, setKeywordPopupLoading] = useState(false);
  const [keywordPopupError, setKeywordPopupError] = useState("");
  const [keywordPopupData, setKeywordPopupData] = useState([]);
  const [keywordPopupTitle, setKeywordPopupTitle] = useState("");

  const rowStatusTimers = useRef({});

  const SENTIMENT_COLORS = {
    Positive: "#2ecc71", // Green
    Neutral:  "#f1c40f", // Yellow
    Negative: "#e74c3c"  // Red
  };

  const [rowLoadingTags, setRowLoadingTags] = useState({}); // { mobileResponseId: true }
  const [rowStatusTags, setRowStatusTags] = useState({});   // { mobileResponseId: "Success" }

  const [tagPopupOpen, setTagPopupOpen] = useState(false);
  const [tagPopupLoading, setTagPopupLoading] = useState(false);
  const [tagPopupError, setTagPopupError] = useState("");
  const [tagSavingLoading, setTagSavingLoading] = useState(false);

  const [availableTags, setAvailableTags] = useState([]);
  const [selectedTag, setSelectedTag] = useState(null);
  const [newTagName, setNewTagName] = useState("");

  const [activeMobileResponseId, setActiveMobileResponseId] = useState([]);

  const [selectedSentiments, setSelectedSentiments] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [keywordIds, setKeywordIds] = useState([]);


  const [loadingForResponses, setLoadingForResponses] = useState(false);
  const [errorForResponses, setErrorForResponses] = useState(null);
  const [tagsloadingForResponses, setTagsloadingForResponses] = useState(false);

  const tagsTableRef = useRef(null);
  const [tagsChartHeight, setTagsChartHeight] = useState(200);

  const [rowExcludeLoading, setRowExcludeLoading] = useState({});
  const [rowExcludeStatus, setRowExcludeStatus] = useState({});

  const [attributes, setAttributes] = useState([]);
  const [activeAttribute, setActiveAttribute] = useState(null);


  const [selectedResponseIds, setSelectedResponseIds] = useState([]);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteStatus, setDeleteStatus] = useState("");

  const [assignTagBtnLoading, setAssignTagBtnLoading] = useState(false);
  const [assignTagBtnError, setAssignTagBtnError] = useState("");

  const [deletingKeywordId, setDeletingKeywordId] = useState(null);
  const [rowActionStatus, setRowActionStatus] = useState({});

const [keywordSorting, setKeywordSorting] = useState([]);

const [mergePopupOpen, setMergePopupOpen] = useState(false);
const [mergePopupData, setMergePopupData] = useState(null);
const [mergeTargetKeywordId, setMergeTargetKeywordId] = useState(null);
const [mergeLoading, setMergeLoading] = useState(false);

const sentimentRef = useRef(null);
const tagsRef = useRef(null);
const reportBuildTypeRef = useRef(null);

const isCampaignChangeRef = useRef(false);
const filtersInitializedRef = useRef(false);

const [selectMode, setSelectMode] = useState("");

const [tableSorting, setTableSorting] = useState([]);
const [openSummary, setOpenSummary] = useState(false);
const [reportBuildType, setReportBuildType] = useState("");


const [summaryTexts, setSummaryTexts] = useState([]);

const [copiedRowId, setCopiedRowId] = useState(null);

  /* ================= LOAD CAMPAIGNS ================= */
 
  useEffect(() => {
    const loadCampaigns = async () => {
      try {
        const res = await getAxiosPostCall("/Report/getUserCampaignList", {});
        const list = res.map(c => ({ value: c.id, label: c.name }));
        setCampaignList(list);

        const saved = localStorage.getItem("selectedCampaign");
        const parsed = saved ? JSON.parse(saved) : null;
        const selected = list.find(c => c.value === parsed?.value) || list[0];

        if (selected) {
          setSelectedCampaignForReport(selected);
          loadCampaignReport(selected);
        }
      } catch {
        setError("Failed to load campaigns");
      }
    };

    loadCampaigns();
  }, []);


  // 1️⃣ Read campaigns from sessionStorage
const campaigns = useMemo(() => {
  const stored = sessionStorage.getItem("myCampaigns");
  return stored ? JSON.parse(stored) : [];
}, []);

console.log("stored",campaigns)

// 2️⃣ Get audio URL for selected campaign
const audioUrl = useMemo(() => {
  if (!selectedCampaignForReport?.value || !campaigns?.length) return "";

  // Match campaign by ID
  const matchedCampaign = campaigns.find(
    c => c.campaignId === selectedCampaignForReport.value
  );

  return matchedCampaign?.filePath || "";
}, [selectedCampaignForReport, campaigns]);



console.log("audioUrl",audioUrl)

  useEffect(() => {
  if (!tagsTableRef.current) return;

  const observer = new ResizeObserver((entries) => {
    for (let entry of entries) {
      setTagsChartHeight(entry.contentRect.height);
    }
  });

  observer.observe(tagsTableRef.current);

  return () => observer.disconnect();
}, [tagsResponses]);


  /* ================= LOAD CAMPAIGN REPORT ================= */
  
  const toggleSentiment = (sentiment) => {
  setSelectedSentiments(prev => {
    const exists = prev.includes(sentiment.id);
    return exists
      ? prev.filter(id => id !== sentiment.id)
      : [...prev, sentiment.id];
  });
  
  setSelectedResponseIds([]);
  setDeleteLoading(false);
  setDeleteStatus("");
  setSelectMode("");
  setReportBuildType("");
};

const getFilters = () => ({
  sentimentList: selectedSentiments,
  tagList: selectedTags,
  keywordIds: keywordIds
});

   const loadCampaignReport = async (campaign) => {
    if (!campaign?.value) return;

    setLoading(true);
    setError(null);

    setLoadingForResponses(true);
    setTagsloadingForResponses(true)
    setErrorForResponses(null);
    setActiveAttribute(null);

    const filters = getFilters();

    console.log("filtersfilters",filters?.sentimentList)

    try {
      const [
        mobCnt,
        resCnt,
        resDetails,
        keywordData,
        sentimentData,
        contentKeywordData,
        tagsData,
        attributesData,
      ] = await Promise.all([
        getAxiosPostCall("/Report/getTotalMobileNumbersCountForACampaign", { campaignId: campaign.value }),
        getAxiosPostCall("/Report/getTotalResponsesCountForACampaign", { campaignId: campaign.value }),
        getAxiosPostCall("/Report/getCampaignResponsesDetailsForACampaign", { campaignId: campaign.value,...filters }),
        getAxiosPostCall("/Report/getKeywordsCountForACampaign", { campaignId: campaign.value, ...filters }),
        getAxiosPostCall("/Report/getSentimentCountsForACampaign", { campaignId: campaign.value }),
        getAxiosPostCall("/Report/getContentCountForACampaign", { campaignId: campaign.value }),
        getAxiosPostCall("/Report/getTagWiseMobileResponseOfACampaign", { campaignId: campaign.value,SentimentList:[] }),
        getAxiosPostCall("/Report/getCampaignAttributes", { campaignId: campaign.value })
      ]);

      setTotalMobiles(mobCnt?.count || 0);
      setTotalResponses(resCnt?.count || 0);
      setResponses(resDetails || []);
      setCampaignKeywordAnalysis(keywordData || []);
      setContentKeywordAnalysis(contentKeywordData || []);
      setAttributes(attributesData || []);

      setCampaignSentimentAnalysis([
        { id: 0, name: "All", checked: true },
        ...(sentimentData || []).map(s => ({ ...s, checked: false }))
      ]);
      setTagsResponses(tagsData || []);

      console.log("API responses", resDetails);

    } catch {
      setError("Failed to load campaign report");
       setErrorForResponses("");
    } finally {
      setLoading(false);
      setLoadingForResponses(false);
      setTagsloadingForResponses(false);

      isCampaignChangeRef.current = false;
    }
  };

  useEffect(() => {
  if (attributes?.length > 0 && !activeAttribute) {
    setActiveAttribute(attributes[0]);
  }
}, [attributes, activeAttribute]);


  const refreshTagsBlock = async () => {
    const filters = getFilters();

    try {
      const [
        tagsData,
      ] = await Promise.all([
       getAxiosPostCall("/Report/getTagWiseMobileResponseOfACampaign", { campaignId: selectedCampaignForReport?.value,sentimentList:filters?.sentimentList })
      ]);

      setTagsResponses(tagsData || []);


    } catch {
      //setErrorForResponses("Failed to load campaign report");
    } finally {
      //setLoadingForResponses(false);
    }
  };

  
const filterWiseCampaignsReport = async (campaign, isSentimentChange = false) => {
  if (!campaign?.value) return;

  const filters = getFilters();

  setLoadingForResponses(true);
  setErrorForResponses(null);

  // ✅ ONLY when sentiments change
  if (isSentimentChange && filters.sentimentList.length > 0) {
    setTagsloadingForResponses(true);
  }

  try {
    const [
      resDetails,
      keywordData,
      tagsData,
    ] = await Promise.all([
      getAxiosPostCall(
        "/Report/getCampaignResponsesDetailsForACampaign",
        { campaignId: campaign.value, ...filters }
      ),
      getAxiosPostCall(
        "/Report/getKeywordsCountForACampaign",
        { campaignId: campaign.value, ...filters }
      ),
      getAxiosPostCall(
        "/Report/getTagWiseMobileResponseOfACampaign",
        {
          campaignId: campaign.value,
          sentimentList: filters.sentimentList,
          tagIds: selectedTags, // still filter by tags
        }
      ),
    ]);

    console.log("sentimentList",filters.sentimentList)

     // ✅ Filter responses by selected sentiment IDs
    let filteredResponses = resDetails ? Object.values(resDetails) : [];

    if (filters.sentimentList?.length > 0) {
      filteredResponses = filteredResponses
        .map(response => {
          // keep only sentences matching selected sentimentIds
          const filteredSentences = response.sentenseList?.filter(s =>
            filters.sentimentList.includes(s.sentimentId)
          ) || [];

          return {
            ...response,
            sentenseList: filteredSentences
          };
        })
        // remove responses that now have 0 sentences
        .filter(response => response.sentenseList.length > 0);
    }


    setResponses(filteredResponses || []);
    setCampaignKeywordAnalysis(keywordData || []);
    setTagsResponses(tagsData || []);

  } catch {
    setErrorForResponses("Failed to load campaign report");
  } finally {
    setLoadingForResponses(false);

    if (isSentimentChange && filters.sentimentList.length > 0) {
      setTagsloadingForResponses(false);
    }
  }
};

useEffect(() => {
  // ⛔ skip first render
  if (!filtersInitializedRef.current) {
    filtersInitializedRef.current = true;
    return;
  }

  // ⛔ skip campaign-triggered reset
  if (isCampaignChangeRef.current) return;

  if (!deleteLoading && selectedCampaignForReport) {
    filterWiseCampaignsReport(selectedCampaignForReport, true);
  }

sentimentRef.current?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}, [selectedSentiments]);


useEffect(() => {
  // ⛔ skip first render
  if (!filtersInitializedRef.current) return;

  // ⛔ skip campaign-triggered reset
  if (isCampaignChangeRef.current) return;

  if (!deleteLoading && selectedCampaignForReport) {
    filterWiseCampaignsReport(selectedCampaignForReport, false);
  }

  tagsRef.current?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}, [selectedTags]);



  /* ================= KEYWORD TYPE CHANGE ================= */
  

  const getCampaignWiseReportsCls = () => {
    isCampaignChangeRef.current = true;

    setSelectedSentiments([]);
    setSelectedTags([]);
    setKeywordIds([]);
    setSelectedResponseIds([]);
    setDeleteLoading(false);
    setDeleteStatus("");
    setSelectMode("");
    setReportBuildType("");

    loadCampaignReport(selectedCampaignForReport);

  }


 const sentimentPieChartOptions = useMemo(() => ({
  chart: {
    type: 'pie',
    height: 270,
  },

  title: {
    text: '',
    align: 'center',
    style: {
      fontFamily: 'Open Sans',
      fontSize: "14px",
      fontWeight: "bold"
    }
  },

  legend: {
    enabled: true,
    align: 'center',
    verticalAlign: 'bottom',
    labelFormatter: function () {
      return `<span style="color:${this.color}">
        ${this.name} - ${this.y}
      </span>`;
    }
  },

  plotOptions: {
    pie: {
      showInLegend: false,
      innerSize: '75%',
      dataLabels: {
        enabled: true,
        format: '{point.percentage:.1f}%', // show percentage on slice
        distance: -25,
        style: {
          fontSize: '13px',
          color: '#fff'
        }
      }
    }
  },

  tooltip: {
    formatter: function () {
      return `
        <b>${this.point.name}</b><br/>
        Count: ${this.point.y}<br/>
        Percentage: ${this.point.percentage.toFixed(1)}%
      `;
    }
  },

  series: [{
    name: "Sentiments",
    colorByPoint: false,
    data: campaignSentimentAnalysis
      .filter(item => item.count > 0)
      .map(s => ({
        name: s.name,
        y: s.count,
        color: SENTIMENT_COLORS[s.name] || "#bdc3c7"
      }))
  }],

  credits: { enabled: false }

}), [campaignSentimentAnalysis]);



/* ---------------- AUDIO PLAYER ---------------- */
  const AudioPlayerCellForReports = ({ filePath,mobile }) => {
    const audioRef = useRef(null);
    const [playing, setPlaying] = useState(false);
    const [current, setCurrent] = useState(0);
    const [duration, setDuration] = useState(0);
    const [muted, setMuted] = useState(false);

    const togglePlay = () => {
      if (!audioRef.current) return;
      if (playing) audioRef.current.pause();
      else audioRef.current.play();
      setPlaying(!playing);
    };

    const toggleMute = () => {
      if (!audioRef.current) return;
      audioRef.current.muted = !muted;
      setMuted(!muted);
    };

    const onTimeUpdate = () => setCurrent(audioRef.current.currentTime);
    const onLoaded = () => setDuration(audioRef.current.duration);

    const format = (s) =>
      `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

    return (
      <div className="d-flex align-items-center gap-2">
        <i className={`fa-solid ${playing ? "fa-pause" : "fa-play"}`} style={{ cursor: "pointer" }} onClick={togglePlay} />
        <input type="range" min="0" max={duration || 0} value={current} onChange={(e) => { audioRef.current.currentTime = e.target.value; setCurrent(e.target.value); }} style={{ width: "150px" }} />
        <span style={{ fontSize: "12px", minWidth: "70px" }}>{format(current)}&nbsp;/&nbsp;{format(duration)}</span>
        <i className={`fa-solid ${muted ? "fa-volume-xmark" : "fa-volume-high"}`} style={{ cursor: "pointer" }} title={muted ? "Unmute" : "Mute"} onClick={toggleMute} />
        <audio ref={audioRef} src={filePath} muted={muted} onTimeUpdate={onTimeUpdate} onLoadedMetadata={onLoaded} onEnded={() => setPlaying(false)} />
          <i
          className="fa-solid fa-download"
          style={{ cursor: "pointer" }}
          title="Download audio"
          onClick={() =>
            forceDownloadAudioNew(
              filePath,
              `${mobile}_response-audio-${Date.now()}.mp3`
            )
          }
        />
      </div>
    );
  };

  const forceDownloadAudioNew = async (url, fileName = "audio.mp3") => {
  try {

    const response = await fetch(url, {
      method: "GET",
      mode: "cors", // IMPORTANT
    });

    if (!response.ok) {
      throw new Error("Failed to download audio");
    }

    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
  } catch (err) {
    console.error(err);
    alert("Audio download failed");
  }
};

const renderBadgesForTaags = (items = [], mobileResponseId) => {
  // If no tags, show "No Tag" badge (no delete icon)
  if (!Array.isArray(items) || items.length === 0) {
    return (
      <span className="badge bg-secondary" style={{ fontSize: "11px" }}>
        No Tag
      </span>
    );
  }

  return (
    <div className="d-flex flex-wrap gap-1">
      {items.map(tag => {
        const keyValue = `${mobileResponseId}_${tag.id}`;

        return (
          <span
            key={tag.id || `notag_${mobileResponseId}`}
            className={`badge ${
              tag.id ? "bg-info" : "bg-secondary"
            } d-inline-flex align-items-center gap-1`}
            style={{ fontSize: "11px", marginBottom: "5px" }}
          >
            {tag.name || "No Tag"}

            {rowLoadingTags[keyValue] ? (
              <CircularProgress size={12} />
            ) : (
               <>
                {
                  tag.id == "1" ?
                  ("")
                  :
                  (
                    <i
                      className="fa-solid fa-circle-xmark pointer_cls"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteTag(mobileResponseId, tag.id);
                      }}
                    />
                  )
                }
              </>
            )}
          </span>
        );
      })}
    </div>
  );
};


const isValidResponseText = (text = "") => {
  if (!text) return false;

  // Trim and normalize Unicode (important for Telugu)
  const normalized = text.trim().normalize("NFC");
  if (!normalized) return false;

  // Remove empty strings after trimming
  if (!normalized.replace(/\s+/g, "")) return false;

  // Split words
  const words = normalized.split(/\s+/);

  // ❌ Remove if all words are the same (handles "ఆ ఆ ఆ")
  if (words.length > 1 && words.every(w => w === words[0])) return false;

  // Remove spaces for character-level checks
  const noSpaces = normalized.replace(/\s+/g, "");
  const chars = Array.from(noSpaces); // Correctly handles Telugu Unicode letters

  // ❌ Remove if all characters are the same (handles "అమ్మమ్మ", "ఆఆఆ")
  if (chars.every(c => c === chars[0])) return false;

  // ❌ Remove if string is a repeated pattern (like "abcabc", "అమ్మఅమ్మ")
  for (let len = 1; len <= Math.floor(chars.length / 2); len++) {
    const pattern = chars.slice(0, len).join("");
    const repeated = pattern.repeat(Math.ceil(chars.length / len)).slice(0, chars.length);
    if (repeated === noSpaces) return false;
  }

  return true; // valid text
};

const deleteSelectedResponses = async () => {
  if (!selectedResponseIds.length) return;

  setDeleteLoading(true);
  setDeleteStatus("");

  try {
    await getAxiosPostCall(
      "/Report/deleteMobileResponse",
      { mobileResponseIds: selectedResponseIds }
    );

    // ✅ Remove rows from table
    setResponses(prev =>
      prev.filter(
        r => !selectedResponseIds.includes(r.mobileResponseId)
      )
    );

    setDeleteStatus("responses deleted successfully...");
    setSelectedResponseIds([]);
    refreshTagsBlock();
    setSelectMode("");
     setDeleteLoading(false);
    setDeleteStatus("");
    setReportBuildType("");

    setTimeout(() => setDeleteStatus(""), 2500);

  } catch (err) {
    console.error(err);
    setDeleteStatus("Failed to delete responses");
  } finally {
    setDeleteLoading(false);
  }
};




const handleExportExcel = (exportData, exportColumns, titleName) => {
  try {
    if (!Array.isArray(exportData) || !Array.isArray(exportColumns)) {
      console.error("Invalid data or columns");
      return;
    }

    const formattedData = exportData.map((row) => {
      const obj = {};

      exportColumns.forEach((col) => {
        // Skip columns without header (like checkbox / action)
        if (!col.header) return;

        let value = "-";

        // 1️⃣ Prefer accessorFn (custom / computed columns)
        if (typeof col.accessorFn === "function") {
          value = col.accessorFn(row);

        // 2️⃣ Fallback to accessorKey (normal columns)
        } else if (col.accessorKey) {
          value = col.accessorKey
            .split(".")
            .reduce((o, k) => o?.[k], row);
        }

        // 3️⃣ Handle arrays (tags, keywords, sentiments, etc.)
        if (Array.isArray(value)) {
          value = value.join(", ");
        }

        // 4️⃣ Handle objects safely
        if (typeof value === "object" && value !== null) {
          value = JSON.stringify(value);
        }

        obj[col.header] = value ?? "-";
      });

      return obj;
    });

    const worksheet = XLSX.utils.json_to_sheet(formattedData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Data");
    XLSX.writeFile(workbook, `${titleName}.xlsx`);

  } catch (error) {
    console.error("Excel export failed:", error);
  }
};


/* ---------------- MODALS ---------------- */
const openModal = (title) => { setModalTitle(title); setShowModal(true); };
const closeModal = () => { setShowModal(false); setModalData([]); setModalText(""); };

const loadKeywordsByResponse = async (mobileResponseId) => {
    openModal("Keyword Analysis");
    setModalLoading(true);
    setModalData([]);
    setModalText("");
    try {
      const res = await getAxiosPostCall("/Report/getKeywordsByResponseId", { mobileResponseId });
      setModalData(res || []);
    } catch (err) {
      console.error("Error loading keywords:", err);
      setModalText("Failed to load keywords");
    } finally { setModalLoading(false); }
  };

  const loadSentimentsByResponse = async (mobileResponseId) => {
    openModal("Sentiment Analysis");
    setModalLoading(true);
    setModalData([]);
    setModalText("");
    try {
      const res = await getAxiosPostCall("/Report/getSentimentsByResponseId", { mobileResponseId });
      setModalData(res || []);
    } catch (err) {
      console.error("Error loading sentiments:", err);
      setModalText("Failed to load sentiments");
    } finally { setModalLoading(false); }
  };

  const modalColumns = useMemo(() => [
    { accessorKey: "name", header: "Name" },
    { accessorKey: "count", header: "Count" }
  ], []);


const getTagKey = (mobileResponseId, tagId) =>
  `${mobileResponseId}_${tagId}`;


const deleteTag = async (mobileResponseId, tagId) => {
  const key = `${mobileResponseId}_${tagId}`;

  setRowLoadingTags(prev => ({ ...prev, [key]: true }));
  setRowStatusTags(prev => ({ ...prev, [mobileResponseId]: "" }));

  try {
    await getAxiosPostCall(
      "/Report/deleteTagToMobileResponse",
      { mobileResponseId, tagId }
    );

    // remove tag from UI
    setResponses(prev =>
      prev.map(row =>
        row.mobileResponseId === mobileResponseId
          ? { ...row, tags: row.tags.filter(t => t.id !== tagId) }
          : row
      )
    );

    // ✅ success message (row-level)
    setRowStatusTags(prev => ({
      ...prev,
      [mobileResponseId]: "Tag deleted successfully"
    }));

    setTimeout(() => {
      setRowStatusTags(prev => ({
        ...prev,
        [mobileResponseId]: ""
      }));
    }, 2000);

  } catch {
    setRowStatusTags(prev => ({
      ...prev,
      [mobileResponseId]: "Failed to delete tag"
    }));
  } finally {
    setRowLoadingTags(prev => ({ ...prev, [key]: false }));
  }
};


const openTagPopup = (mobileResponseId) => {
  setAssignTagBtnError("");

  // 🔹 BULK ASSIGN
  if (mobileResponseId === "") {
    if (!selectedResponseIds.length) {
      setAssignTagBtnError("Please select at least one response");
      return;
    }

    setActiveMobileResponseId(selectedResponseIds); // already array
  } 
  // 🔹 SINGLE ROW ASSIGN
  else {
    setActiveMobileResponseId([mobileResponseId]);
  }

  setAssignTagBtnLoading(true);

  // popup state reset
  setTagPopupOpen(true);
  setTagPopupError("");
  setSelectedTag(null);
  setNewTagName("");
  setAvailableTags([]);

  setTagPopupLoading(true);
  setTagSavingLoading(false);
};


useEffect(() => {
  if (tagPopupOpen && selectedCampaignForReport?.value) {
    loadSelectBoxTags();
  }
}, [tagPopupOpen,selectedCampaignForReport]);

const loadSelectBoxTags = async () => {
  try {
    const res = await getAxiosPostCall(
      "/Report/getUserTags",
      {  }
    );

    setAvailableTags(res || []);
  } catch (err) {
    console.error("Failed to load tags", err);
    setTagPopupError("Failed to load tags");
    setAvailableTags([]);
  } finally {
    setTagPopupLoading(false);
    setAssignTagBtnLoading(false); // ✅ stop button spinner
  }
};


const assignTag = async () => {
  if (!selectedTag && !newTagName.trim()) {
    setTagPopupError("Select or enter tag name");
    return;
  }

  setTagSavingLoading(true);
  setTagPopupError("");

  try {
    await getAxiosPostCall(
      "/Report/assignTagToMobileResponse",
      {
        mobileResponseIds: activeMobileResponseId,
        tagId: selectedTag?.id ?? null,
        tagName: newTagName || selectedTag?.name
      }
    );

    const newTag = {
      id: selectedTag?.id ?? Date.now(),
      name: newTagName || selectedTag.name
    };

     // ✅ UPDATE MULTIPLE ROWS
    setResponses(prev =>
      prev.map(row => {
        if (!activeMobileResponseId.includes(row.mobileResponseId)) {
          return row;
        }

        const NO_TAG_ID = 1;
        const existingTags = row.tags || [];

        const alreadyExists = existingTags.some(
          t => t.name === newTag.name
        );

        if (alreadyExists) return row;

        // 🔥 REMOVE "No-Tag" ONLY WHILE ASSIGNING
        const filteredTags = existingTags.filter(
          tag => tag.id !== NO_TAG_ID
        );

        return {
          ...row,
          tags: [...filteredTags, newTag],
        };
      })
    );


    setTagPopupOpen(false);
    refreshTagsBlock();
    setSelectedResponseIds([])
    setSelectMode("");
     setDeleteLoading(false);
  setDeleteStatus("");
  } catch {
    setTagPopupError("Failed to assign tag");
  } finally {
    setTagSavingLoading(false);
  }
};

const top15Tags = useMemo(() => {
  return tagsResponses
    .filter(item => item.count > 1)
    .sort((a, b) => b.count - a.count) // ensure top by count
    .slice(0, 20);
}, [tagsResponses]);


const EXCLUDED_TAG_IDS = [24, 157]; // DELETE, NO-RESPONSE

const tagsAnalysisColumns = useMemo(() => {
  // IDs used ONLY for Select All
  const selectableIds = tagsResponses
    .map(r => r.id)
    .filter(id => !EXCLUDED_TAG_IDS.includes(id));

  const allSelected =
    selectableIds.length > 0 &&
    selectableIds.every(id => selectedTags.includes(id));

  return [
    /* ================= SELECT COLUMN ================= */
    {
      id: "select",
      size: 40,

      header: (
        <input
          type="checkbox"
          checked={allSelected}
          onChange={(e) => {
            setSelectedTags(
              e.target.checked ? selectableIds : []
            );
          }}
        />
      ),

      Cell: ({ row }) => (
        <input
          type="checkbox"
          checked={selectedTags.includes(row.original.id)}
          onChange={() => {
            setSelectedTags(prev =>
              prev.includes(row.original.id)
                ? prev.filter(id => id !== row.original.id)
                : [...prev, row.original.id]
            );

            setSelectedResponseIds([]);
            setDeleteLoading(false);
            setDeleteStatus("");
            setSelectMode("");
          }}
        />
      )
    },

    /* ================= NAME ================= */
    {
      accessorKey: "name",
      header: "Name"
    },

    /* ================= COUNT ================= */
    {
      accessorKey: "count",
      header: "Count"
    }
  ];
}, [
  selectedTags,
  tagsResponses,
  setSelectedTags,
  setSelectedResponseIds,
  setDeleteLoading,
  setDeleteStatus,
  setSelectMode
]);




 const getKeywordMetric = (item) => {
    if (keywordType == 2) {
      return item.responseCount || 0; // UNIQUE
    }
    return item.count || 0;           // TOTAL
  };




const mergeKeywords = async () => {
  if (!mergeTargetKeywordId) return;

  setMergeLoading(true);

  try {
    await getAxiosPostCall("/Report/mergeKeywords", {
      oldKeywordId: mergePopupData.oldKeyword.id,
      newKeywordId: mergeTargetKeywordId,
      campaignId: mergePopupData.campaignId,
    });

    /*setCampaignKeywordAnalysis(prev =>
      prev.filter(k => k.id !== mergePopupData.oldKeyword.id)
    );*/

    setCampaignKeywordAnalysis(prev =>
    prev
      .map(k => {
        if (k.id === mergeTargetKeywordId) {
          return {
            ...k,
            responseCount:
              keywordType === 2
                ? (k.responseCount || 0) + (mergePopupData.oldKeyword.responseCount || 0)
                : k.responseCount,

            count:
              keywordType !== 2
                ? (k.count || 0) + (mergePopupData.oldKeyword.count || 0)
                : k.count,
          };
        }
        return k;
      })
      .filter(k => k.id !== mergePopupData.oldKeyword.id)
  );


   
    setMergePopupOpen(false);
    setMergeTargetKeywordId(null);
  } catch {
    alert("Failed to merge keywords");
  } finally {
    setMergeLoading(false);
  }
};

/* ================= SENTIMENT COLORS ================= */
const SENTIMENT_COLORS_New = {
  Positive: {
    dark: "#008000",
    mid:  "#00A300",
    light:"#00D100",
    light2:"#5CFF5C",
  },
  Neutral: {
    dark: "#F49E0B",
    mid:  "#F6B037",
    light:"#F8C163",
    light2:"#FAD38F",
  },
  Negative: {
    dark: "#FF0000",
    mid:  "#FF2E2E",
    light:"#FF5C5C",
    light2:"#FF8A8A",
  }
};

/* ================= GRADIENT LOGIC ================= */
function getShadeByPercentage(sentiment, percentage) {
  const c = SENTIMENT_COLORS_New[sentiment] || SENTIMENT_COLORS_New.Neutral;

  if (percentage >= 80) return [c.dark, c.mid];
  if (percentage >= 60) return [c.mid, c.light];
  if (percentage >= 50) return [c.light, c.light2];
  if (percentage >= 30) return [c.light2, "#ffffff"];
  return [c.light2, "#ffffff"];
}

function getBubbleColor(sentiment, percentage) {
  const [from, to] = getShadeByPercentage(sentiment, percentage);

  return {
    linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
    stops: [
      [0, from],
      [1, to]
    ]
  };
}

/* ================= COUNT → SHADE NORMALIZATION ================= */
function normalizeByActualValue(actual, max) {
  const ratio = actual / max;
  if (ratio >= 0.7) return 90;
  if (ratio >= 0.4) return 65;
  return 45;
}

/* ================= MAIN OPTIONS ================= */
const keywordPackedBubbleOptions = useMemo(() => {
  /* ========== 1. FILTER DATA ========== */
  const filtered = campaignKeywordAnalysis.filter(k => {
    const raw = keywordType === 2 ? k.responseCount || 0 : k.count || 0;
    return raw > 2;
  });

  const bubbleCount = filtered.length;

  const maxRawValue = Math.max(
    ...filtered.map(k =>
      keywordType === 2 ? k.responseCount || 0 : k.count || 0
    ),
    1
  );

  /* ========== 2. SIZE & LAYOUT CONTROL ========== */
  let minValue = 18;
  let maxValue = 260;
  let packedMinSize = "12%";
  let packedMaxSize = "198%";
  let bubblePadding = 16;
  let gravity = 0.012;
  let chartHeight = 600;

  if (bubbleCount < 25) {
    maxValue = 220;
    packedMaxSize = "170%";
    bubblePadding = 18;
    chartHeight = 520;
  }

  if (bubbleCount < 15) {
    maxValue = 190;
    packedMaxSize = "150%";
    bubblePadding = 22;
    chartHeight = 460;
  }

  /* ========== 3. SERIES DATA ========== */
  const seriesData = filtered.map(keyword => {
    const sentiments = keyword.sentiments || [];

    const pos = sentiments.find(s => s.name === "Positive") || {};
    const neu = sentiments.find(s => s.name === "Neutral") || {};
    const neg = sentiments.find(s => s.name === "Negative") || {};

    /* ---- COUNTS (used for size & labels) ---- */
    const positiveCount = keywordType === 2 ? pos.responseCount || 0 : pos.count || 0;
    const neutralCount  = keywordType === 2 ? neu.responseCount || 0 : neu.count || 0;
    const negativeCount = keywordType === 2 ? neg.responseCount || 0 : neg.count || 0;

    /* ---- PERCENTAGES (used ONLY for tooltip & multi sentiment color) ---- */
    const positivePct = pos.percentage || 0;
    const neutralPct  = neu.percentage || 0;
    const negativePct = neg.percentage || 0;

    const raw =
      keywordType === 2
        ? keyword.responseCount || 0
        : keyword.count || 0;

    /* ---- STRONG BUBBLE SIZE LOGIC ---- */
    const logNorm = Math.log(raw + 1) / Math.log(maxRawValue + 1);
    const boosted = Math.pow(logNorm, 1.6);
    const value = minValue + boosted * (maxValue - minValue);

    /* ---- DOMINANT SENTIMENT ---- */
    const activeCount = [positiveCount, neutralCount, negativeCount].filter(v => v > 0).length;

    let dominantSentiment = "Neutral";
    let shadeValue = 0;

    if (activeCount === 1) {
      // 🔥 single sentiment → use ACTUAL COUNT strength
      if (positiveCount > 0) dominantSentiment = "Positive";
      if (neutralCount > 0)  dominantSentiment = "Neutral";
      if (negativeCount > 0) dominantSentiment = "Negative";

      shadeValue = normalizeByActualValue(raw, maxRawValue);
    } else {
      // 🔥 multiple → use percentage
      if (positivePct >= neutralPct && positivePct >= negativePct) {
        dominantSentiment = "Positive";
        shadeValue = positivePct;
      } else if (negativePct >= positivePct && negativePct >= neutralPct) {
        dominantSentiment = "Negative";
        shadeValue = negativePct;
      } else {
        dominantSentiment = "Neutral";
        shadeValue = neutralPct;
      }
    }

    return {
      name: keyword.name || "Unknown",
      value,
      actualValue: raw,

      positiveCount,
      neutralCount,
      negativeCount,

      positivePct,
      neutralPct,
      negativePct,

      keywordType,
      keywordId: keyword.id,
      color: getBubbleColor(dominantSentiment, shadeValue)
    };
  });

  /* ========== 4. CHART OPTIONS ========== */
  return {
    chart: {
      type: "packedbubble",
      height: chartHeight,
      backgroundColor: "transparent",
      spacing: [0, 0, 0, 0],
      margin: [0, 0, 0, 0]
    },

    title: { text: "" },

    tooltip: {
      useHTML: true,
      outside: true,
      borderWidth: 0,
      shadow: false,
      formatter() {
        const p = this.point;

        const sentiments = [
          { name: "Positive", value: p.positivePct, color: "#00A300" },
          { name: "Neutral",  value: p.neutralPct,  color: "#F6B037" },
          { name: "Negative", value: p.negativePct, color: "#FF2E2E" }
        ].filter(s => s.value > 0);

        const isSingle = sentiments.length === 1;

        return `
          <div style="padding:8px 10px;border:1px solid #d3d3d3">
            <b>${p.name}</b><br/>
            ${
              isSingle
                ? `<span style="color:${sentiments[0].color}">
                     ${sentiments[0].name}
                   </span>`
                : sentiments
                    .map(s => `<span style="color:${s.color}">
                      ${s.name}: ${s.value}%
                    </span>`)
                    .join("<br/>")
            }
            <br/><b>Total:</b> ${p.actualValue}
          </div>
        `;
      }
    },

    plotOptions: {
      packedbubble: {
        minSize: packedMinSize,
        maxSize: packedMaxSize,

        cursor: "pointer", // ✅ ADD THIS

        layoutAlgorithm: {
          splitSeries: false,
          parentNodeLimit: false,
          enableSimulation: true,
          gravitationalConstant: gravity,
          bubblePadding,
          seriesInteraction: false
        },

        dataLabels: {
          enabled: true,
          useHTML: true,
          formatter() {
              const p = this.point;

              // Decide which count to show based on keywordType
              const showCount =
                p.keywordType === 2 ? p.actualValue : p.actualValue;

              const sentiments = [
                { value: p.positiveCount, color: "#00A300" },
                { value: p.neutralCount,  color: "#F6B037" },
                { value: p.negativeCount, color: "#FF2E2E" }
              ].filter(s => s.value > 0);

              sentiments.sort((a, b) => b.value - a.value);

              const dominant = sentiments[0];

              return `
                <div style="text-align:center">
                  <div style="font-size:13px;font-weight:700;color:#222">
                    ${p.name}
                  </div>
                  <div style="font-size:16px;font-weight:900;color:${dominant?.color || "#333"}">
                    ${showCount}
                  </div>
                </div>
              `;
            }
            ,
          style: { textOutline: "none" }
        },

        point: {
          events: {
            click() {
              loadResponsesByKeyword({
                keywordId: this.keywordId,
                keyword: this.name
              });
            }
          }
        }
      }
    },

    series: [{ name: "Keywords", data: seriesData }],
    legend: { enabled: false },
    credits: { enabled: false }
  };
}, [
  campaignKeywordAnalysis,
  keywordType,
  selectedCampaignForReport,
  deletingKeywordId
]);



function getSortValue(row, columnId) {
  switch (columnId) {
    case "positive": {
      const s = row.sentiments?.find(x => x.name === "Positive");
      return keywordType === 2 ? s?.responseCount ?? 0 : s?.count ?? 0;
    }
    case "neutral": {
      const s = row.sentiments?.find(x => x.name === "Neutral");
      return keywordType === 2 ? s?.responseCount ?? 0 : s?.count ?? 0;
    }
    case "negative": {
      const s = row.sentiments?.find(x => x.name === "Negative");
      return keywordType === 2 ? s?.responseCount ?? 0 : s?.count ?? 0;
    }
    case "metric":
      return getKeywordMetric(row);

    default:
      return 0;
  }
}
// 1️⃣ sortedForChart: main sorted array
const sortedForChart = useMemo(() => {
  let data = [...campaignKeywordAnalysis];

  // Default sort → metric DESC
  if (!tableSorting.length) {
    return data.sort((a, b) => getKeywordMetric(b) - getKeywordMetric(a)).slice(0, 15);
  }

  const { id, desc } = tableSorting[0];

  data.sort((a, b) => {
    const aVal = getSortValue(a, id);
    const bVal = getSortValue(b, id);
    return desc ? bVal - aVal : aVal - bVal;
  });

  return data.slice(0, 15);
}, [campaignKeywordAnalysis, tableSorting, keywordType]);


// 2️⃣ sortedKeywordAnalysis just points to sortedForChart
const sortedKeywordAnalysis = useMemo(() => sortedForChart, [sortedForChart]);


const keywordAnalysisColumns = useMemo(() => [
  {
    accessorKey: "name",
    header: "Keyword",
    id: "name",
    size:20,
    Cell: ({ row }) => (
      <span
        className="text-primary fw-bold pointer_cls"
        onClick={() =>
          loadResponsesByKeyword({
            keywordId: row.original.id,
            keyword: row.original.name,
          })
        }
      >
        {row.original.name}
      </span>
    )
  },

  {
    accessorKey: keywordType === 2 ? "responseCount" : "count",
    id: "metric",
    header: keywordType === 2 ? "Unique Count" : "Total Count",
    size:20,
    Cell: ({ row }) => (
      <span className="fw-semibold">
        {getKeywordMetric(row.original)}
      </span>
    )
  },

  /* ===== Sentiment Columns ===== */

  {
  id: "positive",
  header: "Positive",
  size: 20,

  accessorFn: row => getSortValue(row, "positive"),
  sortingFn: "basic",
  Cell: ({ row }) => <span className="fw-semibold" style={{ color: "#2ecc71" }}>{getSortValue(row.original, "positive")}</span>
},


  {
  id: "neutral",
  header: "Neutral",
  size: 20,

    accessorFn: row => getSortValue(row, "neutral"),
    sortingFn: "basic",
    Cell: ({ row }) => <span className="fw-semibold" style={{ color: "#f1c40f" }}>{getSortValue(row.original, "neutral")}</span>
},


  {
  id: "negative",
  header: "Negative",
  size: 20,

    accessorFn: row => getSortValue(row, "negative"),
    sortingFn: "basic",
    Cell: ({ row }) => <span className="fw-semibold" style={{ color: "#e74c3c" }}>{getSortValue(row.original, "negative")}</span>
},


  /* ===== Action Column ===== */

  {
    id: "delete",
    header: "Action",
    size: 50,
    Cell: ({ row }) => {
      const status = rowActionStatus[row.original.id];

      return (
        <>
          <div className="d-flex align-items-center gap-4">
            <button
              className="btn btn-sm btn-link text-danger p-0"
              disabled={status?.loading}
              title="Delete Keyword"
              onClick={() =>
                deleteKeywordFromCampaign(row.original.id)
              }
            >
              {status?.loading ? (
                <CircularProgress size={16} />
              ) : (
                <i className="fa fa-trash" />
              )}
            </button>

            <button
              className="btn btn-sm btn-link text-primary p-0"
              title="Merge Keyword"
              onClick={() => {
                setMergePopupData({
                  oldKeyword: row.original,
                  campaignId: selectedCampaignForReport?.value,
                });
                setMergePopupOpen(true);
              }}
            >
              <i className="fa fa-code-branch" />
            </button>
          </div>

          <div>
            {status?.success && (
              <span className="text-success f-11 mt-1">
                {status.success}
              </span>
            )}
            {status?.error && (
              <span className="text-danger f-11 mt-1">
                {status.error}
              </span>
            )}
          </div>
        </>
      );
    }
  }

], [
  keywordType, deletingKeywordId,selectedCampaignForReport,rowActionStatus,campaignKeywordAnalysis
]);


const keywordBarChartOptions = useMemo(() => ({
  chart: {
    type: "bar",
    height: 650
  },

  title: { text: "" },

  xAxis: {
    categories: sortedForChart.map(k => k.name),
    title: { text: "Keywords" }
  },

  yAxis: {
    min: 0,
    allowDecimals: false,
    title: { text: "Count" },
    stackLabels: {
      enabled: true,
      style: { fontWeight: "bold" }
    }
  },

  legend: {
    align: "center",
    verticalAlign: "bottom"
  },

 tooltip: {
  shared: true,
  useHTML: true,
  formatter: function () {
    const category = this.points?.[0]?.point?.category || "";

    let tooltip = `<b>${category}</b><br/>`;

    this.points.forEach(p => {
      // `p.y` is already from your series
      // find the original percentage from your JSON if needed
      const keyword = sortedForChart.find(k => k.name === category);
      const sentiment = keyword?.sentiments?.find(s => s.name === p.series.name);
      const percent = sentiment?.percentage?.toFixed(2) || 0;

      tooltip += `
        <span style="color:${p.color}">\u25CF</span>
        ${p.series.name}: <b>${p.y}</b> (${percent}%)
        <br/>
      `;
    });

    const keyword = sortedForChart.find(k => k.name === category);
    const total = keyword?.total || 0;

    tooltip += `<hr style="margin:4px 0"/><b>Total: ${total}</b>`;

    return tooltip;
  }
}

,

  plotOptions: {
    bar: {
      stacking: "normal",
      borderRadius: 4,
      dataLabels: {
        enabled: true
      }
    }
  },

  series: [
  {
    name: "Positive",
    color: SENTIMENT_COLORS.Positive,
    data: sortedForChart.map(k => {
      const s = k.sentiments?.find(x => x.name === "Positive");
      return keywordType === 2 ? s?.responseCount || 0 : s?.count || 0;
    })
  },
  {
    name: "Neutral",
    color: SENTIMENT_COLORS.Neutral,
    data: sortedForChart.map(k => {
      const s = k.sentiments?.find(x => x.name === "Neutral");
      return keywordType === 2 ? s?.responseCount || 0 : s?.count || 0;
    })
  },
  {
    name: "Negative",
    color: SENTIMENT_COLORS.Negative,
    data: sortedForChart.map(k => {
      const s = k.sentiments?.find(x => x.name === "Negative");
      return keywordType === 2 ? s?.responseCount || 0 : s?.count || 0;
    })
  }
]
,

  credits: { enabled: false }

}), [keywordType,sortedForChart]);





const loadResponsesByKeyword = async ({ keywordId, keyword }) => {
    setKeywordPopupTitle(keyword);
    setKeywordPopupOpen(true);
    setKeywordPopupLoading(true);
    setKeywordPopupError("");
    setKeywordPopupData([]);
    setSelectedResponseIds([]);
    setSelectMode("");

    try {
     
      const api =
        keywordType === 2
          ? "/Report/getMobileResponseDetailsByKeyword"
          : "/Report/getMobileSentenceResponseDetailsByKeyword";

      const res = await getAxiosPostCall(api, {
        "campaignId": selectedCampaignForReport.value,
        "keywordId" : keywordId,
        "sentimentList" : selectedSentiments,
        "tagList" : selectedTags
      });

      setKeywordPopupData(res || []);
    } catch {
      setKeywordPopupError("Failed to load keyword responses");
    } finally {
      setKeywordPopupLoading(false);
    }
  };


  const copyText = async (text, rowId) => {
  try {
    await navigator.clipboard.writeText(text);
    setCopiedRowId(rowId);

    setTimeout(() => {
     // setCopiedRowId(null);
    }, 1500);
  } catch (err) {
    console.error("Copy failed", err);
  }
};
  
const escapeRegex = (t = "") => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const highlightKeyword = (text = "", keyword = "") => {
    if (!text || !keyword) return text;

    const safeText = String(text).normalize("NFC");
    const safeKeyword = String(keyword).trim().normalize("NFC");

    return safeText.split(new RegExp(`(${escapeRegex(safeKeyword)})`, "giu"))
      .map((part, i) =>
        part.toLowerCase() === safeKeyword.toLowerCase()
          ? <span key={i} className="highlighted">{part}</span>
          : part
      );
  };


const renderBadges = (items = [], color = "secondary") => {
  if (!Array.isArray(items) || items.length === 0) return "-";
console.log("item.count",items)
  return (
    <div className="d-flex flex-wrap gap-1">
      {items.map((item, index) => (
        <span
          key={item.id ?? index}
          className={`badge bg-${color}`}
          style={{
              fontSize: "11px",
              padding: "5px 8px",
            }}
        >
          {
            typeof item.count == "undefined" ?
            (item.name)
            :
            (  <>{item.name} - <b>{item.count}</b></>)
          }
        
        </span>
      ))}
    </div>
  );
};

const renderSentimentBadges = (sentiments = []) => {
  if (!Array.isArray(sentiments) || sentiments.length === 0) return "-";

  return (
    <div className="d-flex flex-wrap gap-1">
      {sentiments.map((item, index) => {
        const bgColor = SENTIMENT_COLORS[item.name] || "#6c757d";

        return (
          <span
            key={item.id ?? index}
            className="badge"
            style={{
              backgroundColor: bgColor,
              color: "#fff",
              fontSize: "12px",
              padding: "5px 8px",
            }}
          >
            {item.name} - <b>{item.count}</b>
          </span>
        );
      })}
    </div>
  );
};


const keywordResponseColumns = useMemo(() => {
  const columns = [];

  /* ================= CHECKBOX COLUMN (ONLY FOR keywordType === 2) ================= */
  if (keywordType === 2) {
    const allIds = keywordPopupData.map(r => r.mobileResponseId);

    const allSelected =
      allIds.length > 0 &&
      allIds.every(id => selectedResponseIds.includes(id));

    columns.push({
      id: "select",
      size: 40,
      enableSorting: false,
      enableColumnFilter: false,
      accessorFn: () => "",
      header: (
        <input
          type="checkbox"
          checked={allSelected}
          onChange={(e) => {
            setSelectedResponseIds(
              e.target.checked ? allIds : []
            );
          }}
        />
      ),
      Cell: ({ row }) => {
        const id = row.original.mobileResponseId;
        return (
          <input
            type="checkbox"
            checked={selectedResponseIds.includes(id)}
            onChange={() => {
              setSelectedResponseIds(prev =>
                prev.includes(id)
                  ? prev.filter(x => x !== id)
                  : [...prev, id]
              );
            }}
          />
        );
      }
    });
  }

  /* ================= OTHER COLUMNS ================= */
  columns.push(
    {
      accessorKey: "mobileNo",
      header: "Mobile No",
      id: "mobileNo",
      size: 10
    },
    {
      accessorKey: "audioPath",
      header: "Audio Clip",
      id: "audioPath",
      Cell: ({ row }) =>
        row.original.audioPath ? (
          <AudioPlayerCellForReports filePath={row.original.audioPath} mobile={row.original.mobileNo} />
        ) : (
          "-"
        ),
    },
    {
      accessorKey: "keywords",
      header: "Keywords",
      id: "keywords",
      size: 30,
      Cell: ({ row }) =>
        renderBadges(row.original.keywords, "info"),
    },
    
    {
      accessorKey: "sentiments",
      header: "Sentiments",
      id: "sentiments",
      size: 30,
      Cell: ({ row }) =>
        renderSentimentBadges(row.original.sentiments),
    },
    {
        accessorKey: "textPath",
        header: "Response Text",
        id: "textPath",
        size: 600,
        Cell: ({ cell, row }) => {
          const text = cell.getValue();
          if (!text) return "-";

          const rowId = row.original.mobileResponseId;

          return (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 8,
                alignItems: "flex-start",
              }}
            >
              {/* Highlighted text */}
              <div style={{ flex: 1 }}>
                {highlightKeyword(text, keywordPopupTitle)}
              </div>

              {/* Copy icon */}
              <ClickAwayListener onClickAway={() => setCopiedRowId(null)}>
               <Tooltip
                  title={copiedRowId === rowId ? "Copied!" : "Copy"}
                  open={copiedRowId === rowId || undefined}
                  arrow
                  placement="top"
                >

                  <ContentCopyIcon
                    fontSize="small"
                    sx={{
                      cursor: "pointer",
                      color:
                        copiedRowId === rowId ? "#198754" : "#6c757d",
                      "&:hover": { color: "#000" },
                      fontSize: "14px",
                      mt: "2px",
                    }}
                    onClick={() => copyText(text, rowId)}
                  />
                </Tooltip>
              </ClickAwayListener>
            </div>
          );
        },
      }

  );

  return columns;
}, [
  keywordType,                 // ✅ IMPORTANT
  keywordPopupData,
  selectedResponseIds,
  keywordPopupTitle,copiedRowId
]);


const contentKeywordColumns = useMemo(() => [
  {
  accessorKey: "keyword",
  header: "Keyword",
  Cell: ({ row }) => {
    const key = row.original.keyword;
    const isLoading = rowExcludeLoading[key];
    const statusMsg = rowExcludeStatus[key];

    return (
      <div>
        <div className="d-flex align-items-center gap-2">
          <span>{key}</span>

          {isLoading ? (
            <span className="spinner-border spinner-border-sm text-danger" />
          ) : (
            <i
              className="fa-solid fa-circle-xmark text-danger pointer f-14"
              title="Add this keyword to Exclude list"
              onClick={(e) => {
                e.stopPropagation();
                excludeKeyword(row.original);
              }}
            />
          )}
          
        </div>

        {statusMsg && (
          <small
            className={`fw-semibold ${
              statusMsg.includes("Failed") ? "text-danger" : "text-success"
            }`}
          >
            {statusMsg}
          </small>
        )}
      </div>
    );
  }
},
  {
    accessorKey: "responseCnt",
    header: "Response Count"
  },
  {
    accessorKey: "contentCnt",
    header: "Content Count"
  },
  {
    header: "Action",
    Cell: ({ row }) => {
      const { keywordId, responseCnt, contentCnt, keyword } = row.original;
      const isLoading = rowLoading[keyword];
      const statusMsg = rowStatus[keyword];

      return (
        <>
          {!keywordId || keywordId === 0 ? (
            <button
              className="btn btn-sm btn-primary f-12"
              disabled={isLoading}
              onClick={() => createKeyword(row.original)}
            >
              {isLoading ? (
                <span className="spinner-border spinner-border-sm" />
              ) : (
                "Create"
              )}
            </button>
          ) : keywordId > 0 && responseCnt !== contentCnt ? (
            <button
              className="btn btn-sm btn-warning f-12"
              disabled={isLoading}
              onClick={() => updateKeyword(row.original)}
            >
              {isLoading ? (
                <span className="spinner-border spinner-border-sm" />
              ) : (
                "Update"
              )}
            </button>
          ) : (
            <span className="text-muted">—</span>
          )}

          {statusMsg && (
            <div>
              <small className="text-success fw-semibold">{statusMsg}</small>
            </div>
          )}
        </>
      );
    }
  }
], [
  selectedCampaignForReport,
  rowLoading,
  rowStatus,
  rowExcludeLoading
]);


const excludeKeyword = async (row) => {
  const key = row.keyword;

  setRowExcludeLoading(prev => ({ ...prev, [key]: true }));
  setRowExcludeStatus(prev => ({ ...prev, [key]: null }));

  try {
    const res = await getAxiosPostCall(
      "/Campaign/saveExclueKeywords",
      { keyword: key }
    );

    if (res?.status === "Success") {
      setRowExcludeStatus(prev => ({
        ...prev,
        [key]: "Keyword added to exclude list"
      }));

      // remove row after short delay
      setTimeout(() => {
        setContentKeywordAnalysis(prev =>
          prev.filter(r => r.keyword !== key)
        );
      }, 1200);

    } else {
      setRowExcludeStatus(prev => ({
        ...prev,
        [key]: res?.message || "Failed to exclude keyword"
      }));
    }

  } catch (err) {
    console.error(err);
    setRowExcludeStatus(prev => ({
      ...prev,
      [key]: "Failed to exclude keyword"
    }));
  } finally {
    setRowExcludeLoading(prev => ({ ...prev, [key]: false }));
  }
};



const createKeyword = async (row) => {
  const key = row.keyword;

  setRowLoading(prev => ({ ...prev, [key]: true }));
  setRowStatus(prev => ({ ...prev, [key]: null }));

  try {
    const res = await getAxiosPostCall(
      "/Report/createKeywordForACampaignResponse",
      {
        campaignId: selectedCampaignForReport?.value,
        keyword: row.keyword
      }
    );

    if (res?.status == "Success") {
      setRowStatus(prev => ({
        ...prev,
        [key]: "Keyword created successfully"
      }));

      

      await refreshSingleKeywordRow(selectedCampaignForReport?.value, key);
      clearRowStatusAfterDelay(key);

    } else {
      setRowStatus(prev => ({
        ...prev,
        [key]: res?.message || "Failed to create keyword"
      }));
    }

  } catch (err) {
    console.error(err);
    setRowStatus(prev => ({
      ...prev,
      [key]: "Failed to create keyword"
    }));
  } finally {
    setRowLoading(prev => ({ ...prev, [key]: false }));
  }
};


const updateKeyword = async (row) => {
  const key = row.keyword;

  setRowLoading(prev => ({ ...prev, [key]: true }));
  setRowStatus(prev => ({ ...prev, [key]: null }));

  try {
    const res = await getAxiosPostCall(
      "/Report/updateKeywordCountForACampaignResponse",
      {
        campaignId: selectedCampaignForReport?.value,
        keyword: row.keyword,
        keywordId: row.keywordId
      }
    );

    if (res?.status === "Success") {

      setRowStatus(prev => ({
        ...prev,
        [key]: "Keyword updated successfully"
      }));

      await refreshSingleKeywordRow(selectedCampaignForReport?.value, key);
      clearRowStatusAfterDelay(key);

    } else {
      // ✅ graceful handling
      setRowStatus(prev => ({
        ...prev,
        [key]: res?.message || "Update failed"
      }));
    }

  } catch (err) {
    console.error("Update keyword error:", err);

    setRowStatus(prev => ({
      ...prev,
      [key]: "Failed to update keyword"
    }));
  } finally {
    setRowLoading(prev => ({ ...prev, [key]: false }));
  }
};

const clearRowStatusAfterDelay = (key, delay = 3000) => {
    if (rowStatusTimers.current[key]) {
      clearTimeout(rowStatusTimers.current[key]);
    }

    rowStatusTimers.current[key] = setTimeout(() => {
      setRowStatus(prev => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
      delete rowStatusTimers.current[key];
    }, delay);
  };

  const refreshSingleKeywordRow = async (campaignId, keyword) => {
    const res = await getAxiosPostCall(
      "/Report/getContentCountForACampaign",
      { campaignId }
    );

    if (!Array.isArray(res)) return;

    const updatedRow = res.find(r => r.keyword.trim() == keyword.trim());
    if (!updatedRow) return;

    console.log("updatedRow",updatedRow)

    setContentKeywordAnalysis(prev =>
      prev.map(row =>
        row.keyword.trim() == keyword.trim() ? { ...row, ...updatedRow } : row
      )
    );

    loadCampaignReportRefresh(campaignId)
  };


  const loadCampaignReportRefresh = async (campaign) => {

   console.log("ref",campaign)
   const filters = getFilters();
   
  try {
    const [
      //resDetails,
      keywordData,
    ] = await Promise.all([
      //getAxiosPostCall("/Report/getCampaignResponsesDetailsForACampaign", { campaignId: campaign }),
      getAxiosPostCall("/Report/getKeywordsCountForACampaign", { campaignId: campaign,...filters }),   // S8
    ]);

    setCampaignKeywordAnalysis(keywordData || []);

    
  } catch {
    //setError("Failed to load campaign report");
  } finally {
    //setLoading(false);
  }
};



const deleteKeywordFromCampaign = async (keywordId) => {
  setRowActionStatus(prev => ({
    ...prev,
    [keywordId]: { loading: true, success: null, error: null }
  }));

  try {
    const response = await getAxiosPostCall(
      "/Report/deleteKeywordsFromACampaign",
      {
        campaignId: selectedCampaignForReport?.value,
        keywordId
      }
    );

    if (response?.status !== "Success") {
      throw new Error("Delete failed");
    }

    // show success first
    setRowActionStatus(prev => ({
      ...prev,
      [keywordId]: {
        loading: false,
        success: "deleted",
        error: null
      }
    }));

    // remove row after small delay (UX friendly)
    setTimeout(() => {
      setCampaignKeywordAnalysis(prev =>
        prev.filter(item => item.id !== keywordId)
      );

      setRowActionStatus(prev => ({
      ...prev,
      [keywordId]: {
        loading: false,
        success: "",
        error: null
      }
    }));

    }, 800);

  } catch (error) {
    setRowActionStatus(prev => ({
      ...prev,
      [keywordId]: {
        loading: false,
        success: null,
        error: "Failed to delete keyword"
      }
    }));
  }
};


const handleCloseSummary = () => {
  setReportBuildType("");
};

useLayoutEffect(() => {
 if (reportBuildType == "report2") {
      reportBuildTypeRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  }
}, [reportBuildType]);



  /* ================= RENDER ================= */
  return (
    
    <div className="container-fluid">

      {/* ================= HEADER ================= */}
      <div
        className="row align-items-center mb-4"
        style={{
          background: "#ffffff",
          borderRadius: "12px",
          padding: "14px 18px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.06)"
        }}
      >
        {/* LABEL */}
        <div className="col-auto pe-3">
          <label className="f-12 fw-semibold text-uppercase text-muted mb-0">
            Active Campaign :
          </label>
        </div>

        {/* SMALL WIDTH SELECT */}
        <div className="col-auto" style={{ width: "320px" }}>
          <Select
            placeholder="Select Campaign"
            options={campaignList}
            value={selectedCampaignForReport}
            onChange={(selectedOption) => {
              setSelectedCampaignForReport(selectedOption);
              loadCampaignReport(selectedOption);
              setSelectedSentiments([]);
              setSelectedTags([]);
              setSelectedResponseIds([]);
              setSelectMode("");
              localStorage.setItem(
                "selectedCampaign",
                JSON.stringify({
                  value: selectedOption.value,
                  label: selectedOption.label
                })
              );
            }}
            menuPortalTarget={document.body}
            menuPosition="fixed"
            styles={{
              menuPortal: (base) => ({ ...base, zIndex: 9999 }),
              control: (base) => ({
                ...base,
                minHeight: "35px",
                borderRadius: "10px",
                boxShadow: "none",
                borderColor: "#e5e7eb",
                fontSize:"14px"
              })
            }}
          />
        </div>

        {/* SMALL GAP */}
        <div className="col-auto ps-2">
          <button
            className="btn btn-sm btn_custom color_white border-0 px-4"
            style={{
              height: "35px",
              borderRadius: "10px"
            }}
            onClick={getCampaignWiseReportsCls}
          >
            Submit
          </button>
        </div>
      </div>


      {error && <Alert severity="error" className="mb-3">{error}</Alert>}
      {loading && <div className="text-center"><CircularProgress /></div>}

      {!loading && selectedCampaignForReport && (
        <>
          {/*<div className="row mb-3">
            <div className="col-sm-12">
              <h6 className="text-uppercase fw-bold mb-3 mt-3 f-18 text-center"><span className="color_green">{selectedCampaignForReport.label}</span> Wise Analysis </h6>
            </div>
          </div>*/}

          {/* ================= SUMMARY CARDS ================= */}
          <div className="row mb-4">
            {/* ================= LEFT SIDE ================= */}
            <div className="col-lg-6">
              <div className="campaign-voice-section">
                <h6 className="section-title">
                  <i className="fa-solid fa-wave-square me-2"></i>
                  Campaign Voice
                </h6>

                <div className="voice-card">

                  {/* Header */}
                  <div className="voice-header">
                    <span className="featured-badge">
                      FEATURED VOICE
                    </span>
                    <i className="fa-solid fa-microphone voice-icon"></i>
                  </div>

                  {/* Content */}
                  <p className="voice-text">
                    {selectedCampaignForReport.label}
                  </p>

                  {/* 🔥 REAL AUDIO COMPONENT */}
                  <div className="voice-audio-wrapper">
                    {audioUrl ? (
                      <AudioPlayerCell filePath={audioUrl} />
                    ) : null}
                  </div>

                  {/* Footer */}
                  
                </div>
              </div>
            </div>



            {/* ================= RIGHT SIDE (YOUR EXISTING CODE) ================= */}
            <div className="col-lg-6">

              <div className="row">
                  <div className="col-sm-6 mt-5">
                      <div className="crm-card">
                          <span className="title">Total Mobile Numbers</span>

                          <div className="card-body crm-card-body">
                            <div className="left">
                              <div className="icon icon-blue">
                                <i className="fa-solid fa-user-plus"></i>
                              </div>
                              <div>
                                <h3>{totalMobiles}</h3>
                              </div>
                            </div>

                            <div className="right">
                             <div className="icon-wrapper purple">
                                <div className="icon-inner"><i className="fa-solid fa-mobile-screen-button"></i></div>
                              </div>
                            </div>
                          </div>
                        </div>
                  </div>
                  <div className="col-sm-6 mt-5">
                      <div className="crm-card">
                          <span className="title">Total Responses</span>

                          <div className="card-body crm-card-body">
                            <div className="left">
                              <div className="icon icon-purple">
                                <i className="fa-solid fa-user-check"></i>
                              </div>
                              <div>
                                <h3>{totalResponses}</h3>
                              </div>
                            </div>

                            <div className="right">
                              <div className="icon-wrapper blue">
                              <div className="icon-inner"><i className="fa-solid fa-reply"></i></div>
                            </div>
                            </div>
                          </div>
                        </div>
                  </div>
              </div>
            </div>

          </div>


          {/* ================= BALANCE BLUE CARD ================= */}
          {
            campaignSentimentAnalysis.length>1 ?
            (
               <div className="row mb-4">
                <div className="col-12">
                  <div className="">
                    <h6 className="section-title">
                      Sentiment Distribution
                    </h6>
                    <div className="row align-items-center">



                          <div className="col-md-8">
                              <div className="sentiment-list">

                                {campaignSentimentAnalysis
                                  .filter(s => s.name !== "All")
                                  .map((item, i) => {

                                    const isActive = selectedSentiments.includes(item.id);

                                    const statusClass =
                                      item.name === "Positive"
                                        ? "positive"
                                        : item.name === "Neutral"
                                        ? "neutral"
                                        : "negative";

                                    const iconClass =
                                      item.name === "Positive"
                                        ? "fa-thumbs-up"
                                        : item.name === "Neutral"
                                        ? "fa-minus"
                                        : "fa-thumbs-down";

                                    const totalCount = campaignSentimentAnalysis
                                      .filter(s => s.name !== "All")
                                      .reduce((sum, s) => sum + s.count, 0);

                                    const percentage =
                                      totalCount > 0 ? ((item.count / totalCount) * 100).toFixed(1) : 0;

                                    return (
                                      <div
                                        key={i}
                                        className={`sentiment-row ${statusClass} ${isActive ? "active-sentiment" : ""}`}
                                        onClick={() => toggleSentiment(item)}
                                      >
                                        {/* Header */}
                                        <div className="d-flex justify-content-between align-items-center mb-1">

                                          <div className="d-flex align-items-center gap-2">
                                            <i
                                              className={`fa-solid ${iconClass}`}
                                              style={{ color: SENTIMENT_COLORS[item.name] }}
                                            />
                                            <div>
                                              <div className="fw-semibold">{item.name}</div>
                                              <small className="text-muted">
                                                Sentiment count: {item.count} · Unique Responses: {item.typeId}
                                              </small>
                                            </div>
                                          </div>

                                          {/* Checkbox (unchanged logic) */}
                                          <input
                                            type="checkbox"
                                            checked={isActive}
                                            readOnly
                                            className="form-check-input"
                                            onClick={(e) => e.stopPropagation()}
                                          />
                                        </div>

                                        {/* Progress bar */}
                                        <div className="progress sentiment-progress">
                                          <div
                                            className={`progress-bar ${statusClass}`}
                                            style={{ width: `${percentage}%` }}
                                          />
                                        </div>
                                      </div>
                                    );
                                  })}
                              </div>
                            </div>





                        <div className="col-md-4">
                          <div className="card">
                                <HighchartsReact
                                highcharts={Highcharts}
                                options={sentimentPieChartOptions}
                              />
                          </div>
                          
                        </div>

                    </div>

                  </div>
                </div>
              </div>
            )
            :
            ("")
          }
         

           {tagsloadingForResponses && tagsResponses.length>0 ? (
                    /* 🔄 CENTER LOADER */
                    <div
                      className="d-flex justify-content-center align-items-center"
                      style={{ minHeight: "300px" }} ref={sentimentRef}
                    >
                      <CircularProgress size={40} />
                    </div>
                  ) : (

                     <div className="row">
                      <div className="col-sm-5 mb-3" ref={tagsTableRef}>
                          {tagsResponses.length > 0 ? (

                            <ReusableTable
                              title="Tags"
                              columns={tagsAnalysisColumns}
                              data={tagsResponses}
                              hideExport
                            />

                        ) : (""
                        )}
                      </div>
                      <div className="col-sm-7 mb-3">
                          {tagsResponses.length > 0 && (
                              <HighchartsReact
                                highcharts={Highcharts}
                                options={{
                                  chart: {
                                    type: "column",
                                    height: tagsChartHeight || 200,
                                    spacing: [10, 10, 10, 10]
                                  },
                                  title: { text: "" },
                                  xAxis: {
                                    categories: top15Tags.map(r => r.name), // e.g., ["Jan", "Feb", ...]
                                    lineWidth: 0,          // remove x-axis line
                                    tickLength: 0,         // remove ticks
                                    labels: { style: { fontSize: "12px", color: "#a0a5b9" } }
                                  },
                                  yAxis: {
                                    min: 0,
                                    title: { text: "" },
                                    gridLineWidth: 0,       // remove horizontal grid lines
                                    labels: { enabled: false }
                                  },
                                  tooltip: { enabled: true },
                                  plotOptions: {
                                    column: {
                                      borderRadiusTopLeft: 20,
                                      borderRadiusTopRight: 20,
                                      borderRadiusBottomLeft: 20,
                                      borderRadiusBottomRight: 20,
                                      color: "#5b8ff9",
                                      borderWidth: 0,
                                      pointPadding: 0.2,
                                      groupPadding: 0.1,
                                      dataLabels: {
                                        enabled: true,
                                        inside: false,
                                        format: "{y}",
                                        style: { fontSize: "12px", fontWeight: "bold", color: "#3b3b3b" }
                                      }
                                    }
                                  },
                                  series: [
                                    {
                                      name: "Count",
                                      data: top15Tags.filter(item=>item.count>1).map(r => r.count) // e.g., [1760, 2360, 4210, ...]
                                    }
                                  ],
                                  credits: { enabled: false },
                                  legend: { enabled: false }
                                }}
                              />


                            )}
                      </div>
                    </div>
                  )
            }
         

            
          

          {tagPopupOpen && (
            <>
            <div className="assign-tag-overlay">
              <div className="assign-tag-card">
                <TagAssignModal
                  open={tagPopupOpen}
                  onClose={() => setTagPopupOpen(false)}
                  availableTags={availableTags}
                  loading={tagPopupLoading}
                  error={tagPopupError}
                  selectedTag={selectedTag}
                  setSelectedTag={setSelectedTag}
                  newTagName={newTagName}
                  setNewTagName={setNewTagName}
                  onSave={assignTag}
                  saving={tagSavingLoading}
                  keywordType={keywordType}
                />
              </div>
            </div>
            
            </>
          )}

          {/* ================= ANALYSIS MODAL ================= */}
          {showModal && (
            <>
              <AnalysisModal
                  open={showModal}
                  title={modalTitle}
                  loading={modalLoading}
                  data={modalData}
                  columns={modalColumns}
                  text={modalText}
                  onClose={closeModal}
                />
            </>
          )}

          {!loadingForResponses && selectedCampaignForReport && (
          <div className="row" ref={tagsRef}>
            <div className="col-sm-12 mt-4">
              <div className="card">
              <div className="card-header bg-white table-title d-flex justify-content-between align-items-center">

                {/* LEFT TITLE */}
                <span className="fw-bold">
                  KEYWORD ANALYSIS
                </span>

                {/* RIGHT FILTER SECTION */}
                <div className="d-flex align-items-center gap-3">

                  {/* TOTAL / UNIQUE */}
                  <div className="d-flex align-items-center gap-3">
                    {[
                      { id: 1, name: 'TOTAL KEYWORDS' },
                      { id: 2, name: 'UNIQUE RESPONSES'}
                    ].map(type => (
                      <label
                        key={type.id}
                        className="d-flex align-items-center gap-1 f-12 pointer_def_cls"
                      >
                        <input
                          type="checkbox"
                          checked={keywordType == type.id}
                          onChange={() => setKeywordType(type.id)}
                        />
                        {type.name}
                      </label>
                    ))}
                  </div>

                  {/* VERTICAL DIVIDER 
                  <span className="mx-2 text-muted">|</span>*/}

                 

                </div>
              </div>


                <div className="card-body">
                    {keywordLoading ? (
                      // 🔄 MUI LOADING
                      <div className="d-flex justify-content-center align-items-center py-5">
                        <CircularProgress size={40} /> {/* medium size */}
                      </div>
                    ) : campaignKeywordAnalysis.length > 0 ? (
                      <>
                      <div className="row">
                          <div className="col-sm-12">
                            <HighchartsReact
                                highcharts={Highcharts}
                                options={keywordPackedBubbleOptions}
                              />
                          </div>
                      </div>

                        <div className="row">
                          <div className="col-sm-7 mt-1">
                            <ReusableTable
                                columns={keywordAnalysisColumns}
                                data={sortedKeywordAnalysis}   // ✅ FIX
                                state={{ sorting: tableSorting }}
                                onSortingChange={setTableSorting}
                                handleExportExcel={() =>
                                  handleExportExcel(
                                    sortedKeywordAnalysis,
                                    keywordAnalysisColumns,
                                    "Keywords"
                                  )
                                }
                              />

                          </div>

                          <div className="col-sm-5 mt-1">
                            <HighchartsReact
                              highcharts={Highcharts}
                              options={keywordBarChartOptions}
                                immutable={true} // forces full rerender
                            />
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="text-center text-muted py-4">
                        No Data Available
                      </div>
                    )}

                  </div>

              </div>
            </div>
          </div>
          )}
         

         {keywordPopupOpen && (
            <>
           <KeywordResponsesModal
              open={keywordPopupOpen}
              title={keywordPopupTitle}
              loading={keywordPopupLoading}
              error={keywordPopupError}
              data={keywordPopupData}
              columns={keywordResponseColumns}
              selectedResponseIds={selectedResponseIds}
              assignTagBtnLoading={assignTagBtnLoading}
              assignTagBtnError={assignTagBtnError}
              deleteStatus={deleteStatus}
              onAssignTags={() => openTagPopup("")}
              onClose={() => setKeywordPopupOpen(false)}
            />

            </>
      )}


      {mergePopupOpen && (
            <>
              <MergeKeywordModal
                    open={mergePopupOpen}
                    mergePopupData={mergePopupData}
                    campaignKeywordAnalysis={campaignKeywordAnalysis}
                    mergeTargetKeywordId={mergeTargetKeywordId}
                    setMergeTargetKeywordId={setMergeTargetKeywordId}
                    mergeLoading={mergeLoading}
                    onClose={() => {
                      setMergePopupOpen(false);
                      setMergeTargetKeywordId(null);
                    }}
                    onMerge={mergeKeywords}
                  />

            </>
          )}

      
         {!loadingForResponses && attributes.length > 0 && (
            <div className="card attribute-card mt-4">

              <div className="card-header bg-white table-title">
                <h6 className="mb-0 fw-bold text-uppercase">
                  Attribute Wise Report
                </h6>
              </div>

              <div className="card-body">

                {/* ATTRIBUTE TABS */}
                <div className="d-flex justify-content-center gap-3 flex-wrap">
                  {attributes.map((attr) => {
                    const isActive = activeAttribute?.id === attr.id;

                    return (
                      <div
                        key={attr.id}
                        className={`attribute-tab compact ${isActive ? "active" : ""}`}
                        onClick={() => setActiveAttribute(attr)}
                      >
                        <i className="fa-solid fa-layer-group attribute-icon"></i>
                        <span className="attribute-label">{attr.name}</span>
                      </div>
                    );
                  })}
                </div>

                {/* REPORT */}
                {activeAttribute && (
                  <div className="mt-3">
                    <h6 className="fw-bold mb-3">
                      {activeAttribute.name}
                    </h6>
                    
                    <AttributeWiseReportContainer
                      campaignId={selectedCampaignForReport?.value}
                      attributeId={activeAttribute.id}
                      tagsIds={getFilters()?.tagList}
                      sentimentIds={getFilters()?.sentimentList}
                    />
                  </div>
                )}

              </div>
            </div>
          )}

      

           {/* ================= RESPONSE TABLE ================= */}
            {selectedCampaignForReport && (

              <div className="row">
                <div className="col-sm-12 mt-3">

                  {loadingForResponses ? (
                    /* 🔄 CENTER LOADER */
                    <div
                      className="d-flex justify-content-center align-items-center"
                      style={{ minHeight: "300px" }}
                    >
                      <CircularProgress size={40} />
                    </div>
                  ) : (
                    /* 📊 TABLE */
                    <>
                    
                   <ResponseTableNew
                      responses={responses}
                      selectedResponseIds={selectedResponseIds}
                      setSelectedResponseIds={setSelectedResponseIds}
                      renderBadgesForTaags={renderBadgesForTaags}
                      openTagPopup={openTagPopup}
                      rowLoadingTags={rowLoadingTags}
                      rowStatusTags={rowStatusTags}
                      loadKeywordsByResponse={loadKeywordsByResponse}
                      loadSentimentsByResponse={loadSentimentsByResponse}
                      deleteLoading={deleteLoading}
                      deleteSelectedResponses={deleteSelectedResponses}
                      deleteStatus={deleteStatus}
                      assignTagBtnLoading={assignTagBtnLoading}
                      assignTagBtnError={assignTagBtnError}
                      setSelectMode={setSelectMode}
                      selectMode={selectMode}
                      setSummaryTexts={setSummaryTexts}
                      setOpenSummary={setOpenSummary}
                      setReportBuildType={setReportBuildType}
                    />
                    {
                      reportBuildType == "report1" ?
                      (
                        <SummaryModal
                          open={openSummary}
                          onClose={() => setOpenSummary(false)}
                          texts={summaryTexts}
                        />
                      )
                      :
                      (
                        ""
                      )
                    }
                    

                    <div ref={reportBuildTypeRef}>
                      {reportBuildType == "report2" && (
                        <SummaryModalAI
                          texts={summaryTexts}
                          onClose={handleCloseSummary}
                        />
                      )}
                    </div>


                    </>
                  )}

                </div>
              </div>
            )}


          {/* ================= TEXT MODAL ================= */}
          {showTextModal && (
            <>
             <ResponseTextModal
                open={showTextModal}
                text={fullText}
                onClose={() => setShowTextModal(false)}
              />
            </>
          )}

          {contentKeywordAnalysis.length > 0 && (
        <div className="row">
          <div className="col-sm-12 mt-4 mb-4">

            {/* COLLAPSE HEADER */}
            <div
              className="card"
            >
              <div
                className="card-header d-flex justify-content-between align-items-center cursor-pointer bg-white table-title"
                data-bs-toggle="collapse"
                data-bs-target="#contentKeywordCollapse"
                aria-expanded="false"
                aria-controls="contentKeywordCollapse"
                style={{ cursor: "pointer" }}
              >
                <span className="fw-bold">
                  Keywords From Content Analysis
                </span>

                {/* Arrow Icon */}
                <i className="fa-solid fa-chevron-down"></i>
              </div>

              {/* COLLAPSED BODY */}
              <div
                id="contentKeywordCollapse"
                className="collapse"   // ✅ collapsed by default
              >
                <div className="card-body">
                  <ReusableTable
                    title="Content"
                    columns={contentKeywordColumns}
                    data={contentKeywordAnalysis}
                     handleExportExcel={() =>
                        handleExportExcel(contentKeywordAnalysis, contentKeywordColumns,"Keywords_From_Content")
                      }
                  />
                </div>
              </div>
            </div>

          </div>
        </div>
      )}



        </>
      )}


    </div>
  );
}
