import React, { useState, useRef, useMemo,useEffect } from "react";
import * as XLSX from "xlsx";
import { ReactTransliterate } from "react-transliterate";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import {
  Radio,
  RadioGroup,
  FormControlLabel,
  Box,
} from "@mui/material";
import Tooltip from "@mui/material/Tooltip";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import ClickAwayListener from "@mui/material/ClickAwayListener";

const normalizeText = (text = "") =>
  String(text)
    .normalize("NFKD")
    .replace(/[\u200B-\u200D\uFEFF]/g, "") // zero-width chars
    .trim();


/* ================= COMPONENT ================= */
export default function ResponseTableNew({
  responses = [],
  selectedResponseIds = [],
  setSelectedResponseIds,
  renderBadgesForTaags,
  openTagPopup,
  rowLoadingTags = {},
  rowStatusTags = {},
  deleteLoading,
  deleteSelectedResponses,
  deleteStatus,
  assignTagBtnLoading,
  assignTagBtnError,
  setSelectMode,
  selectMode,
  setSummaryTexts,
  setOpenSummary,
  setReportBuildType,
}) {
  /* ================= STATE ================= */
  const [open, setOpen] = useState(false);
  const [fullText, setFullText] = useState("");

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [sortBy, setSortBy] = useState("");
  const [sortDir, setSortDir] = useState("asc");

  const [lang, setLang] = useState("te");
  const [search, setSearch] = useState("");

  const [copiedSentenceId, setCopiedSentenceId] = useState(null);
  


  /* ================= SELECT ================= */
  const allIds = useMemo(
    () => responses.map(r => r.mobileResponseId),
    [responses]
  );

  const allSelected =
    allIds.length > 0 &&
    allIds.every(id => selectedResponseIds.includes(id));

  const toggleSelectAll = (checked) => {
    setSelectedResponseIds(checked ? allIds : []);
    setSelectMode("");
  };

  const toggleRow = (id) => {
    setSelectedResponseIds(prev =>
      prev.includes(id)
        ? prev.filter(x => x !== id)
        : [...prev, id]
    );
  };

  /* ================= SORT (PARENT LEVEL) ================= */
  const sortedResponses = useMemo(() => {
    if (!sortBy) return responses;

    return [...responses].sort((a, b) => {
      let v1 = "", v2 = "";

      if (sortBy === "mobile") {
        v1 = a.mobileNo || "";
        v2 = b.mobileNo || "";
      }

      if (sortBy === "sentiment") {
        v1 = a.sentenseList?.[0]?.sentiment || "";
        v2 = b.sentenseList?.[0]?.sentiment || "";
      }

       if (sortBy === "tags") {
        v1 = a.tags?.length || 0;
        v2 = b.tags?.length || 0;
      }


      if (v1 < v2) return sortDir === "asc" ? -1 : 1;
      if (v1 > v2) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [responses, sortBy, sortDir]);

  
  const filteredResponses = useMemo(() => {
  if (!search) return sortedResponses;

  const normalizedSearch = normalizeText(search);

  return sortedResponses.filter(item => {
    // Telugu search → only sentence text
    if (lang === "te") {
      return item.sentenseList?.some(s =>
        normalizeText(s.sentenseText).includes(normalizedSearch)
      );
    }

    // English search → sentence + mobile + tags + keywords
    return item.sentenseList?.some(s => {
      const sentenceText = normalizeText(s.sentenseText);
      const mobile = normalizeText(item.mobileNo);
      const tags = normalizeText(item.tags?.map(t => t.name).join(" ") || "");
      const keywords = normalizeText(
        s.keywords?.map(k => k.name).join(" ") || ""
      );

      return (
        sentenceText.includes(normalizedSearch) ||
        mobile.includes(normalizedSearch) ||
        tags.includes(normalizedSearch) ||
        keywords.includes(normalizedSearch)
      );
    });
  });
}, [sortedResponses, search, lang]);

const rowsPerPageOptions = useMemo(() => {
  const total = filteredResponses.length;
  const options = [10]; // ✅ default first option

  const step = 50;

  for (let i = step; i < total; i += step) {
    if (i > 10) {
      options.push(i);
    }
  }

  // ✅ Always include ALL (if more than 10 records)
  if (total > 10) {
    options.push(total);
  }

  return options;
}, [filteredResponses.length]);



useEffect(() => {
  setPage(0);
}, [search, lang]);



  /* ================= PAGINATION ================= */
const paginatedResponses = useMemo(() => {
  const start = page * rowsPerPage;
  return filteredResponses.slice(start, start + rowsPerPage);
}, [filteredResponses, page, rowsPerPage]);


/* ================= FLATTEN ONLY CURRENT PAGE ================= */
const paginatedRows = useMemo(() => {
  const rows = [];
  paginatedResponses.forEach(item => {
    item.sentenseList?.forEach((s, index) => {
      rows.push({
        item,
        sentence: s,
        index,
        rowSpan: item.sentenseList.length
      });
    });
  });
  return rows;
}, [paginatedResponses]);

/* ================= TOTAL COUNT ================= */
const totalRows = sortedResponses.length;


  const onSort = (col) => {
    setPage(0);
    if (sortBy === col) {
      setSortDir(prev => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(col);
      setSortDir("asc");
    }
  };


  /* ================= SORT ICON ================= */
  const SortIcon = ({ col }) => {
    if (sortBy !== col) {
      return <i className="fa-solid fa-sort ms-1 text-muted" />;
    }
    return (
      <i
        className={`fa-solid ${
          sortDir === "asc" ? "fa-sort-up" : "fa-sort-down"
        } ms-1`}
      />
    );
  };


  const exportToExcel = () => {
  const wsData = [
    ["Mobile", "Tags", "Sentiment", "Keywords", "Sentence"]
  ];

  const merges = [];

  sortedResponses.forEach(item => {
    const sentences = item.sentenseList || [];
    const startRow = wsData.length;

    sentences.forEach((s, idx) => {
      wsData.push([
        // Mobile (merged)
        idx === 0 ? item.mobileNo || "" : "",

        // Tags (merged)
        idx === 0
          ? item.tags?.map(t => t.name).join(", ") || "No Tag"
          : "",

        // ✅ Sentiment (sentence-wise — NO MERGE)
        s.sentiment || "",

        // Keywords
        s.keywords?.map(k => k.name).join(", ") || "—",

        // Sentence
        s.sentenseText || ""
      ]);
    });

    // ✅ Merge only Mobile & Tags
    if (sentences.length > 1) {
      merges.push(
        {
          s: { r: startRow, c: 0 },
          e: { r: startRow + sentences.length - 1, c: 0 }
        },
        {
          s: { r: startRow, c: 1 },
          e: { r: startRow + sentences.length - 1, c: 1 }
        }
      );
    }
  });

  const ws = XLSX.utils.aoa_to_sheet(wsData);
  ws["!merges"] = merges;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Responses");

  XLSX.writeFile(wb, "responses.xlsx");
};



const visibleIds = useMemo(
  () => paginatedResponses.map(r => r.mobileResponseId),
  [paginatedResponses]
);

const selectVisibleRows = () => {
  setSelectedResponseIds(prev => {
    const set = new Set(prev);
    visibleIds.forEach(id => set.add(id));
    return Array.from(set);
  });
};

const deselectVisibleRows = () => {
  setSelectedResponseIds([]);
};


  /* ================= AUDIO PLAYER ================= */
  const AudioPlayerCellForReports = ({ filePath,mobile }) => {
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

     const format = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(
      Math.floor(s % 60)
    ).padStart(2, "0")}`;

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
          style={{ width: 140 }}
        />
      
          <span style={{ fontSize: "12px", minWidth: "70px" }}>
            {format(current)}&nbsp;/&nbsp;{format(duration)}
          </span>
        <i
          className={`fa-solid ${muted ? "fa-volume-xmark" : "fa-volume-high"}`}
          onClick={() => {
            audioRef.current.muted = !muted;
            setMuted(!muted);
          }}
          style={{ cursor: "pointer" }}
        />
        <audio
          ref={audioRef}
          src={filePath}
          muted={muted}
          onTimeUpdate={() => setCurrent(audioRef.current.currentTime)}
          onLoadedMetadata={() => setDuration(audioRef.current.duration)}
          onEnded={() => setPlaying(false)}
        />
        

        <i
          className="fa-solid fa-download"
          style={{ cursor: "pointer" }}
          title="Download audio"
          onClick={() =>
            forceDownloadAudio(
              filePath,
              `${mobile}_response-audio-${Date.now()}.mp3`
            )
          }
        />


      </div>
    );
  };

  const forceDownloadAudio = async (url, fileName = "audio.mp3") => {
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


  /* ================= MODAL ================= */
  const openModal = (text) => {
    setFullText(text);
    setOpen(true);
  };

  const combinedText = useMemo(() => {
  const sourceResponses =
    selectedResponseIds.length > 0
      ? responses.filter(r =>
          selectedResponseIds.includes(r.mobileResponseId)
        )
      : responses; // ✅ fallback to ALL

  return sourceResponses.flatMap(r =>
    r.sentenseList?.map(s => s.sentenseText).filter(Boolean) || []
  );
}, [responses, selectedResponseIds]);



const combinedTextWithDot = useMemo(() => {
  const sourceResponses =
    selectedResponseIds.length > 0
      ? responses.filter(r =>
          selectedResponseIds.includes(r.mobileResponseId)
        )
      : responses;

  return sourceResponses
    .flatMap(r =>
      r.sentenseList?.map(s =>
        s.sentenseText?.trim().replace(/\.+$/, "")
      ) || []
    )
    .filter(Boolean)
    .join(".");
}, [responses, selectedResponseIds]);



const copySentence = async (text, id) => {
  try {
    await navigator.clipboard.writeText(text);
    setCopiedSentenceId(id);

    // reset tooltip after 1.5s
    setTimeout(() => {
      setCopiedSentenceId(null);
    }, 1500);
  } catch (err) {
    console.error("Copy failed", err);
  }
};
/*
const selectedResponse = useMemo(() => {
  if (selectedResponseIds.length !== 1) return null;
  return responses.find(
    r => r.mobileResponseId === selectedResponseIds[0]
  );
}, [selectedResponseIds, responses]);


const shareAudioOnWhatsApp = (mobile, audioUrl) => {
  const message = `
Mobile: ${mobile}
Audio File:
${audioUrl}
  `.trim();

  const encodedMessage = encodeURIComponent(message);

  // WhatsApp Web + Mobile compatible
  const whatsappUrl = `https://wa.me/?text=${encodedMessage}`;

  window.open(whatsappUrl, "_blank");
};
*/

  /* ================= RENDER ================= */
  return (
    <div className="card shadow-sm m-3">
      {/* ===== HEADER ===== */}
     <div
        className="card-header bg-white"
        style={{
          padding: "10px 16px",
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}
      >

     <div style={{ display: "flex", alignItems: "center", gap: 12 }}>

       <strong style={{ fontSize: 14 }}>RESPONSE DETAILS</strong>

       {selectedResponseIds.length > 0 && (
          <>
            <button
              className="btn btn-sm btn-danger"
              onClick={deleteSelectedResponses}
              disabled={deleteLoading}
            >
              Delete ({selectedResponseIds.length})
            </button>

            <button
              className="btn btn-sm btn-success"
              onClick={() => openTagPopup("")}
              disabled={assignTagBtnLoading}
            >
              {assignTagBtnLoading && (
                <span className="spinner-border spinner-border-sm me-1" />
              )}
              Assign Tags ({selectedResponseIds.length})
            </button>

             {/*<button
                className="btn btn-sm btn-success"
                onClick={() =>
                  shareAudioOnWhatsApp(
                    selectedResponse.mobileNo,
                    selectedResponse.filePath
                  )
                }
              >
                <i className="fa-brands fa-whatsapp me-1" />
                Share Audio
              </button>*/}
          </>
        )}

        {assignTagBtnError && (
          <span className="text-danger">{assignTagBtnError}</span>
        )}
        {deleteStatus && (
          <span className="text-success">{deleteStatus}</span>
        )}

        <RadioGroup
            row
            value={selectMode}
            onChange={(e) => {
              const value = e.target.value;
              setSelectMode(value);

              if (value === "select") {
                selectVisibleRows();
              }

              if (value === "deselect") {
                deselectVisibleRows();
              }
            }}
          >
            <FormControlLabel
              value="select"
              control={<Radio size="small" />}
              label="SELECT ALL"
              sx={{
                "& .MuiFormControlLabel-label": {
                  fontSize: "11px",
                  fontWeight: 600,
                },
              }}
            />

            <FormControlLabel
              value="deselect"
              control={<Radio size="small" />}
              label="DE-SELECT ALL"
              sx={{
                "& .MuiFormControlLabel-label": {
                  fontSize: "11px",
                  fontWeight: 600,
                },
              }}
            />
          </RadioGroup>




     </div>

      <div style={{ flex: 1 }} />
           <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
               <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                  }}
                >
                  {/* Language Toggle */}
                  <RadioGroup
                    row
                    value={lang}
                    onChange={(e) => {
                      setLang(e.target.value);
                      setSearch("");
                    }}
                  >
                    <FormControlLabel value="te"sx={{
                      "& .MuiFormControlLabel-label": {
                        fontSize: "11px",
                        fontWeight: 600,
                      },
                    }} control={<Radio size="small" />} label="తెలుగు" />
                    <FormControlLabel value="en" 
                      sx={{
                        "& .MuiFormControlLabel-label": {
                          fontSize: "11px",
                          fontWeight: 600,
                        },
                      }}
                    control={<Radio size="small" />} label="English" />
                  </RadioGroup>

                  {/* Search Input */}
                  {lang === "te" ? (
                    <ReactTransliterate
                      value={search}
                      onChangeText={setSearch}
                      lang="te"
                      placeholder="Type English → తెలుగు"
                      style={{
                        minWidth: 260,
                        padding: "6px 10px",
                        borderRadius: 6,
                        border: "1px solid #ccc",
                        fontSize: "14px",
                      }}
                    />
                  ) : (
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search English"
                      style={{
                        minWidth: 260,
                        padding: "6px 10px",
                        borderRadius: 6,
                        border: "1px solid #ccc",
                        fontSize: "14px",
                      }}
                    />
                  )}

                  {/* Export Button */}
                  <button
                    onClick={exportToExcel}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center", // ✅ fix typo: fex-end → center
                      padding: "6px 10px",
                      borderRadius: "6px",
                      border: "1px solid #16a34a",
                      background: "#ecfdf5",
                      color: "#166534",
                      cursor: "pointer",
                      height: 36,
                    }}
                  >
                    <FileDownloadIcon sx={{ fontSize: 18 }} />
                  </button>

                  <button
                    className="btn btn-primary f-12"
                    onClick={() => {
                      setReportBuildType("report1")
                      setSummaryTexts(combinedText); // ✅ SEND NEW ARRAY
                      setOpenSummary(true);          // ✅ FORCE OPEN
                    }}
                  >
                    Report-1
                  </button>
                  <button
                    className="btn btn-primary f-12"
                    onClick={() => {
                      console.log("combinedTextWithDot",combinedText)
                      setReportBuildType("");
                      setTimeout(() => setReportBuildType("report2"), 1000);

                      setSummaryTexts(combinedText); // ✅ SEND NEW ARRAY
                    }}
                  >
                    AI Report
                  </button>

                
                </Box>

          </div>
      </div>

      {/* ===== TABLE ===== */}
      <div className="table-responsive">
        <table className="table table-striped table-hover table-bordered mb-0 table_padding">
            {/* COLUMN WIDTHS */}
            <colgroup>
              <col style={{ width: "40px" }} />
              <col style={{ width: "120px" }} />
              <col style={{ width: "200px" }} />
              <col style={{ width: "220px" }} />
              <col style={{ width: "120px" }} />
              <col style={{ width: "200px" }} />
              <col style={{ width: "500px" }} />
            </colgroup>
          <thead className="table-light">
            <tr>
              <th>
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e) => toggleSelectAll(e.target.checked)}
                />
              </th>

              <th>
                <span
                  className="cursor-pointer d-inline-flex align-items-center"
                  onClick={() => onSort("mobile")}
                >
                  Mobile <SortIcon col="mobile" />
                </span>
              </th>

              <th>Audio</th>
               <th onClick={() => onSort("tags")} className="cursor-pointer">
                Tags <SortIcon col="tags" />
              </th>


              <th>
                <span
                  className="cursor-pointer d-inline-flex align-items-center"
                  onClick={() => onSort("sentiment")}
                >
                  Sentiment <SortIcon col="sentiment" />
                </span>
              </th>

              <th>Keywords</th>
              <th>Sentence</th>
            </tr>
          </thead>

          <tbody>
            {paginatedRows.map(({ item, sentence, index, rowSpan }) => {
              const rowId = item.mobileResponseId;
              const tags = item.tags || [];
              const hasTags = tags.length > 0;

              return (
                <tr key={sentence.sentenseId}>
                  {index === 0 && (
                    <>
                      <td rowSpan={rowSpan}>
                        <input
                          type="checkbox"
                          checked={selectedResponseIds.includes(rowId)}
                          onChange={() => toggleRow(rowId)}
                        />
                      </td>

                      <td rowSpan={rowSpan}>{item.mobileNo}</td>

                      <td rowSpan={rowSpan}>
                        <AudioPlayerCellForReports filePath={item.filePath}  mobile={item.mobileNo}/>
                      </td>

                      {/* ===== TAGS COLUMN (FIXED) ===== */}
                      <td rowSpan={rowSpan}>
                        <div className="w-100">
                          {hasTags ? (
                            <div className="d-flex align-items-start">
                              <div className="d-flex flex-wrap gap-1">
                                {renderBadgesForTaags(tags, rowId)}
                              </div>

                              <div className="ms-auto">
                                <button
                                  className="btn btn-sm btn-outline-success"
                                  style={{ fontSize: 11, whiteSpace: "nowrap" }}
                                  onClick={() => openTagPopup(rowId)}
                                >
                                  <i className="fa-solid fa-circle-plus me-1" />
                                  Add Tag
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              className="btn btn-sm btn-outline-success"
                              style={{ fontSize: 11 }}
                              onClick={() => openTagPopup(rowId)}
                            >
                              <i className="fa-solid fa-circle-plus me-1" />
                              Add Tag
                            </button>
                          )}

                          {rowLoadingTags[rowId] && (
                            <div className="spinner-border spinner-border-sm ms-2 mt-1" />
                          )}

                          {rowStatusTags[rowId] && (
                            <div className="text-success small mt-1">
                              {rowStatusTags[rowId]}
                            </div>
                          )}
                        </div>
                      </td>
                    </>
                  )}

                  <td style={sentimentStyle(sentence.sentiment)}>
                    {sentence.sentiment}
                  </td>

                  <td>
                    {sentence.keywords?.length
                      ? sentence.keywords
                          .map(k => `${k.name}-${k.count}`)
                          .join(", ")
                      : "—"}
                  </td>

                  <td style={{ textAlign: "left", position: "relative" }}>
                    <div className="d-flex align-items-start justify-content-between gap-2">
                      
                      {/* Sentence text */}
                      <div>
                        {sentence.sentenseText?.slice(0, 200)}
                        {sentence.sentenseText?.length > 200 && (
                          <span
                            className="text-primary ms-1 cursor-pointer"
                            onClick={() => openModal(sentence.sentenseText)}
                          >
                            ...more
                          </span>
                        )}
                      </div>

                      {/* Copy icon */}
                      {sentence.sentenseText && (
                        <ClickAwayListener onClickAway={() => setCopiedSentenceId(null)}>
                          <Tooltip
                            title={
                              copiedSentenceId === sentence.sentenseId
                                ? "Copied!"
                                : "Copy sentence"
                            }
                            arrow
                            placement="top"
                          >
                            <ContentCopyIcon
                              fontSize="small"
                              sx={{
                                cursor: "pointer",
                                color:
                                  copiedSentenceId === sentence.sentenseId
                                    ? "#198754"
                                    : "#6c757d",
                                "&:hover": { color: "#000" },
                                mt: "2px",
                                fontSize:"13px"
                              }}
                              onClick={() =>
                                copySentence(sentence.sentenseText, sentence.sentenseId)
                              }
                            />
                          </Tooltip>
                        </ClickAwayListener>
                      )}

                    </div>
                  </td>

                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ===== PAGINATION ===== */}
      <div className="d-flex justify-content-end align-items-center gap-3 p-2 border-top">
        <span>Rows per page</span>

        <select
          className="form-select form-select-sm"
          style={{ width: 90 }}
          value={rowsPerPage}
          onChange={(e) => {
            setRowsPerPage(Number(e.target.value));
            setPage(0);
          }}
        >
          {rowsPerPageOptions.map(opt => (
            <option key={opt} value={opt}>
              {opt === filteredResponses.length ? "All" : opt}
            </option>
          ))}
        </select>


        <span>
          {page * rowsPerPage + 1}–
          {Math.min((page + 1) * rowsPerPage, totalRows)} of {totalRows}
        </span>

        <button
          className="btn btn-sm btn-light"
          disabled={page === 0}
          onClick={() => setPage(p => p - 1)}
        >
          ‹
        </button>

        <button
          className="btn btn-sm btn-light"
          disabled={(page + 1) * rowsPerPage >= totalRows}
          onClick={() => setPage(p => p + 1)}
        >
          ›
        </button>
      </div>

      {/* ===== MODAL ===== */}
      {open && (
        <div style={styles.backdrop} onClick={() => setOpen(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.header}>Full Sentence</div>
            <div style={styles.body}>{fullText}</div>
            <div style={styles.footer}>
              <button
                className="btn btn-secondary"
                onClick={() => setOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= HELPERS ================= */
const sentimentStyle = (s) => ({
  fontWeight: 600,
  color: s === "Negative" ? "#dc2626" : "#16a34a"
});

const styles = {
  backdrop: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000
  },
  modal: {
    background: "#fff",
    width: "60%",
    maxHeight: "70vh",
    borderRadius: 8,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column"
  },
  header: { padding: 12, fontWeight: 600 },
  body: { padding: 16, overflowY: "auto" },
  footer: { padding: 12, textAlign: "right" }
};
