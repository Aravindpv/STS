import React, { useEffect, useMemo, useRef, useState } from "react";
import moment from "moment";
import * as XLSX from "xlsx";
import { useAxiosGetCall } from "../../APICallRequest";
import ReusableTable from "../../ReusableTable";
import CircularProgress from "@mui/material/CircularProgress";
import "../AllCampaigns/_allCampaign.css";

export default function CreateAudioSection() {
  const { getAxiosPostCall } = useAxiosGetCall();

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [showCreateAudioModal, setShowCreateAudioModal] = useState(false);
  const [newAudioName, setNewAudioName] = useState("");
  const [audioFile, setAudioFile] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitMessage, setSubmitMessage] = useState(null);
  const [submitError, setSubmitError] = useState(null);

  /* -----------------------------
      FETCH AUDIO FILES
  ------------------------------*/
  useEffect(() => {
    getAllAudioFiles();
  }, []);

  const getAllAudioFiles = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAxiosPostCall("Campaign/getAllAudioFiles", {});
      setData(Array.isArray(response) ? response : []);
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
      setData([]);
    } finally {
      setLoading(false);
    }
  };


  /* ---------------- AUDIO PLAYER CELL ---------------- */
  const AudioPlayerCell = ({ filePath }) => {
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

  const onTimeUpdate = () => {
    setCurrent(audioRef.current.currentTime);
  };

  const onLoaded = () => {
    setDuration(audioRef.current.duration);
  };

  const format = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(
      Math.floor(s % 60)
    ).padStart(2, "0")}`;

  return (
    <div className="d-flex align-items-center gap-2">
      {/* Play / Pause */}
      <i
        className={`fa-solid ${playing ? "fa-pause" : "fa-play"}`}
        style={{ cursor: "pointer" }}
        onClick={togglePlay}
      />

      {/* Progress */}
      <input
        type="range"
        min="0"
        max={duration || 0}
        value={current}
        onChange={(e) => {
          audioRef.current.currentTime = e.target.value;
          setCurrent(e.target.value);
        }}
        style={{ width: "160px" }}
      />

      {/* Time */}
      <span style={{ fontSize: "12px", minWidth: "70px" }}>
        {format(current)} / {format(duration)}
      </span>

      {/* Volume */}
      <i
        className={`fa-solid ${muted ? "fa-volume-xmark" : "fa-volume-high"}`}
        style={{ cursor: "pointer" }}
        title={muted ? "Unmute" : "Mute"}
        onClick={toggleMute}
      />

      {/* Download */}
      <a href={filePath} download title="Download">
        <i className="fa-solid fa-download" />
      </a>

      {/* Hidden Audio */}
      <audio
        ref={audioRef}
        src={filePath}
        muted={muted}
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onLoaded}
        onEnded={() => setPlaying(false)}
      />
    </div>
  );
};


  /* -----------------------------
      TABLE COLUMNS
  ------------------------------*/
  
  const columns = useMemo(
  () => [
    {
      accessorKey: "audioId",
      header: "Audio ID",
      id: "audioId",
    },
    {
      accessorKey: "audioName",
      header: "Audio Name",
      id: "audioName",
    },
    {
      accessorKey: "filePath",
      header: "Audio Clip",
      id: "filePath",
      Cell: ({ row }) =>
        row.original.filePath ? (
          <AudioPlayerCell filePath={row.original.filePath} />
        ) : (
          "-"
        ),
    },
    {
      accessorKey: "insertedTime",
      header: "Uploaded Time",
      id: "insertedTime",
      Cell: ({ cell }) =>
        cell.getValue()
          ? moment(cell.getValue()).format("DD MMM YYYY, hh:mm A")
          : "-",
    },
    {
      accessorKey: "approvalStatus",
      header: "Status",
      id: "approvalStatus",
      Cell: ({ cell }) => {
        const status = cell.getValue();
        let badgeClass = "badge bg-secondary bages-size";

        if (status === "Approved") badgeClass = "badge bg-success bages-size";
        else if (status === "Pending") badgeClass = "badge bg-warning bages-size";
        else if (status === "Created") badgeClass = "badge bg-warning bages-size";
        else if (status === "Failed") badgeClass = "badge bg-danger bages-size";

        return status ? <span className={badgeClass}>{status}</span> : "-";
      },
    },
  ],
  []
);


  /* -----------------------------
      EXPORT TO EXCEL
  ------------------------------*/
  const handleExportExcel = (dataFormate) => {
    const formattedData = dataFormate.map((row) => ({
      "Audio Name": row.audioName ?? "-",
      "Uploaded Time": row.insertedTime
        ? moment(row.insertedTime).format("DD MMM YYYY, hh:mm A")
        : "-",
      Status: row.approvalStatus ?? "-",
    }));

    const worksheet = XLSX.utils.json_to_sheet(formattedData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Audio Data");
    XLSX.writeFile(workbook, "Audio_Details.xlsx");
  };

  /* -----------------------------
      CREATE AUDIO
  ------------------------------*/
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedTypes = ["audio/mpeg", "audio/wav", "audio/x-wav"];
    if (!allowedTypes.includes(file.type)) {
      setSubmitError("Only MP3 or WAV files are allowed");
      e.target.value = "";
      return;
    }

    setSubmitError(null);
    setAudioFile(file);
  };

  const convertToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.onerror = reject;
    });

  const saveAudio = async () => {
    if (!newAudioName.trim()) {
      setSubmitError("Audio Name is required");
      return;
    }

    if (!audioFile) {
      setSubmitError("Please upload an audio file");
      return;
    }

    try {
      setSubmitLoading(true);
      setSubmitError(null);

      const base64Str = await convertToBase64(audioFile);

      const payload = {
        audioName: newAudioName.trim(),
        base64Str,
      };

      const response = await getAxiosPostCall(
        "Campaign/saveCampaignAudio",
        payload
      );

      if (response?.status === "Success") {
        setSubmitMessage("Audio uploaded successfully");
        getAllAudioFiles();
        setTimeout(() => {
          setShowCreateAudioModal(false);
          setSubmitMessage(null);
        }, 1200);
      } else {
        setSubmitError(response?.message || "Upload failed");
      }
    } catch (err) {
      console.error(err);
      setSubmitError("Something went wrong. Please try again.");
    } finally {
      setSubmitLoading(false);
    }
  };

  /* -----------------------------
      UI
  ------------------------------*/
  return (
    <section>
      <div className="row">
        <div className="col-sm-12">
          <ReusableTable
            title="Audio Clip Details"
            columns={columns}
            data={data}
            loading={loading}
            handleExportExcel={() => handleExportExcel(data)}
            button={true}
            onclickAction={() => setShowCreateAudioModal(true)}
            columnOrder={[
              "audioId",
              "audioName",
              "filePath",
              "insertedTime",
              "approvalStatus",
            ]}
          />
        </div>
      </div>

      {/* CREATE AUDIO MODAL */}
      {showCreateAudioModal && (
        <>
          <div
            className="modal-backdrop fade show"
            onClick={() => setShowCreateAudioModal(false)}
          />
          <div className="modal fade show d-block">
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h6 className="modal-title">Create Audio</h6>
                  <button
                    className="btn-close"
                    onClick={() => setShowCreateAudioModal(false)}
                  />
                </div>

                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Audio Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={newAudioName}
                      onChange={(e) => setNewAudioName(e.target.value)}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Upload Audio</label>
                    <input
                      type="file"
                      className="form-control"
                      accept=".mp3,.wav"
                      onChange={handleFileChange}
                    />
                  </div>

                  {submitError && (
                    <div className="alert alert-danger">{submitError}</div>
                  )}
                  {submitMessage && (
                    <div className="alert alert-success">{submitMessage}</div>
                  )}
                </div>

                <div className="modal-footer">
                  <button
                    className="btn btn-secondary"
                    onClick={() => setShowCreateAudioModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={saveAudio}
                    disabled={submitLoading}
                  >
                    {submitLoading ? "Uploading..." : "Save Audio"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
