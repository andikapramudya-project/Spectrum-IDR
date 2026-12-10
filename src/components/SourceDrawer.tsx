import { ChangeEvent, DragEvent, useEffect, useRef, useState } from "react";
import { Music, X } from "lucide-react";

export type Status = { type: "info" | "ok" | "error"; text: string };

type SourceDrawerProps = {
  open: boolean;
  invert: boolean;
  status: Status;
  onClose: () => void;
  onInvertChange: (value: boolean) => void;
  onFile: (file: File) => void;
  onStatus: (status: Status) => void;
};

const supportedExtensions = [".mp3", ".wav", ".flac", ".ogg", ".aac", ".m4a"];

function isSupportedAudio(file: File) {
  const name = file.name.toLowerCase();
  return file.type.startsWith("audio/") || supportedExtensions.some((ext) => name.endsWith(ext));
}

function isYoutubeUrl(value: string) {
  try {
    const url = new URL(value);
    return ["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be"].includes(url.hostname);
  } catch {
    return false;
  }
}

export default function SourceDrawer({
  open,
  invert,
  status,
  onClose,
  onInvertChange,
  onFile,
  onStatus,
}: SourceDrawerProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [url, setUrl] = useState("");

  useEffect(() => {
    if (!open) return undefined;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const pick = (file?: File) => {
    if (!file) return;
    if (!isSupportedAudio(file)) {
      onStatus({ type: "error", text: "Format tidak didukung. Gunakan MP3, WAV, FLAC, OGG, AAC, atau M4A." });
      return;
    }
    onFile(file);
  };

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    pick(event.target.files?.[0]);
    event.target.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    pick(event.dataTransfer.files?.[0]);
  };

  const handleUrl = () => {
    const value = url.trim();
    if (!value) {
      onStatus({ type: "error", text: "Masukkan link terlebih dahulu." });
      return;
    }
    if (!isYoutubeUrl(value)) {
      onStatus({ type: "error", text: "Link tidak valid. Gunakan URL dari youtube.com atau youtu.be." });
      return;
    }
    onStatus({
      type: "info",
      text: "Link valid, tetapi memutar audio YouTube butuh server backend yang tidak tersedia di GitHub Pages. Unggah file audio untuk saat ini.",
    });
  };

  return (
    <>
      <div className={`drawer-overlay${open ? " is-open" : ""}`} onClick={onClose} aria-hidden="true" />
      <aside
        className={`drawer${open ? " is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu sumber audio"
        aria-hidden={!open}
      >
        <div className="drawer-header">
          <h2>Menu</h2>
          <button ref={closeRef} type="button" className="icon-btn" onClick={onClose} aria-label="Tutup menu">
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          <section>
            <h3 className="drawer-title">Visualisasi</h3>
            <label className="checkbox">
              <input type="checkbox" checked={invert} onChange={(e) => onInvertChange(e.target.checked)} />
              <span>Balik horizontal (bass di kanan)</span>
            </label>
          </section>

          <hr className="drawer-divider" />

          <section>
            <h3 className="drawer-title">Sumber audio</h3>
            <label
              className={`upload${dragging ? " is-dragging" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".mp3,.wav,.flac,.ogg,.aac,.m4a,audio/*"
                onChange={handleInput}
              />
              <Music size={26} aria-hidden="true" />
              <span className="upload-main">Pilih atau seret file audio</span>
              <span className="upload-sub">MP3 · WAV · FLAC · OGG · AAC · M4A</span>
            </label>
          </section>

          <div className="drawer-or">atau</div>

          <section>
            <label htmlFor="media-url" className="url-label">
              Link YouTube
            </label>
            <div className="url-row">
              <input
                id="media-url"
                className="url-input"
                type="url"
                inputMode="url"
                placeholder="https://youtu.be/..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleUrl()}
              />
              <button type="button" className="pill-btn" onClick={handleUrl}>
                Muat
              </button>
            </div>
          </section>

          <p className={`status status-${status.type}`} role="status">
            {status.text}
          </p>
        </div>
      </aside>
    </>
  );
}
