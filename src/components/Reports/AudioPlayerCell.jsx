import React, { useEffect, useRef, useState } from "react";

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

    const onTimeUpdate = () => setCurrent(audioRef.current.currentTime);
    const onLoaded = () => setDuration(audioRef.current.duration);

    const format = (s) =>
      `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

    return (
       
      <div className="d-flex align-items-center gap-2 audio-cell">
        <button className="play-btn" onClick={togglePlay}>
            {playing ? "❚❚" : "▶"}
        </button>
        <input type="range" min="0" max={duration || 0} value={current} onChange={(e) => { audioRef.current.currentTime = e.target.value; setCurrent(e.target.value); }} style={{ width: "460px" }} />
        <span style={{ fontSize: "12px", minWidth: "70px" }}>{format(current)} / {format(duration)}</span>
        <i className={`fa-solid ${muted ? "fa-volume-xmark" : "fa-volume-high"}`} style={{ cursor: "pointer" }} title={muted ? "Unmute" : "Mute"} onClick={toggleMute} />
        <audio ref={audioRef} src={filePath} muted={muted} onTimeUpdate={onTimeUpdate} onLoadedMetadata={onLoaded} onEnded={() => setPlaying(false)} />
      </div>
    );
  };

export default AudioPlayerCell;
