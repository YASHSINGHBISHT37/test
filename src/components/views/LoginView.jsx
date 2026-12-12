/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  FileUp,
  Info,
  Loader2,
  Lock,
  RefreshCw,
} from 'lucide-react';
import { decodeEnrollmentNumber } from '../../data/ipuEngine';
import { parseGgsipuResultPdf } from '../../utils/pdfResultParser';

function sha256BytesFallback(inputBytes) {
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));

  const bitLen = inputBytes.length * 8;
  const paddedLen = Math.ceil((inputBytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(inputBytes);
  padded[inputBytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  outView.setUint32(0, h0, false);
  outView.setUint32(4, h1, false);
  outView.setUint32(8, h2, false);
  outView.setUint32(12, h3, false);
  outView.setUint32(16, h4, false);
  outView.setUint32(20, h5, false);
  outView.setUint32(24, h6, false);
  outView.setUint32(28, h7, false);
  return out;
}

async function computeGgsipuPasswordHash(password, captcha) {
  const raw = new TextEncoder().encode(password + captcha);
  let bytes;
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof crypto.subtle.digest === 'function') {
    const digest = await crypto.subtle.digest('SHA-256', raw);
    bytes = new Uint8Array(digest);
  } else {
    bytes = sha256BytesFallback(raw);
  }
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

const SUBMIT_STEPS = [
  'Hashing credentials locally (SHA-256)',
  'Connecting to examweb.ggsipu.ac.in',
  'Extracting semester records',
  'Matching official GGSIPU credits',
];

export function LoginView({
  onLiveStudentFetched,
  onPdfStudentsImported,
  onOpenLegal,
}) {
  const [enrollmentNo, setEnrollmentNo] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordTip, setShowPasswordTip] = useState(false);
  const [captchaInput, setCaptchaInput] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(true);

  const [captcha, setCaptcha] = useState({
    sessionId: '',
    captchaImage: '',
    loading: true,
    error: null,
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitStep, setSubmitStep] = useState(0);
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(null);

  const [pdfParsing, setPdfParsing] = useState(false);
  const [pdfDragging, setPdfDragging] = useState(false);
  const [pdfMessage, setPdfMessage] = useState(null);
  const fileInputRef = useRef(null);
  const captchaInputRef = useRef(null);

  const loadCaptcha = useCallback(async (focusAfter = false) => {
    setCaptcha((prev) => ({ ...prev, loading: true, error: null }));
    setCaptchaInput('');
    try {
      const res = await fetch('/api/ipu/captcha', { cache: 'no-store' });
      const data = await res.json();
      const img = data.captchaImage || data.imageDataUrl;
      if (!res.ok || !data.sessionId || !img) {
        throw new Error(
          data.error || 'Could not load captcha from examweb.ggsipu.ac.in'
        );
      }
      setCaptcha({
        sessionId: data.sessionId,
        captchaImage: img,
        loading: false,
        error: null,
      });
      if (focusAfter) {
        requestAnimationFrame(() => captchaInputRef.current?.focus());
      }
    } catch (err) {
      setCaptcha({
        sessionId: '',
        captchaImage: '',
        loading: false,
        error:
          err instanceof Error
            ? err.message
            : 'Unable to reach examweb.ggsipu.ac.in right now.',
      });
    }
  }, []);

  useEffect(() => {
    void loadCaptcha(false);
  }, [loadCaptcha]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        void loadCaptcha(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [loadCaptcha]);

  useEffect(() => {
    if (!submitting) {
      setSubmitStep(0);
      return;
    }
    const timers = [
      setTimeout(() => setSubmitStep(1), 350),
      setTimeout(() => setSubmitStep(2), 1400),
      setTimeout(() => setSubmitStep(3), 2600),
    ];
    return () => timers.forEach(clearTimeout);
  }, [submitting]);

  const decodedEnrollment = useMemo(() => {
    const clean = enrollmentNo.replace(/\D/g, '');
    return clean.length >= 6 ? decodeEnrollmentNumber(clean) : null;
  }, [enrollmentNo]);

  const handlePortalSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(null);

    const cleanEnrollment = enrollmentNo.trim();
    if (!/^[a-zA-Z0-9_-]{4,24}$/.test(cleanEnrollment)) {
      setSubmitError('Enter your valid 11-digit GGSIPU Enrollment Number.');
      return;
    }
    if (!password.trim()) {
      setSubmitError('Enter your GGSIPU portal password.');
      return;
    }
    if (!captchaInput.trim() || !captcha.sessionId) {
      setSubmitError('Enter the captcha code shown in the image.');
      return;
    }
    if (!acceptedTerms) {
      setSubmitError(
        'Please accept the Terms of Service & Privacy Policy to continue.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const hashedPassword = await computeGgsipuPasswordHash(
        password,
        captchaInput.trim()
      );
      const res = await fetch('/api/ipu/fetch-result', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: captcha.sessionId,
          username: cleanEnrollment,
          hashedPassword,
          captcha: captchaInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.student) {
        throw new Error(
          data.error || 'Failed to fetch result from examweb.ggsipu.ac.in.'
        );
      }
      setSubmitSuccess(
        `Fetched ${data.student.name} and automatically listed on the Leaderboard.`
      );
      onLiveStudentFetched(data.student);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unexpected error communicating with examweb.ggsipu.ac.in.'
      );
      void loadCaptcha(true);
    } finally {
      setSubmitting(false);
    }
  };

  const processPdfFile = async (file) => {
    if (!file) return;
    setPdfParsing(true);
    setPdfMessage(null);
    try {
      const result = await parseGgsipuResultPdf(file);
      if (result.students.length === 0) {
        setPdfMessage({
          type: 'error',
          text: 'No GGSIPU enrollment records were detected in this PDF. Upload an official text-based GGSIPU result sheet.',
        });
      } else {
        setPdfMessage({
          type: 'success',
          text: `Extracted ${result.students.length} student record${
            result.students.length > 1 ? 's' : ''
          } from ${result.pagesScanned} pages.`,
        });
        onPdfStudentsImported(result.students);
      }
    } catch (err) {
      setPdfMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not read this PDF file.',
      });
    } finally {
      setPdfParsing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    await processPdfFile(file);
  };

  const handlePdfDrop = async (e) => {
    e.preventDefault();
    setPdfDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file && file.type === 'application/pdf') {
      await processPdfFile(file);
    } else if (file) {
      setPdfMessage({
        type: 'error',
        text: 'Please drop a valid .pdf GGSIPU result sheet.',
      });
    }
  };

  return (
    <div className="mx-auto max-w-[1440px]">
      <div className="grid min-h-[calc(100vh-132px)] grid-cols-1 lg:grid-cols-12 lg:divide-x lg:divide-[var(--t-border)]">
        {/* Left 7 Columns — Open Cyber-Editorial Stage inspired by high-contrast dark precision */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="signal-grid-canvas flex flex-col justify-between px-5 py-10 sm:px-8 lg:col-span-7 lg:px-12 lg:py-14"
        >
          <div>
            <p className="font-mono text-[11px] tracking-[0.04em] text-[var(--t-accent)]">
              Guru Gobind Singh Indraprastha University · Direct Portal Relay
            </p>
            <h1 className="mt-4 max-w-2xl font-display text-[36px] leading-[1.06] font-bold tracking-[-0.03em] text-[var(--t-masthead)] sm:text-[50px] lg:text-[56px]">
              Decode every GGSIPU semester{' '}
              <span className="text-[var(--t-accent)]">in seconds.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-[1.7] text-[var(--t-text-secondary)]">
              Fetch official marks straight from{' '}
              <span className="font-mono text-[13px] text-[var(--t-masthead)]">
                examweb.ggsipu.ac.in
              </span>
              , verify credit-weighted SGPA &amp; CGPA, simulate What-If grade
              jumps, and benchmark against classmates on the live cohort
              leaderboard.
            </p>

            {/* Precision 3-Step Workflow Strip (Fetch · Analyze · Compare) */}
            <div className="mt-8 grid grid-cols-1 divide-y divide-[var(--t-border)] border-y border-[var(--t-border)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="py-4 sm:pr-5">
                <p className="font-mono text-[11px] text-[var(--t-accent)]">
                  01. Fetch
                </p>
                <p className="mt-1 text-[13px] font-semibold text-[var(--t-masthead)]">
                  Direct Portal or PDF
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-[var(--t-text-muted)]">
                  Client-side SHA-256 relay or instant local PDF extraction.
                </p>
              </div>
              <div className="py-4 sm:px-5">
                <p className="font-mono text-[11px] text-[var(--t-accent)]">
                  02. Analyze
                </p>
                <p className="mt-1 text-[13px] font-semibold text-[var(--t-masthead)]">
                  Verified Credits &amp; What-If
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-[var(--t-text-muted)]">
                  Accurate subject credits, grade distributions, and target sliders.
                </p>
              </div>
              <div className="py-4 sm:pl-5">
                <p className="font-mono text-[11px] text-[var(--t-accent)]">
                  03. Compare
                </p>
                <p className="mt-1 text-[13px] font-semibold text-[var(--t-masthead)]">
                  Cohort Rank &amp; Syllabus
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-[var(--t-text-muted)]">
                  Side-by-side peer metrics and direct subject study resources.
                </p>
              </div>
            </div>

            {/* Framed Architectural Live Enrollment Decoder */}
            <div className="signal-corner-frame mt-8 border border-[var(--t-border)] bg-[var(--t-surface)]/85 px-5 py-5 backdrop-blur-xs">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-semibold text-[var(--t-masthead)]">
                  Live Enrollment Decoder
                </span>
                <span className="font-mono text-[11px] text-[var(--t-accent)] tabular-nums">
                  {enrollmentNo.length || 0} / 11 digits
                </span>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-6 sm:grid-cols-4">
                <div>
                  <dt className="text-[11px] font-medium text-[var(--t-text-muted)]">
                    Class Roll
                  </dt>
                  <dd className="mt-1 font-mono text-[17px] font-bold text-[var(--t-masthead)] tabular-nums">
                    {decodedEnrollment?.rollNumber || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium text-[var(--t-text-muted)]">
                    Institute
                  </dt>
                  <dd className="mt-1 truncate text-[15px] font-semibold text-[var(--t-text)]">
                    {decodedEnrollment?.collegeShort || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium text-[var(--t-text-muted)]">
                    Programme
                  </dt>
                  <dd className="mt-1 truncate text-[15px] font-semibold text-[var(--t-text)]">
                    {decodedEnrollment?.programmeShort || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium text-[var(--t-text-muted)]">
                    Admission Batch
                  </dt>
                  <dd className="mt-1 font-mono text-[17px] font-bold text-[var(--t-masthead)] tabular-nums">
                    {decodedEnrollment?.batchYear ?? '—'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Bottom Drag-and-Drop Official PDF Strip (Unboxed Hairline Band) */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setPdfDragging(true);
            }}
            onDragLeave={() => setPdfDragging(false)}
            onDrop={(e) => void handlePdfDrop(e)}
            className={`mt-10 border-t border-[var(--t-border)] pt-6 transition-colors duration-150 ${
              pdfDragging ? 'bg-[var(--t-accent-soft)] px-4 pb-4' : ''
            }`}
          >
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-[15px] font-semibold text-[var(--t-masthead)]">
                  Prefer importing an official GGSIPU Result PDF?
                </h2>
                <p className="mt-1 text-[13px] text-[var(--t-text-muted)]">
                  Drag and drop a text-based university PDF anywhere here—parsed locally in your browser.
                </p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf"
                onChange={handlePdfUpload}
                className="hidden"
                id="ipu-pdf-upload"
              />
              <label
                htmlFor="ipu-pdf-upload"
                className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 border border-[var(--t-border-strong)] bg-[var(--t-surface)] px-4 text-[12px] font-semibold text-[var(--t-masthead)] whitespace-nowrap transition-colors duration-150 hover:border-[var(--t-accent)] hover:text-[var(--t-accent)]"
              >
                {pdfParsing ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>Parsing PDF…</span>
                  </>
                ) : (
                  <>
                    <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Import PDF</span>
                  </>
                )}
              </label>
            </div>

            {pdfMessage && (
              <p
                className="mt-3 text-[12px] font-medium"
                style={{
                  color:
                    pdfMessage.type === 'success'
                      ? 'var(--t-success)'
                      : 'var(--t-danger)',
                }}
              >
                {pdfMessage.text}
              </p>
            )}
          </div>
        </motion.section>

        {/* Right 5 Columns — Dedicated High-Contrast Portal Entry Surface */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, delay: 0.04 }}
          className="flex flex-col justify-center border-t border-[var(--t-border)] bg-[var(--t-surface)] px-5 py-10 sm:px-8 lg:col-span-5 lg:border-t-0 lg:px-12 lg:py-14"
        >
          <div className="signal-corner-frame mx-auto w-full max-w-md border border-[var(--t-border)] bg-[var(--t-bg)]/50 p-6 sm:p-7">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--t-border)] pb-5">
              <div>
                <h2 className="font-display text-[22px] font-bold tracking-[-0.025em] text-[var(--t-masthead)]">
                  Portal Sign In
                </h2>
                <p className="mt-1 text-[12px] text-[var(--t-text-muted)]">
                  Password is SHA-256 hashed in your browser and never stored.
                </p>
              </div>
              <Lock className="mt-1 h-4 w-4 shrink-0 text-[var(--t-accent)]" aria-hidden="true" />
            </div>

            <form onSubmit={handlePortalSubmit} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="ipu-enrollment-input"
                  className="block text-[12px] font-semibold text-[var(--t-text-secondary)]"
                >
                  Enrollment Number
                </label>
                <input
                  id="ipu-enrollment-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={11}
                  value={enrollmentNo}
                  onChange={(e) => setEnrollmentNo(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 03990302024"
                  autoComplete="username"
                  className="mt-1.5 h-11 w-full border border-[var(--t-border-strong)] bg-[var(--t-bg)] px-3.5 font-mono text-[14px] text-[var(--t-text)] placeholder-[var(--t-text-muted)] transition-colors duration-150 focus:border-[var(--t-accent)] focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="ipu-password-input"
                    className="text-[12px] font-semibold text-[var(--t-text-secondary)]"
                  >
                    Portal Password
                  </label>
                  <div
                    className="relative"
                    onMouseEnter={() => setShowPasswordTip(true)}
                    onMouseLeave={() => setShowPasswordTip(false)}
                  >
                    <button
                      type="button"
                      onClick={() => setShowPasswordTip((prev) => !prev)}
                      onFocus={() => setShowPasswordTip(true)}
                      onBlur={() => setShowPasswordTip(false)}
                      aria-expanded={showPasswordTip}
                      aria-describedby="password-info-popover"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--t-accent)] transition-opacity duration-150 hover:opacity-80"
                    >
                      <Info className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Password Information</span>
                    </button>

                    <AnimatePresence>
                      {showPasswordTip && (
                        <motion.div
                          id="password-info-popover"
                          role="tooltip"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.14 }}
                          className="absolute right-0 bottom-full z-30 mb-2 w-[320px] max-w-[calc(100vw-2.5rem)] border border-[var(--t-border-strong)] bg-[var(--t-surface)] p-4 text-[12px] leading-relaxed text-[var(--t-text-secondary)] shadow-xl"
                        >
                          <p className="font-display text-[13px] font-bold text-[var(--t-masthead)]">
                            Password Information
                          </p>
                          <p className="mt-1 text-[11px] text-[var(--t-text-muted)]">
                            Please double-check the following before entering your password:
                          </p>
                          <ul className="mt-2.5 space-y-2 text-[11.5px]">
                            <li className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--t-masthead)]" />
                              <span>
                                Default password is your father&apos;s full name in{' '}
                                <strong className="font-semibold text-[var(--t-text)]">
                                  CAPITAL LETTERS
                                </strong>{' '}
                                with spaces
                              </span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--t-masthead)]" />
                              <span>
                                Ensure space between words as per registered father&apos;s name
                              </span>
                            </li>
                            <li className="flex items-start gap-2 font-medium text-[var(--t-danger)]">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--t-danger)]" />
                              <span>
                                3 Wrong attempts will lead to temporary account lockout. If locked, contact your college examination cell.
                              </span>
                            </li>
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="relative mt-1.5">
                  <input
                    id="ipu-password-input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter GGSIPU portal password"
                    autoComplete="current-password"
                    className="h-11 w-full border border-[var(--t-border-strong)] bg-[var(--t-bg)] pr-10 pl-3.5 text-[13px] text-[var(--t-text)] placeholder-[var(--t-text-muted)] transition-colors duration-150 focus:border-[var(--t-accent)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--t-text-muted)] transition-colors duration-150 hover:text-[var(--t-text)]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="ipu-captcha-input"
                    className="text-[12px] font-semibold text-[var(--t-text-secondary)]"
                  >
                    Security Captcha
                  </label>
                  <span className="font-mono text-[10px] text-[var(--t-text-muted)]">
                    Alt+R to reload
                  </span>
                </div>

                <div className="mt-1.5 flex items-center gap-2">
                  <div className="flex h-11 min-w-[144px] flex-1 items-center justify-center overflow-hidden border border-[var(--t-border-strong)] bg-white px-2">
                    {captcha.loading ? (
                      <Loader2 className="h-4 w-4 animate-spin text-[var(--t-accent)]" />
                    ) : captcha.captchaImage ? (
                      <img
                        src={captcha.captchaImage}
                        alt="GGSIPU login captcha"
                        className="h-8 max-w-full object-contain select-none"
                      />
                    ) : (
                      <span className="text-[11px] font-medium text-[var(--t-danger)]">
                        Unavailable
                      </span>
                    )}
                  </div>

                  <input
                    ref={captchaInputRef}
                    id="ipu-captcha-input"
                    type="text"
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    placeholder="Code"
                    autoComplete="off"
                    className="h-11 min-w-[108px] flex-1 border border-[var(--t-border-strong)] bg-[var(--t-bg)] px-3 font-mono text-[14px] text-[var(--t-text)] placeholder-[var(--t-text-muted)] transition-colors duration-150 focus:border-[var(--t-accent)] focus:outline-none"
                  />

                  <button
                    type="button"
                    onClick={() => void loadCaptcha(true)}
                    disabled={captcha.loading}
                    aria-label="Refresh captcha"
                    title="Refresh captcha (Alt+R)"
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[var(--t-border-strong)] bg-[var(--t-bg)] text-[var(--t-text-secondary)] transition-colors duration-150 hover:border-[var(--t-accent)] hover:text-[var(--t-accent)] disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${captcha.loading ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                {captcha.error && (
                  <p className="mt-1.5 text-[12px] font-medium text-[var(--t-danger)]">
                    {captcha.error}
                  </p>
                )}
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 border border-[var(--t-danger)]/40 bg-[var(--t-bg)] px-3.5 py-2.5 text-[12px] font-medium text-[var(--t-danger)]"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              {submitSuccess && (
                <div className="flex items-start gap-2 border border-[var(--t-success)]/40 bg-[var(--t-bg)] px-3.5 py-2.5 text-[12px] font-medium text-[var(--t-success)]">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{submitSuccess}</span>
                </div>
              )}

              <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-[12px] leading-relaxed text-[var(--t-text-muted)]">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--t-accent)]"
                />
                <span>
                  I accept the{' '}
                  <button
                    type="button"
                    onClick={() => onOpenLegal('terms')}
                    className="font-semibold text-[var(--t-text)] underline underline-offset-2 hover:text-[var(--t-accent)]"
                  >
                    Terms
                  </button>{' '}
                  &amp;{' '}
                  <button
                    type="button"
                    onClick={() => onOpenLegal('privacy')}
                    className="font-semibold text-[var(--t-text)] underline underline-offset-2 hover:text-[var(--t-accent)]"
                  >
                    Privacy Policy
                  </button>{' '}
                  and listing my score on the Leaderboard.
                </span>
              </label>

              {submitting && (
                <div className="border border-[var(--t-border)] bg-[var(--t-bg)] px-3.5 py-3">
                  <div className="flex items-center justify-between text-[11px] font-medium text-[var(--t-text-secondary)]">
                    <span>{SUBMIT_STEPS[submitStep]}</span>
                    <span className="font-mono text-[var(--t-accent)] tabular-nums">
                      {submitStep + 1}/{SUBMIT_STEPS.length}
                    </span>
                  </div>
                  <div className="mt-2 h-1 w-full overflow-hidden bg-[var(--t-surface-alt)]">
                    <div
                      className="h-full bg-[var(--t-accent)] transition-all duration-300"
                      style={{
                        width: `${((submitStep + 1) / SUBMIT_STEPS.length) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || captcha.loading}
                className="signal-cta inline-flex h-11 w-full items-center justify-center gap-2 px-5 text-[13px] font-semibold disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>{SUBMIT_STEPS[submitStep]}…</span>
                  </>
                ) : (
                  <>
                    <span>Sign in &amp; Fetch Result</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
