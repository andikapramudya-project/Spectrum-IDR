import { ChangeEvent, DragEvent, useRef, useState } from "react";
import { Link, Loader2, UploadCloud } from "lucide-react";

type AudioUploaderProps = {
  isLoading: boolean;
  notice: string;
  error: string;
  onAudioReady: (file: File) => void;
  onError: (message: string) => void;
  onYoutubeValidated: (url: string) => void;
};

const supportedExtensions = [".mp3", ".wav", ".flac", ".ogg", ".aac", ".m4a"];
const supportedMimeTypes = ["audio/mpeg", "audio/wav", "audio/x-wav", "audio/flac", "audio/ogg", "audio/aac", "audio/mp4"];

function isSupportedAudio(file: File) {
  const lowerName = file.name.toLowerCase();
  return supportedMimeTypes.includes(file.type) || supportedExtensions.some((ext) => lowerName.endsWith(ext));
}

function isValidYoutubeUrl(value: string) {
  try {
    const url = new URL(value);
    return ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"].includes(url.hostname);
  } catch {
    return false;
  }
}

export default function AudioUploader({
  isLoading,
  notice,
  error,
  onAudioReady,
  onError,
  onYoutubeValidated,
}: AudioUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState("");

  const processFile = (file?: File) => {
    if (!file) {
      return;
    }

    if (!isSupportedAudio(file)) {
      onError("Format audio tidak didukung. Gunakan MP3, WAV, FLAC, OGG, atau AAC.");
      return;
    }

    onAudioReady(file);
  };

  const handleFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    processFile(event.target.files?.[0]);
    event.target.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    processFile(event.dataTransfer.files?.[0]);
  };

  const handleYoutubeLoad = () => {
    const normalized = youtubeUrl.trim();
    if (!normalized) {
      onError("Masukkan link YouTube terlebih dahulu.");
      return;
    }

    if (!isValidYoutubeUrl(normalized)) {
      onError("Link YouTube tidak valid. Gunakan URL dari youtube.com atau youtu.be.");
      return;
    }

    onYoutubeValidated(normalized);
  };

  return (
    <div className="flex flex-col gap-4">
      <div
        onDrop={handleDrop}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        className={`grid min-h-64 place-items-center rounded-[1.5rem] border border-dashed p-5 text-center transition ${
          isDragging
            ? "border-cyan-200 bg-cyan-300/12 shadow-neon"
            : "border-slate-500/35 bg-white/[0.035] hover:border-cyan-300/50"
        }`}
      >
        <div className="max-w-xs">
          <div className="mx-auto grid size-16 place-items-center rounded-3xl bg-gradient-to-br from-cyan-300/25 via-violet-400/20 to-emerald-300/20 text-cyan-100 ring-1 ring-cyan-200/20">
            {isLoading ? <Loader2 className="animate-spin" size={28} aria-hidden="true" /> : <UploadCloud size={30} aria-hidden="true" />}
          </div>
          <p className="mt-4 text-base font-medium text-white">Drag & drop file audio</p>
          <p className="mt-2 text-sm leading-6 text-slate-400">Pilih track lokal untuk mengaktifkan visualisasi real-time.</p>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-2xl bg-white px-5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-100"
          >
            Pilih File Audio
          </button>
          <input
            ref={inputRef}
            type="file"
            accept=".mp3,.wav,.flac,.ogg,.aac,.m4a,audio/*"
            className="sr-only"
            onChange={handleFileInput}
          />
        </div>
      </div>

      <div className="rounded-[1.5rem] border border-white/10 bg-black/20 p-4">
        <label htmlFor="youtube-url" className="mb-2 block text-sm font-medium text-slate-200">
          Link media YouTube
        </label>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_6.5rem]">
          <div className="relative">
            <Link className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={17} aria-hidden="true" />
            <input
              id="youtube-url"
              value={youtubeUrl}
              onChange={(event) => setYoutubeUrl(event.target.value)}
              placeholder="https://youtu.be/..."
              className="h-11 w-full rounded-2xl border border-slate-600/45 bg-slate-950/50 pl-10 pr-3 text-sm text-white placeholder:text-slate-500"
            />
          </div>
          <button
            type="button"
            onClick={handleYoutubeLoad}
            className="min-h-11 rounded-2xl bg-cyan-300 px-4 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200"
          >
            Muat
          </button>
        </div>
      </div>

      {(notice || error) && (
        <div
          role={error ? "alert" : "status"}
          className={`rounded-2xl border px-4 py-3 text-sm ${
            error ? "border-rose-300/30 bg-rose-400/10 text-rose-100" : "border-cyan-300/25 bg-cyan-300/10 text-cyan-100"
          }`}
        >
          {error || notice}
        </div>
      )}
    </div>
  );
}
