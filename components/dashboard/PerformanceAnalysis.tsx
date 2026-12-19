"use client";

import { Bar, CartesianGrid, ComposedChart, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DetailedMetrics } from "@/lib/scoring/metrics";
import { ALGORITHM_CONFIG } from "@/lib/learning/config";
import { Disclosure } from "@/components/ui/Disclosure";
import { num, pct } from "./format";

const axis = { stroke: "rgba(243,240,231,0.25)", tick: { fill: "#a6a59f", fontSize: 11 } };
const tooltipStyle = { contentStyle: { background: "#1c2229", border: "1px solid rgba(243,240,231,0.18)", borderRadius: 8, color: "#f3f0e7", fontSize: 12 } };

function Metric({ name, value, explain }: { name: string; value: string; explain: string }) {
  return (
    <div className="border-t border-line pt-4">
      <p className="text-xs text-muted">{name}</p>
      <p className="mt-1 font-mono text-2xl text-cream font-feature-tnum">{value}</p>
      <Disclosure summary="What does this mean?" className="mt-1">
        <p className="text-sm leading-relaxed text-muted">{explain}</p>
      </Disclosure>
    </div>
  );
}

export function PerformanceAnalysis({ metrics, timeline }: { metrics: DetailedMetrics; timeline: { attempt: number; cumulativeAccuracy: number }[] }) {
  const sdtAvailable = metrics.signalDetectionDPrime !== null;
  const { stableTrialsPerCategory } = ALGORITHM_CONFIG.scoring;
  const calib = metrics.calibration
    .filter((b) => b.count > 0)
    .map((b) => ({
      bin: `${Math.round(b.lower * 100)}–${Math.round(b.upper * 100)}%`,
      accuracy: b.accuracy === null ? 0 : Math.round(b.accuracy * 100),
      confidence: b.meanConfidence === null ? 0 : Math.round(b.meanConfidence * 100),
      count: b.count,
    }));

  return (
    <div className="space-y-12">
      <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
        <Metric
          name="Scam detection rate (hit rate)"
          value={pct(metrics.hitRate)}
          explain="Of the deceptive messages you judged, the share you reported as suspicious. Higher is better, but only alongside a low false alarm rate."
        />
        <Metric
          name="False alarm rate"
          value={pct(metrics.falseAlarmRate)}
          explain="Of the legitimate messages you judged, the share you reported as suspicious. Lower is better. Flagging everything drives this to 100%."
        />
        <Metric
          name="Balanced accuracy"
          value={pct(metrics.balancedAccuracy)}
          explain="The average of your accuracy on deceptive messages and on legitimate messages. Unlike plain accuracy, it isn't inflated by seeing more of one kind. 50% is what guessing (or flagging everything) gets you."
        />
        <Metric
          name="Sensitivity (d′)"
          value={sdtAvailable ? num(metrics.signalDetectionDPrime) : "Needs more data"}
          explain={`Signal Detection Theory's measure of how well you tell real from fake, independent of how cautious you are. 0 means no discrimination; values around 1–2 indicate good discrimination. Computed with the log-linear correction once you've judged at least one message of each kind.`}
        />
        <Metric
          name="Response bias (criterion c)"
          value={sdtAvailable ? num(metrics.responseBias) : "Needs more data"}
          explain="Your overall tendency, separate from skill. Negative values mean you lean toward reporting messages as suspicious; positive values mean you lean toward trusting them. Near 0 is neutral. Neither direction is automatically better."
        />
        <Metric
          name="Confidence calibration"
          value={metrics.calibrationGap === null ? "Needs more data" : `${metrics.calibrationGap > 0 ? "+" : ""}${Math.round(metrics.calibrationGap * 100)} pts`}
          explain="Average confidence minus accuracy. Positive means you were more confident than accurate (overconfident); negative means less (underconfident). Close to 0 means your confidence is a good guide. Shown after 5 decisions."
        />
      </div>
      {sdtAvailable && !metrics.sdtIsStable && (
        <p className="rounded-lg border border-line bg-graphite/50 p-4 text-sm leading-relaxed text-muted">
          <span className="text-cream">Small sample.</span> You&apos;ve judged {metrics.sdt.signalTrials} deceptive and {metrics.sdt.noiseTrials} legitimate messages. With fewer than {stableTrialsPerCategory} of each, d′ and c can swing a lot from a single decision, so read them as rough indications.
        </p>
      )}

      <div className="grid gap-10 lg:grid-cols-2">
        <figure>
          <figcaption className="mb-3 text-sm text-cream">Accuracy over time <span className="text-faint">(cumulative)</span></figcaption>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={timeline} margin={{ left: -18, right: 8, top: 8 }}>
              <CartesianGrid stroke="rgba(243,240,231,0.06)" />
              <XAxis dataKey="attempt" {...axis} />
              <YAxis domain={[0, 1]} tickFormatter={(v: number) => `${Math.round(v * 100)}%`} {...axis} />
              <Tooltip {...tooltipStyle} formatter={(v: number) => pct(v)} labelFormatter={(l) => `After message ${l}`} />
              <Line type="monotone" dataKey="cumulativeAccuracy" name="Accuracy" stroke="#ff6333" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </figure>
        <figure>
          <figcaption className="mb-3 text-sm text-cream">
            Confidence vs. accuracy <span className="text-faint">(bars: accuracy · line: your confidence)</span>
          </figcaption>
          {calib.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <ComposedChart data={calib} margin={{ left: -18, right: 8, top: 8 }}>
                <CartesianGrid stroke="rgba(243,240,231,0.06)" />
                <XAxis dataKey="bin" {...axis} />
                <YAxis domain={[0, 100]} tickFormatter={(v: number) => `${v}%`} {...axis} />
                <Tooltip {...tooltipStyle} />
                <ReferenceLine y={50} stroke="rgba(243,240,231,0.15)" strokeDasharray="3 3" />
                <Bar dataKey="accuracy" name="Accuracy %" fill="#a3ffbf" fillOpacity={0.55} isAnimationActive={false} />
                <Line dataKey="confidence" name="Confidence %" stroke="#ff6333" strokeWidth={2} isAnimationActive={false} />
              </ComposedChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-muted">No resolved decisions yet.</p>
          )}
          <p className="mt-2 text-xs text-faint">When bars and line match, your confidence tracks how often you&apos;re right.</p>
        </figure>
      </div>
    </div>
  );
}
