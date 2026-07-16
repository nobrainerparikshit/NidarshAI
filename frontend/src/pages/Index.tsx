import { useState, useRef, useCallback, useEffect } from "react";
import jsPDF from "jspdf";
type Stage = "idle" | "processing" | "results";
const JITTER_PATH = "M0,28 Q8,20 16,24 Q24,28 32,18 Q40,8 48,14 Q56,20 64,10 Q72,4 80,12";
const SHIMMER_PATH = "M0,20 Q10,28 20,22 Q30,10 40,18 Q50,28 60,14 Q70,6 80,16";
const HNR_PATH = "M0,24 Q16,18 24,20 Q32,22 40,14 Q56,6 64,12 Q72,18 80,10";
const featureCards = [
{
    id: "asymmetry",
    label: "Asymmetry",
    subtitle: "Shape Analysis",
    desc: "One half of the lesion differs from the other. Higher asymmetry may indicate abnormal cellular growth.",
    color: "#3b82f6",
},
{
    id: "border",
    label: "Border",
    subtitle: "Edge Detection",
    desc: "AI evaluates lesion boundaries for irregular, blurred or notched edges.",
    color: "#2563eb",
},
{
    id: "colour",
    label: "Colour",
    subtitle: "Pigmentation",
    desc: "Multiple colours or uneven pigmentation increase clinical suspicion.",
    color: "#1d4ed8",
},
];
function StatusPill({ status }: { status: "normal" | "deviation" }) {
return status === "normal" ? (
<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-600 border border-blue-100">
<span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block" />
      Within Range
</span>
) : (
<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-600 border border-amber-100">
<span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
      Deviation Detected
</span>
);
}
function RiskGauge({ probability }: { probability: number }) {
const radius = 72;
const circumference = Math.PI * radius;
const dashOffset = circumference - (probability / 100) * circumference;
const color = probability < 35 ? "#3b82f6" : probability < 65 ? "#f59e0b" : "#ef4444";
const label = probability < 35 ? "LOW RISK" : probability < 65 ? "MODERATE" : "HIGH RISK";
return (
<div className="flex flex-col items-center gap-2">
<svg width="180" height="100" viewBox="0 0 180 100">
<path
d="M 18 90 A 72 72 0 0 1 162 90"
fill="none"
stroke="#e8ecf1"
strokeWidth="12"
strokeLinecap="round"
/>
<path
d="M 18 90 A 72 72 0 0 1 162 90"
fill="none"
stroke={color}
strokeWidth="12"
strokeLinecap="round"
strokeDasharray={circumference}
strokeDashoffset={dashOffset}
className="animate-gauge"
style={{ transition: "stroke-dashoffset 1.5s ease-out" }}
/>
<text x="90" y="78" textAnchor="middle" fontSize="22" fontWeight="700" fill="#1e293b" fontFamily="Inter">
{probability}%
</text>
</svg>
<span
className="font-pixel text-xs tracking-widest px-3 py-1 rounded"
style={{ color, background: `${color}18` }}
>
{label}
</span>
</div>
);
}
function WaveformVisualizer() {
const bars = Array.from({ length: 48 });
const heights = [30, 45, 22, 60, 38, 55, 28, 70, 42, 32, 58, 48, 35, 65, 25, 72, 40, 52, 30, 68, 45, 38, 60, 50, 28, 42, 55, 35, 62, 48, 30, 58, 40, 72, 35, 48, 55, 25, 65, 42, 38, 60, 30, 52, 45, 35, 55, 28];
return (
<div className="flex items-center justify-center gap-0.5 h-16 w-full px-4">
{bars.map((_, i) => (
<div
key={i}
className="waveform-bar rounded-full flex-1 max-w-[4px]"
style={{
height: `${heights[i % heights.length]}%`,
background: "linear-gradient(to top, #3b82f6, #93c5fd)",
animationDelay: `${(i * 0.04).toFixed(2)}s`,
minWidth: 2,
}}
/>
))}
</div>
);
}
function PixelBrainIcon() {
const grid = [
    [0,1,1,0,0,1,1,0],
    [1,1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1,1],
    [0,1,1,1,1,1,1,0],
    [0,0,1,1,1,1,0,0],
    [0,0,0,1,1,0,0,0],
];
return (
<div className="flex flex-col gap-1 mx-auto">
{grid.map((row, ri) => (
<div key={ri} className="flex gap-1">
{row.map((cell, ci) => (
<div
key={ci}
className="w-5 h-5 rounded-sm"
style={{
background: cell ? "#3b82f6" : "transparent",
opacity: cell ? 1 : 0,
}}
/>
))}
</div>
))}
</div>
);
}
export default function Index() {
const exportPDF = () => {
if (!analysisResult) return;
const doc = new jsPDF();
doc.setFontSize(20);
doc.text("Nidarsh Analysis Report", 20, 20);
doc.setFontSize(12);
doc.text(
`File: ${fileName}`,
    20,
    40
);
doc.text(
    `Prediction: ${analysisResult.prediction}`,
    20,
    50
);
doc.text(
    `Confidence: ${analysisResult.confidence}%`,
    20,
    60
);
doc.text(
    `Risk Level: ${analysisResult.risk}`,
    20,
    70
);
doc.text(
    `Recommendation: ${analysisResult.recommendation}`,
    20,
    80
);
  doc.save(
    "Nidarsh_Report.pdf"
  );
};
  const [stage, setStage] = useState<Stage>("idle");
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const metrics = analysisResult
  ? [
{
name: "Confidence",
value: analysisResult.confidence + "%",
ref: "Model Confidence",
status: "normal",
},
{
    name: "Prediction",
    value: analysisResult.prediction,
    ref: "AI Classification",
    status:
        analysisResult.prediction === "Benign"
            ? "normal"
            : "deviation",
},
{
    name: "Risk Level",
    value: analysisResult.risk,
    ref: "Clinical Assessment",
    status:
        analysisResult.risk === "Low"
            ? "normal"
            : "deviation",
},
]
: [];
const [progress, setProgress] = useState(0);
const [fileName, setFileName] = useState<string | null>(null);
const [isDragging, setIsDragging] = useState(false);
const fileInputRef = useRef<HTMLInputElement>(null);
const progressInterval = useRef<ReturnType<typeof setInterval> | null>(null);
const dashboardRef = useRef<HTMLDivElement>(null);
const handleFileSelect = useCallback(async (file: File) => {
const allowed = [
"image/jpeg",
"image/png",
"image/webp",
"image/jpg"
];
if (!allowed.includes(file.type)) {
alert("Please upload a JPG, JPEG, PNG or WEBP image.");
return;
}
setFileName(file.name);
setStage("processing");
setProgress(10);
try {
const formData = new FormData();
formData.append("image", file);
setProgress(30);
const response = await fetch(
"http://localhost:5000/predict",
{
method: "POST",
body: formData
}
);
setProgress(75);
const result = await response.json();
setAnalysisResult(result);
setProgress(100);
setTimeout(() => {
setStage("results");
},300);
}
catch(error){
console.error(error);
alert("Unable to connect to AI server.");
setStage("idle");
}
},[]);
const onDrop = useCallback(
(e: React.DragEvent) => {
e.preventDefault();
setIsDragging(false);
const file = e.dataTransfer.files[0];
if (file) handleFileSelect(file);
},
[handleFileSelect]
);
const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
const file = e.target.files?.[0];
if (file) handleFileSelect(file);
};
const resetAnalysis = () => {
setStage("idle");
setFileName(null);
setProgress(0);
};
useEffect(() => () => { if (progressInterval.current) clearInterval(progressInterval.current); }, []);
return (
<div className="min-h-screen bg-[#fafbfc] text-[#1e293b]" style={{ fontFamily: "'Inter', sans-serif" }}>
<header className="sticky top-0 z-50 bg-white border-b border-[#e8ecf1] h-12 flex items-center">
<div className="w-full max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between">
<div className="flex items-center gap-2.5">
<div className="w-6 h-6 rounded grid grid-cols-2 gap-0.5 p-0.5" style={{ background: "#3b82f6" }}>
<div className="bg-white rounded-sm" />
<div className="bg-white/60 rounded-sm" />
<div className="bg-white/60 rounded-sm" />
<div className="bg-white rounded-sm" />
</div>
<span className="font-pixel text-sm text-[#1e293b] tracking-tight">Nidarsh</span>
<span className="hidden sm:inline text-xs text-[#94a3b8] border border-[#e8ecf1] px-2 py-0.5 rounded ml-1">
AI Skin Cancer Screening
</span>
</div>
<div className="flex items-center gap-4 text-xs">
<div className="hidden md:flex items-center gap-4 text-[#94a3b8]">
<span>Model v1</span>
<span>ACC: 92.0%</span>
</div>
<div className="flex items-center gap-1.5">
<span className="w-2 h-2 rounded-full bg-emerald-400 animate-blink" />
<span className="text-[#64748b] font-medium">System Online</span>
</div>
</div>
</div>
</header>
<section className="border-b border-[#e8ecf1] bg-white">
<div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
<div className="max-w-2xl">
<h1 className="font-pixel text-2xl sm:text-3xl lg:text-4xl leading-tight text-[#0f172a] mb-5" style={{ lineHeight: 1.3 }}>
Nidarsh<br />
<span style={{ color: "#3b82f6" }}>Skin Cancer</span> Detection<br />
using AI
</h1>
<p className="text-[#475569] text-base sm:text-lg leading-relaxed mb-8 max-w-xl">
Upload a skin image to receive an AI generated risk assessment that analyzes texture, color, and shape characteristics associated with early stage skin cancer.
</p>
<div className="flex flex-wrap gap-6 text-sm text-[#64748b]">
{["Image input", "4 dermatological features", "92% validated accuracy", "Research grade output"].map(f => (
<div key={f} className="flex items-center gap-1.5">
<div className="w-1.5 h-1.5 rounded-full bg-[#3b82f6]" />
{f}
</div>
))}
</div>
</div>
</div>
</section>
<section className="border-b border-[#e8ecf1]">
<div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
<div className="flex flex-col md:flex-row gap-10 lg:gap-16 items-start">
<div className="flex-shrink-0 w-full md:w-auto flex flex-col items-center md:items-start gap-4">
<div className="bg-white border border-[#e8ecf1] rounded-xl p-6 sm:p-8 shadow-sm flex flex-col items-center gap-5">
<PixelBrainIcon />
<div className="text-center">
<p className="font-pixel text-xs text-[#3b82f6] tracking-widest">AI DERMATOLOGYL</p>
<p className="text-xs text-[#94a3b8] mt-1">Computer Vision Skin Lesion Analysis</p>
</div>
</div>
<div className="flex gap-3 w-full">
<div className="flex-1 bg-white border border-[#e8ecf1] rounded-lg p-3 text-center shadow-sm">
<p className="font-pixel text-lg text-[#3b82f6]">6M+</p>
<p className="text-xs text-[#94a3b8] mt-0.5">Global cases</p>
</div>
</div>
</div>
<div className="flex-1">
<p className="text-xs font-medium text-[#94a3b8] tracking-widest uppercase mb-3">The Silent Gap</p>
<h2 className="font-pixel text-xl sm:text-2xl text-[#0f172a] mb-5 leading-snug">
Early Detection<br />Saves Lives
</h2>
<p className="text-[#475569] leading-relaxed mb-6 text-sm sm:text-base">
Skin cancer can be highly treatable when caught early. However, many cases are diagnosed at later stages when treatment options are more limited and outcomes are less favorable.
</p>
<ul className="space-y-3.5">
{[
{ stat: "Prevalence", detail: "~10 million people worldwide live with skin cancer, making it one of the most common forms of cancer." },
{ stat: "Early Detection", detail: "AI-powered tools can identify suspicious lesions before they become visible to the human eye." },
{ stat: "Access Gap", detail: "Over 70% of at risk populations lack access to specialist dermatological screening in early stages." },
{ stat: "AI Advantage", detail: "Machine learning models trained on dermatological images achieve diagnosis support accuracy comparable to clinical assessment." },
].map(({ stat, detail }) => (
<li key={stat} className="flex gap-3 text-sm">
<span className="mt-0.5 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-[#3b82f6] mt-1.5" />
<span>
<strong className="text-[#1e293b]">{stat}:</strong>{" "}
<span className="text-[#64748b]">{detail}</span>
</span>
</li>
))}
</ul>
</div>
</div>
</div>
</section>
<section className="border-b border-[#e8ecf1] bg-white">
<div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
<div className="mb-10">
<p className="text-xs font-medium text-[#94a3b8] tracking-widest uppercase mb-2">Acoustic Biomarkers</p>
<h2 className="font-pixel text-xl sm:text-2xl text-[#0f172a]">How We Analyze Your Voice</h2>
</div>
{stage==="idle"&&(            
<div className="space-y-8">
<div className="text-center">
<h3 className="font-pixel text-xl text-[#0f172a] mb-3">
Start Skin Screening
</h3>
<p className="text-[#64748b] max-w-xl mx-auto">
Capture a photo using your phone camera or upload an existing image of a skin lesion for AI-assisted screening.
</p>
<div className="grid md:grid-cols-2 gap-6">
<div
className="bg-white border border-[#e8ecf1] rounded-2xl p-10 hover:shadow-lg transition-all cursor-pointer"
onClick={()=>alert("Camera integration coming next")}
>
<div className="flex flex-col items-center text-center">
</div>
<h3 className="font-pixel text-lg text-[#0f172a]">
Take Picture
</h3>
<p className="text-sm text-[#64748b] mt-3">
Capture a skin lesion directly using your camera.
</p>
</div>
</div>
<div
className="bg-white border border-[#e8ecf1] rounded-2xl p-10 hover:shadow-lg transition-all cursor-pointer"
onClick={()=>fileInputRef.current?.click()}
>
<input
ref={fileInputRef}
type="file"
accept="image/png,image/jpeg,image/jpg,image/webp"
className="hidden"
onChange={onFileChange}
/>
<div className="flex flex-col items-center text-center">
<h3 className="font-pixel text-lg text-[#0f172a]">
Upload Image
</h3>
<p className="text-sm text-[#64748b] mt-3">
Choose an existing photo from your device.
</p>
</div>
</div>

</div>
</div>
)}
          {/* PROCESSING */}
          {stage === "processing" && (
            <div className="bg-white border border-[#e8ecf1] rounded-2xl p-8 sm:p-10 shadow-sm">
              <div className="max-w-lg mx-auto">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-pixel text-xs text-[#3b82f6] tracking-wider">PROCESSING IMAGE</span>
                  <span className="text-xs text-[#94a3b8]">{fileName}</span>
                </div>
                {/* Waveform */}
                <div className="bg-[#f8fafc] rounded-xl border border-[#e8ecf1] py-4 mb-6">
                  <WaveformVisualizer />
                </div>
                {/* Progress bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-[#94a3b8] mb-2">
                    <span>Analyzing skin lesion...</span>
                    <span className="font-medium text-[#1e293b]">{Math.round(progress)}%</span>
                  </div>
                  <div className="w-full bg-[#e8ecf1] rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-full bg-[#3b82f6] rounded-full transition-all duration-200"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
                {/* Steps */}
                <div className="grid grid-cols-3 gap-2 mt-5">
                  {["Image Processing", "AI Detection", "Generating Report"].map((step, i) => {
                    const active = progress > i * 33;
                    return (
                      <div key={step} className={`text-center text-xs p-2 rounded-lg border transition-all ${active ? "border-blue-200 bg-blue-50 text-[#3b82f6]" : "border-[#e8ecf1] text-[#94a3b8]"}`}>
                        <div className={`w-5 h-5 rounded-full mx-auto mb-1 flex items-center justify-center text-xs font-bold ${active ? "bg-[#3b82f6] text-white" : "bg-[#e8ecf1] text-[#94a3b8]"}`}>
                          {i + 1}
                        </div>
                        {step}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* RESULTS DASHBOARD */}
          {stage === "results" && (
            <div ref={dashboardRef} className="animate-fade-in-up space-y-6">
              {/* Top bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#e8ecf1] rounded-xl px-5 py-3.5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="text-sm font-medium text-[#1e293b]">Analysis Complete</span>
                  <span className="text-xs text-[#94a3b8]">· {fileName}</span>
                </div>
                <div className="flex gap-2.5 flex-wrap">
                  <button
                    onClick={resetAnalysis}
                    className="text-xs px-3 py-1.5 border border-[#e8ecf1] rounded-lg text-[#64748b] hover:bg-[#f1f5f9] transition-colors animate-press"
                  >
                    New Analysis
                  </button>
                  <button
                    onClick={exportPDF}
                    className="text-xs px-3 py-1.5 bg-[#1e293b] text-white rounded-lg hover:bg-[#0f172a] transition-colors animate-press flex items-center gap-1.5"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    Export PDF Report
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="bg-white border border-[#e8ecf1] rounded-xl p-6 shadow-sm flex flex-col items-center justify-center">
                  <p className="font-pixel text-xs text-[#94a3b8] tracking-widest mb-4">RISK PROBABILITY</p>
                  <RiskGauge
                    probability={analysisResult?.confidence ?? 0}
                  />
                  <div className="mt-4 w-full border-t border-[#e8ecf1] pt-4 space-y-2 text-xs">
                    <div className="flex justify-between text-[#64748b]">
                      <span>Confidence</span>
                      <span className="font-semibold text-[#1e293b]">{analysisResult?.confidence}%</span>
                    </div>
                    <div className="flex justify-between text-[#64748b]">
                      <span>Model Accuracy</span>
                      <span className="font-semibold text-[#1e293b]">80.0%</span>
                    </div>
                    <div className="flex justify-between text-[#64748b]">
                      <span>Assessment</span>
                      <span className="font-semibold text-blue-600">{analysisResult?.prediction}</span>
                    </div>
                  </div>
                </div>

                {/* Metric grid */}
                <div className="lg:col-span-2 bg-white border border-[#e8ecf1] rounded-xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <p className="font-pixel text-xs text-[#94a3b8] tracking-widest">SCREENING RESULTS</p>
                    <span className="text-xs text-[#94a3b8]">4 outputs generated</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
                    {metrics.map((m) => (
                      <div key={m.name} className="border border-[#e8ecf1] rounded-lg p-3">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <span className="text-xs font-medium text-[#1e293b]">{m.name}</span>
                        </div>
                        <p className="text-lg font-semibold text-[#0f172a] leading-none mb-1">{m.value}</p>
                        <p className="text-xs text-[#94a3b8] mb-2">Ref: {m.ref}</p>
                        <StatusPill status={m.status as "normal" | "deviation"} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Chart + Recording details */}
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
                {/* Bar chart */}
                <div className="lg:col-span-3 bg-white border border-[#e8ecf1] rounded-xl p-5 shadow-sm">
                  <p className="font-pixel text-xs text-[#94a3b8] tracking-widest mb-4">FEATURE COMPARISON</p>
                  <div className="space-y-3">
                  </div>
                  <p className="text-xs text-[#94a3b8] mt-4 flex items-center gap-2">
                    <span className="w-4 h-0.5 bg-[#94a3b8] inline-block" /> Clinical threshold
                    <span className="w-4 h-2 bg-[#3b82f6] rounded inline-block ml-2" /> Patient value
                  </p>
                </div>
                <div className="lg:col-span-2 space-y-5">
                  <div className="bg-white border border-[#e8ecf1] rounded-xl p-5 shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                      <p className="font-pixel text-xs text-[#94a3b8] tracking-widest">AI PHYSICIAN NOTE</p>
                      <span className="text-xs px-1.5 py-0.5 rounded bg-[#f1f5f9] text-[#64748b] border border-[#e8ecf1]">Draft</span>
                    </div>
                    <textarea
                      className="w-full text-xs text-[#475569] leading-relaxed bg-[#f8fafc] border border-[#e8ecf1] rounded-lg p-3 resize-none focus:outline-none focus:ring-1 focus:ring-blue-200"
                      rows={6}
                      readOnly
                    />
                  </div>
                </div>
              </div>

              {/* Disclaimer */}
              <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex gap-3 text-xs text-amber-700">
                <svg className="flex-shrink-0 mt-0.5" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
                <span><strong>Research Disclaimer:</strong> NidarshAI is an AI assisted skin lesion screening research platform and is NOT a substitute for professional medical diagnosis, treatment, or advice. Always consult a qualified dermatologist regarding suspicious skin lesions.</span>
              </div>
            </div>
          )}
        </div>
      </section>
      {/* ── FOOTER ── */}
      <footer className="border-t border-[#e8ecf1] bg-white">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#94a3b8]">
          <div className="flex items-center gap-2">
            <span className="font-pixel text-[#1e293b]">Nidarsh</span>
            <span>Early Skin Cancer Detection Platform</span>
          </div>
          <div className="flex gap-6">
            <span>Research Prototype</span>
            <span>Model Accuracy: 92.00%</span>
            <span>© 2026 NidarshAI</span>
          </div>
        </div>
      </footer>

    </div>
  );
}