import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  Camera,
  RotateCcw,
  AlertCircle,
  Loader2,
  Sparkles,
} from 'lucide-react';
import axiosClient from '../api/axiosClient';
import AppShell from '../components/AppShell';
import DisclaimerBanner from '../components/DisclaimerBanner';
import SpotlightCard from '../components/reactbits/SpotlightCard';
import TiltedCard from '../components/reactbits/TiltedCard';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png'];
const SYMPTOM_TAGS = ['Itching', 'Redness', 'Pain / Soreness', 'Dry / Scaly', 'Spreading', 'Swelling'];
const DURATION_OPTIONS = ['Recent (< 1 week)', '1–4 weeks', '1+ month'];

export default function ScanPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('upload'); // 'upload' | 'camera'
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [duration, setDuration] = useState('Recent (< 1 week)');
  const [error, setError] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [stage, setStage] = useState(''); // '' | 'uploading' | 'analyzing'

  const fileInputRef = useRef(null);
  const nativeCameraRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [stopCamera, previewUrl]);

  const selectFile = (candidate) => {
    setError('');
    if (!candidate) return;

    if (!ALLOWED_TYPES.includes(candidate.type)) {
      setError('Only JPG and PNG images are supported.');
      return;
    }
    if (candidate.size > MAX_BYTES) {
      setError('Image must be 5 MB or smaller.');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(candidate);
    setPreviewUrl(URL.createObjectURL(candidate));
  };

  const startCamera = async () => {
    setError('');
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setError(
        'Live in-browser camera preview requires HTTPS (which works automatically on Render). Tap "Open Phone Camera" below to capture a photo directly over local Wi-Fi.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setError(
        'Live camera permission was blocked or unavailable. Tap "Open Phone Camera" below or switch to Upload Photo.'
      );
    }
  };

  const handleModeSwitch = (nextMode) => {
    setError('');
    if (nextMode === mode) return;
    setMode(nextMode);
    if (nextMode === 'upload') {
      stopCamera();
    } else if (!file && window.isSecureContext && navigator.mediaDevices?.getUserMedia) {
      startCamera();
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setError('Could not capture photo. Please try again.');
          return;
        }
        const capturedFile = new File([blob], `skin-capture-${Date.now()}.jpg`, {
          type: 'image/jpeg',
        });
        stopCamera();
        selectFile(capturedFile);
      },
      'image/jpeg',
      0.92
    );
  };

  const resetSelection = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl('');
    setError('');
    if (mode === 'camera') {
      startCamera();
    }
  };

  const toggleSymptom = (tag) => {
    setSelectedSymptoms((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async () => {
    if (!file) {
      setError('Please select or capture a skin image first.');
      return;
    }

    setError('');
    setStage('uploading');

    const formData = new FormData();
    formData.append('image', file);
    const contextSummary = [
      selectedSymptoms.length ? `Symptoms: ${selectedSymptoms.join(', ')}` : '',
      duration ? `Duration: ${duration}` : '',
    ]
      .filter(Boolean)
      .join(' | ');
    if (contextSummary) {
      formData.append('symptomsContext', contextSummary);
    }

    const timer = setTimeout(() => {
      setStage((prev) => (prev === 'uploading' ? 'analyzing' : prev));
    }, 1400);

    try {
      const { data } = await axiosClient.post('/scans', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      navigate(`/scans/${data.scan._id}`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'AI service is currently busy. Please try again in a moment.'
      );
    } finally {
      clearTimeout(timer);
      setStage('');
    }
  };

  return (
    <AppShell title="New Skin Scan">
      <div className="stack-lg" style={{ maxWidth: '720px' }}>
        <div className="stack-xs">
          <h1 className="t-title-1">New Skin Scan</h1>
          <p className="t-subhead t-secondary" style={{ margin: 0 }}>
            Use bright, even lighting and focus closely on the area of concern.
          </p>
        </div>

        {/* Apple Segmented Control (segmented-controls.md) */}
        <div>
          <div className="segmented" role="group" aria-label="Image input method">
            <button
              type="button"
              aria-pressed={mode === 'upload'}
              onClick={() => handleModeSwitch('upload')}
            >
              Upload Photo
            </button>
            <button
              type="button"
              aria-pressed={mode === 'camera'}
              onClick={() => handleModeSwitch('camera')}
            >
              Use Camera
            </button>
          </div>
        </div>

        <SpotlightCard>
          <div className="stack-md">
            {error && (
              <div role="alert" className="status-pill status-pill--red" style={{ borderRadius: '12px', padding: '10px 14px' }}>
                <AlertCircle size={16} strokeWidth={2} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {!file && mode === 'upload' && (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  selectFile(e.dataTransfer.files?.[0]);
                }}
                style={{
                  border: '1.5px dashed var(--separator)',
                  borderRadius: '16px',
                  padding: '36px 20px',
                  textAlign: 'center',
                  background: 'var(--bg-2)',
                }}
              >
                <div className="stack-sm" style={{ alignItems: 'center' }}>
                  <UploadCloud size={32} strokeWidth={1.75} style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
                  <p className="t-headline">Drop a skin photo here</p>
                  <p className="t-footnote t-secondary" style={{ margin: 0 }}>
                    JPG or PNG up to 5 MB
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png"
                    className="visually-hidden"
                    style={{ display: 'none' }}
                    onChange={(e) => selectFile(e.target.files?.[0])}
                  />
                  <button
                    type="button"
                    className="btn btn--tinted"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Choose Photo
                  </button>
                </div>
              </div>
            )}

            {!file && mode === 'camera' && (
              <div className="stack-md" style={{ alignItems: 'center' }}>
                <input
                  ref={nativeCameraRef}
                  type="file"
                  accept="image/jpeg,image/png"
                  capture="environment"
                  style={{ display: 'none' }}
                  onChange={(e) => selectFile(e.target.files?.[0])}
                />
                {cameraActive && (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={{
                      width: '100%',
                      maxHeight: '380px',
                      borderRadius: '16px',
                      background: '#000000',
                      objectFit: 'cover',
                    }}
                  />
                )}
                <div className="row-wrap" style={{ justifyContent: 'center' }}>
                  {cameraActive ? (
                    <button type="button" onClick={capturePhoto} className="btn btn--prominent">
                      <Camera size={18} strokeWidth={2} aria-hidden="true" />
                      <span>Capture Photo</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => nativeCameraRef.current?.click()}
                        className="btn btn--prominent"
                      >
                        <Camera size={18} strokeWidth={2} aria-hidden="true" />
                        <span>Open Phone Camera</span>
                      </button>
                      <button type="button" onClick={startCamera} className="btn btn--tinted">
                        <span>Try Live Stream</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}

            {file && previewUrl && (
              <div className="stack-md">
                <TiltedCard
                  imageSrc={previewUrl}
                  altText="Selected skin area preview"
                  captionText={`${file.name} (${(file.size / (1024 * 1024)).toFixed(2)} MB)`}
                />

                {/* Optional Symptom Context Intake */}
                <div
                  className="stack-sm"
                  style={{
                    padding: '14px',
                    borderRadius: '14px',
                    background: 'var(--fill-2)',
                    border: '1px solid var(--separator)',
                  }}
                >
                  <span className="t-footnote" style={{ fontWeight: 600 }}>
                    Optional Symptom Context (improves AI triage accuracy)
                  </span>
                  <div className="row-wrap" style={{ gap: '8px' }}>
                    {SYMPTOM_TAGS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        aria-pressed={selectedSymptoms.includes(tag)}
                        onClick={() => toggleSymptom(tag)}
                        className="condition-chip"
                        style={{ fontSize: '0.8125rem', padding: '6px 12px' }}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                  <div className="row-wrap" style={{ gap: '8px', paddingTop: '4px' }}>
                    <span className="t-caption-1 t-secondary">Duration:</span>
                    <div className="segmented" role="group" aria-label="Symptom duration">
                      {DURATION_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          aria-pressed={duration === opt}
                          onClick={() => setDuration(opt)}
                          style={{ minHeight: '32px', fontSize: '0.8125rem', padding: '0 10px' }}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {stage ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="status-pill status-pill--blue"
                    style={{ padding: '12px 16px', borderRadius: '14px', justifyContent: 'center' }}
                  >
                    <Loader2 size={18} className="spin" aria-hidden="true" />
                    <span>
                      {stage === 'uploading'
                        ? 'Uploading skin image securely…'
                        : 'Analyzing visual patterns with AI…'}
                    </span>
                  </div>
                ) : (
                  <div className="row-wrap">
                    <button type="button" onClick={handleSubmit} className="btn btn--prominent">
                      <Sparkles size={18} strokeWidth={2} aria-hidden="true" />
                      <span>Analyze Skin Image</span>
                    </button>
                    <button type="button" onClick={resetSelection} className="btn btn--tinted">
                      <RotateCcw size={16} strokeWidth={2} aria-hidden="true" />
                      <span>Retake Photo</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </SpotlightCard>

        <DisclaimerBanner compact />
      </div>
    </AppShell>
  );
}
