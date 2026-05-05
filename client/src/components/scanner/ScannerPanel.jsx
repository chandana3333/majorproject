import { Camera, ScanSearch, Video, VideoOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Button from "../common/Button";
import Input from "../common/Input";

export default function ScannerPanel({ scanValue, setScanValue, onScan }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraError, setCameraError] = useState("");
  const [cameraActive, setCameraActive] = useState(false);

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError("");

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera API is not available in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch (error) {
      const permissionDenied = error.name === "NotAllowedError" || error.name === "PermissionDeniedError";
      setCameraError(
        permissionDenied
          ? "Camera permission was blocked. Allow camera access in the browser and try again."
          : `Camera could not start: ${error.message}`
      );
    }
  };

  const detectBarcode = async () => {
    if (!("BarcodeDetector" in window) || !videoRef.current) {
      onScan?.();
      return;
    }

    const detector = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "qr_code"] });
    const codes = await detector.detect(videoRef.current);
    if (codes[0]?.rawValue) {
      setScanValue(codes[0].rawValue);
    }
    onScan?.();
  };

  return (
    <div className="glass-panel rounded-[32px] p-6">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-brand-100 p-3 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
          <Camera size={22} />
        </div>
        <div>
          <h3 className="text-xl font-semibold">Product Scanner</h3>
          <p className="text-sm text-slate-500">Scan with your camera or enter a barcode/product label.</p>
        </div>
      </div>
      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 dark:border-slate-800">
        <video ref={videoRef} className="h-56 w-full object-cover" playsInline muted />
      </div>
      {cameraError ? <p className="mt-3 text-sm font-medium text-red-600">{cameraError}</p> : null}
      <div className="mt-5 grid gap-4 md:grid-cols-[1fr_auto_auto]">
        <Input label="Barcode or Product Label" placeholder="Enter barcode or product label" value={scanValue} onChange={(e) => setScanValue(e.target.value)} />
        <Button className="md:self-end" variant="secondary" onClick={cameraActive ? stopCamera : startCamera}>
          {cameraActive ? <VideoOff size={18} className="mr-2" /> : <Video size={18} className="mr-2" />}
          {cameraActive ? "Stop Camera" : "Open Camera"}
        </Button>
        <Button className="md:self-end" onClick={onScan}>
          <ScanSearch size={18} className="mr-2" />
          Scan Product
        </Button>
      </div>
      {cameraActive ? (
        <Button className="mt-4 w-full" onClick={detectBarcode}>
          Detect Barcode
        </Button>
      ) : null}
    </div>
  );
}
