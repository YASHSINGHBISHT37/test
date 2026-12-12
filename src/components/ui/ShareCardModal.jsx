/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Download, Eye, EyeOff, Share2, X } from 'lucide-react';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function ShareCardModal({
  open,
  onClose,
  rankedItem,
  activeTheme,
  totalRanked,
}) {
  const [hideEnrollment, setHideEnrollment] = useState(false);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !rankedItem || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1200;
    const H = 675;
    canvas.width = W;
    canvas.height = H;

    const { student, metrics, universityRank } = rankedItem;
    const v = activeTheme.vars;

    // Background canvas
    ctx.fillStyle = v.bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle radial glow behind top-right
    const grad = ctx.createRadialGradient(W * 0.85, H * 0.14, 10, W * 0.85, H * 0.14, 520);
    grad.addColorStop(0, `${v.accent}28`);
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Outer card surface
    roundRect(ctx, 48, 48, W - 96, H - 96, 18);
    ctx.fillStyle = v.surface;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = v.borderStrong;
    ctx.stroke();

    // Header kicker
    ctx.fillStyle = v.accent;
    ctx.font = '600 18px "JetBrains Mono", monospace';
    const enrollLabel = hideEnrollment
      ? 'ENROLLMENT HIDDEN'
      : student.enrollmentNo;
    ctx.fillText(
      `GGSIPU RESULT CARD  ·  ${enrollLabel}  ·  BATCH ${student.batchYear}`,
      92,
      112
    );

    // Brand stamp top-right
    ctx.textAlign = 'right';
    ctx.fillStyle = v.textMuted;
    ctx.font = '500 18px "Poppins", sans-serif';
    ctx.fillText('IPU Result', W - 92, 112);
    ctx.textAlign = 'left';

    // Student Name
    ctx.fillStyle = v.masthead;
    ctx.font = '700 46px "Poppins", sans-serif';
    const displayName =
      student.name.length > 26 ? `${student.name.slice(0, 26)}…` : student.name;
    ctx.fillText(displayName, 92, 174);

    // Subtitle
    ctx.fillStyle = v.textSecondary;
    ctx.font = '400 20px "Poppins", sans-serif';
    const sub = `${student.collegeShort}  ·  ${student.programmeName}`;
    ctx.fillText(sub.length > 68 ? `${sub.slice(0, 68)}…` : sub, 92, 212);

    // Divider
    ctx.strokeStyle = v.borderStrong;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(92, 242);
    ctx.lineTo(W - 92, 242);
    ctx.stroke();

    // 4 KPI Blocks
    const kpis = [
      { label: 'CUMULATIVE CGPA', value: metrics.cgpa.toFixed(2), accent: true },
      { label: 'AGGREGATE MARKS', value: `${metrics.aggregatePercentage.toFixed(1)}%` },
      { label: 'CREDITS EARNED', value: `${metrics.earnedCredits} / ${metrics.totalCredits}` },
      {
        label: 'COHORT STANDING',
        value: totalRanked > 1 ? `#${universityRank} of ${totalRanked}` : `Sem ${metrics.completedSemesters}`,
      },
    ];

    const colW = (W - 184 - 48) / 4;
    kpis.forEach((kpi, i) => {
      const x = 92 + i * (colW + 16);
      roundRect(ctx, x, 270, colW, 116, 12);
      ctx.fillStyle = v.bg;
      ctx.fill();
      ctx.strokeStyle = v.borderStrong;
      ctx.stroke();

      ctx.fillStyle = v.textMuted;
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillText(kpi.label, x + 20, 304);

      ctx.fillStyle = kpi.accent ? v.accent : v.masthead;
      ctx.font = '700 36px "JetBrains Mono", monospace';
      ctx.fillText(kpi.value, x + 20, 356);
    });

    // Semester Sparkline Panel
    const sems = metrics.semesterSummaries;
    const chartX = 92;
    const chartY = 414;
    const chartW = W - 184;
    const chartH = 166;
    roundRect(ctx, chartX, chartY, chartW, chartH, 12);
    ctx.fillStyle = v.bg;
    ctx.fill();
    ctx.strokeStyle = v.borderStrong;
    ctx.stroke();

    ctx.fillStyle = v.textMuted;
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.fillText('SEMESTER SGPA PROGRESSION', chartX + 24, chartY + 32);

    if (sems.length > 0) {
      const plotLeft = chartX + 36;
      const plotRight = chartX + chartW - 36;
      const plotTop = chartY + 56;
      const plotBottom = chartY + chartH - 36;
      const plotW = plotRight - plotLeft;
      const plotH = plotBottom - plotTop;

      const minVal = Math.max(0, Math.min(...sems.map((s) => s.sgpa)) - 1.2);
      const maxVal = Math.min(10, Math.max(...sems.map((s) => s.sgpa)) + 0.8);
      const range = Math.max(1.5, maxVal - minVal);

      const pts = sems.map((s, idx) => {
        const px =
          sems.length === 1
            ? plotLeft + plotW / 2
            : plotLeft + (idx / (sems.length - 1)) * plotW;
        const py = plotBottom - ((s.sgpa - minVal) / range) * plotH;
        return { x: px, y: py, sem: s.semester, sgpa: s.sgpa };
      });

      // Line
      ctx.strokeStyle = v.accent;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      pts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();

      // Dots & labels
      pts.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
        ctx.fillStyle = v.surface;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = v.accent;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = v.masthead;
        ctx.font = '700 16px "JetBrains Mono", monospace';
        ctx.fillText(p.sgpa.toFixed(2), p.x, p.y - 14);

        ctx.fillStyle = v.textMuted;
        ctx.font = '500 13px "JetBrains Mono", monospace';
        ctx.fillText(`SEM ${p.sem}`, p.x, plotBottom + 22);
      });
      ctx.textAlign = 'left';
    }
  }, [open, rankedItem, activeTheme, hideEnrollment, totalRanked]);

  if (!rankedItem) return null;

  const { student, metrics, universityRank } = rankedItem;

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `${student.name.replace(/\s+/g, '_')}_GGSIPU_Scorecard.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleCopySummary = async () => {
    const semsText = metrics.semesterSummaries
      .map((s) => `Sem ${s.semester}: ${s.sgpa.toFixed(2)}`)
      .join(' | ');
    const summary = `${student.name} (${student.collegeShort} · ${student.programmeShort})\nCGPA: ${metrics.cgpa.toFixed(2)} (${metrics.aggregatePercentage.toFixed(1)}%) · Credits: ${metrics.earnedCredits}/${metrics.totalCredits}${
      totalRanked > 1 ? ` · Rank #${universityRank}` : ''
    }\n${semsText}`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          role="dialog"
          aria-modal="true"
          aria-label="Shareable result scorecard"
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.16, ease: [0.25, 0.46, 0.45, 0.94] }}
            onClick={(e) => e.stopPropagation()}
            className="linear-panel w-full max-w-3xl overflow-hidden rounded-lg p-5 sm:p-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--t-border)] pb-4">
              <div>
                <div className="flex items-center gap-2 text-[var(--t-accent)]">
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  <span className="font-mono text-[11px] font-medium uppercase">
                    Result Scorecard
                  </span>
                </div>
                <h2 className="mt-1 font-display text-[20px] font-semibold tracking-[-0.02em] text-[var(--t-masthead)]">
                  Export &amp; Share Your Academic Card
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close share scorecard dialog"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--t-text-muted)] hover:bg-[var(--t-surface-alt)] hover:text-[var(--t-text)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-md border border-[var(--t-border)] bg-[var(--t-bg)]">
              <canvas
                ref={canvasRef}
                className="block aspect-video w-full"
                aria-label={`${student.name} shareable scorecard preview`}
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setHideEnrollment((prev) => !prev)}
                className="linear-hairline-btn inline-flex h-9 items-center gap-2 rounded-md border border-[var(--t-border)] bg-[var(--t-surface-alt)] px-3 text-[12px] font-medium text-[var(--t-text-secondary)] transition-colors hover:border-[var(--t-border-strong)] hover:text-[var(--t-text)]"
              >
                {hideEnrollment ? (
                  <EyeOff className="h-3.5 w-3.5 text-[var(--t-accent)]" aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {hideEnrollment
                    ? 'Enrollment Hidden'
                    : 'Hide Enrollment No.'}
                </span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopySummary()}
                  className="linear-hairline-btn inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--t-border)] bg-[var(--t-surface-alt)] px-3.5 text-[12px] font-medium text-[var(--t-text)] transition-colors hover:border-[var(--t-border-strong)]"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[var(--t-success)]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{copied ? 'Copied Summary' : 'Copy Text'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--t-accent)] px-4 text-[12px] font-medium text-[var(--t-accent-text)] transition-colors hover:bg-[var(--t-accent-hover)]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download PNG</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
