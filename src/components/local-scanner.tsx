"use client";

import { useEffect, useRef, useState } from "react";
import jsQR, { type QRCode } from "jsqr";

type Result = { qr: string; content: string };

function imageResult(source: HTMLCanvasElement, code: QRCode): Result {
  const corners = [code.location.topLeftCorner, code.location.topRightCorner, code.location.bottomLeftCorner, code.location.bottomRightCorner];
  const left = Math.min(...corners.map((p) => p.x));
  const top = Math.min(...corners.map((p) => p.y));
  const right = Math.max(...corners.map((p) => p.x));
  const bottom = Math.max(...corners.map((p) => p.y));
  const margin = Math.ceil(Math.max(right - left, bottom - top) * 0.16);
  const x = Math.max(0, Math.floor(left) - margin);
  const y = Math.max(0, Math.floor(top) - margin);
  const width = Math.min(source.width - x, Math.ceil(right) + margin - x);
  const height = Math.min(source.height - y, Math.ceil(bottom) + margin - y);
  if (!(width > 0 && height > 0)) throw new Error("QR illisible.");
  const out = document.createElement("canvas");
  const ratio = Math.min(1, 640 / Math.max(width, height));
  out.width = Math.max(1, Math.round(width * ratio));
  out.height = Math.max(1, Math.round(height * ratio));
  const context = out.getContext("2d");
  if (!context) throw new Error("Aperçu indisponible.");
  context.imageSmoothingEnabled = false;
  context.drawImage(source, x, y, width, height, 0, 0, out.width, out.height);
  const result = out.toDataURL("image/jpeg", 0.86);
  if (result.length > 290_000) throw new Error("L’image du QR est trop volumineuse.");
  return { qr: result, content: code.data };
}

function readFrame(source: CanvasImageSource, width: number, height: number, canvas: HTMLCanvasElement, max: number) {
  const ratio = Math.min(1, max / Math.max(width, height));
  const w = Math.max(1, Math.round(width * ratio));
  const h = Math.max(1, Math.round(height * ratio));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(source, 0, 0, w, h);
  const frame = ctx.getImageData(0, 0, w, h);
  const code = jsQR(frame.data, w, h, { inversionAttempts: "attemptBoth" });
  return code ? imageResult(canvas, code) : null;
}

export async function readQrFile(file: File) {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 12_000_000) {
    throw new Error("Choisissez une image PNG, JPEG ou WebP de 12 Mo maximum.");
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const result = readFrame(img, img.naturalWidth, img.naturalHeight, document.createElement("canvas"), 1400);
    if (!result) throw new Error("Aucun QR détecté. Essayez une image plus nette ou saisissez l’alias à la main.");
    return result;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function LocalScanner({ onRead }: { onRead: (result: Result) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [message, setMessage] = useState("Autorisez l’accès à la caméra pour scanner.");
  useEffect(() => {
    let stopped = false;
    let stream: MediaStream | undefined;
    let timer: number | undefined;
    const canvas = document.createElement("canvas");
    const view = video.current;
    function stop() {
      stopped = true;
      if (timer !== undefined) window.clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
      if (view) view.srcObject = null;
    }
    function scan() {
      if (stopped || !view) return;
      try {
        if (view.videoWidth && view.videoHeight) {
          const result = readFrame(view, view.videoWidth, view.videoHeight, canvas, 680);
          if (result) {
            stop();
            onRead(result);
            return;
          }
        }
      } catch {
        stop();
        setMessage("Impossible de lire ce QR. Essayez d’importer une photo.");
        return;
      }
      timer = window.setTimeout(scan, 160);
    }
    async function start() {
      try {
        if (!view || !navigator.mediaDevices?.getUserMedia) throw new Error();
        const active = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
        if (stopped) { active.getTracks().forEach((track) => track.stop()); return; }
        stream = active;
        view.srcObject = stream;
        await view.play();
        if (stopped) return;
        setMessage("Centrez le QR dans l’image. Rien n’est envoyé.");
        scan();
      } catch {
        if (!stopped) {
          stop();
          setMessage("Caméra indisponible ou refusée. Importez une photo ou saisissez l’alias.");
        }
      }
    }
    void start();
    return stop;
  }, [onRead]);
  return <div className="pl-camera"><video ref={video} muted playsInline aria-label="Aperçu de la caméra" /><p role="status">{message}</p></div>;
}
