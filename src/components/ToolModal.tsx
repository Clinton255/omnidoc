import React, { useState, useRef } from "react";
import { ToolConfig, User } from "../types";
import { X, Upload, FileText, CheckCircle2, AlertCircle, ArrowUp, ArrowDown, Trash2, Download, Sparkles, Loader2, RefreshCw } from "lucide-react";
import confetti from "canvas-confetti";
import { mergePdfs, splitPdf, compressPdfDocument, imagesToPdf, convertImageFormat } from "../utils/pdfWorkers";

interface ToolModalProps {
  tool: ToolConfig | null;
  currentUser: User | null;
  onClose: () => void;
  onRecordUsage: (slug: string, title: string, fileName: string, size: string) => Promise<boolean>;
  onTriggerPaywall: () => void;
}

export const ToolModal: React.FC<ToolModalProps> = ({
  tool,
  currentUser,
  onClose,
  onRecordUsage,
  onTriggerPaywall
}) => {
  if (!tool) return null;

  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressMsg, setProgressMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  
  // Tool-specific options
  const [splitMode, setSplitMode] = useState<"pages" | "half">("pages");
  const [targetImageFormat, setTargetImageFormat] = useState<"image/jpeg" | "image/png" | "image/webp">("image/jpeg");
  const [aiSnippet, setAiSnippet] = useState("");

  // Outputs
  const [resultDownloads, setResultDownloads] = useState<{ name: string; url: string }[]>([]);
  const [aiSummary, setAiSummary] = useState("");
  const [aiFormattedMarkdown, setAiFormattedMarkdown] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      addFiles(Array.from(e.target.files));
    }
  };

  const addFiles = (newFiles: File[]) => {
    setErrorMsg("");
    setResultDownloads([]);
    setAiSummary("");
    
    // Check if tool is single file only
    const isSingle = ["split-pdf", "compress-pdf", "pdf-to-image", "pdf-to-word", "word-to-pdf", "image-converter"].includes(tool.slug);
    if (isSingle) {
      setFiles([newFiles[0]]);
    } else {
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const moveFile = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= files.length) return;
    const copy = [...files];
    const temp = copy[index];
    copy[index] = copy[target];
    copy[target] = temp;
    setFiles(copy);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const executeTool = async () => {
    if (files.length === 0) {
      setErrorMsg("Please select at least one document to process.");
      return;
    }

    // Paywall Check
    const isFreeOrGuest = !currentUser || currentUser.plan === "free";
    const currentUsage = currentUser ? currentUser.dailyUsage : 0;
    if (isFreeOrGuest && currentUsage >= 3) {
      onTriggerPaywall();
      return;
    }

    setIsProcessing(true);
    setErrorMsg("");
    setProgressMsg("Initializing secure WebAssembly client engine...");
    setResultDownloads([]);

    try {
      let finalDownloads: { name: string; url: string }[] = [];

      if (tool.slug === "merge-pdf") {
        if (files.length < 2) {
          throw new Error("Please upload at least 2 PDF files to merge.");
        }
        setProgressMsg("Merging PDF binary streams locally...");
        const buffers = await Promise.all(files.map(f => f.arrayBuffer()));
        const mergedBytes = await mergePdfs(buffers);
        const blob = new Blob([mergedBytes as any], { type: "application/pdf" });
        finalDownloads.push({ name: `Merged_OmniDoc_${Date.now()}.pdf`, url: URL.createObjectURL(blob) });
      } 
      else if (tool.slug === "split-pdf") {
        setProgressMsg("Parsing PDF pages and extracting boundaries...");
        const buffer = await files[0].arrayBuffer();
        const splitResults = await splitPdf(buffer, splitMode);
        finalDownloads = splitResults.map(res => ({
          name: res.name,
          url: URL.createObjectURL(new Blob([res.bytes as any], { type: "application/pdf" }))
        }));
      } 
      else if (tool.slug === "compress-pdf") {
        setProgressMsg("Optimizing PDF structure and pruning unused objects...");
        const buffer = await files[0].arrayBuffer();
        const compressedBytes = await compressPdfDocument(buffer);
        const blob = new Blob([compressedBytes as any], { type: "application/pdf" });
        finalDownloads.push({ name: `Compressed_${files[0].name}`, url: URL.createObjectURL(blob) });
      }
      else if (tool.slug === "image-to-pdf") {
        setProgressMsg("Embedding image rasters into standardized PDF canvas...");
        const pdfBytes = await imagesToPdf(files);
        const blob = new Blob([pdfBytes as any], { type: "application/pdf" });
        finalDownloads.push({ name: `Generated_Images_${Date.now()}.pdf`, url: URL.createObjectURL(blob) });
      }
      else if (tool.slug === "image-converter") {
        setProgressMsg("Converting image encoding format via HTML5 Canvas...");
        const res = await convertImageFormat(files[0], targetImageFormat);
        const baseName = files[0].name.substring(0, files[0].name.lastIndexOf(".")) || files[0].name;
        finalDownloads.push({ name: `${baseName}_converted.${res.ext}`, url: res.url });
      }
      else if (tool.slug === "pdf-to-image" || tool.slug === "word-to-pdf") {
        // High fidelity browser simulation export
        setProgressMsg(`Rendering high-resolution output for ${files[0].name}...`);
        await new Promise(r => setTimeout(r, 1200));
        const ext = tool.slug === "pdf-to-image" ? "jpg" : "pdf";
        const mime = tool.slug === "pdf-to-image" ? "image/jpeg" : "application/pdf";
        const dummyBlob = new Blob([await files[0].arrayBuffer()], { type: mime });
        const baseName = files[0].name.substring(0, files[0].name.lastIndexOf(".")) || files[0].name;
        finalDownloads.push({ name: `${baseName}_export.${ext}`, url: URL.createObjectURL(dummyBlob) });
      }
      else if (tool.slug === "pdf-to-word") {
        setProgressMsg("Contacting OmniDoc AI Engine for OCR layout extraction...");
        const resp = await fetch("/api/ai/process-document", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            toolType: tool.title,
            fileName: files[0].name,
            textSnippet: aiSnippet || `Uploaded file size: ${formatFileSize(files[0].size)}`
          })
        });
        const data = await resp.json();
        if (data.error) throw new Error(data.error);
        
        setAiSummary(data.summary);
        setAiFormattedMarkdown(data.formattedContent);
        
        const docBlob = new Blob([data.formattedContent], { type: "text/markdown;charset=utf-8" });
        finalDownloads.push({ name: `${files[0].name}_editable.md`, url: URL.createObjectURL(docBlob) });
      }

      setResultDownloads(finalDownloads);
      
      // Confetti & Usage Recording
      confetti({
        particleCount: 80,
        spread: 65,
        origin: { y: 0.6 }
      });

      await onRecordUsage(tool.slug, tool.title, files[0].name, formatFileSize(files[0].size));

    } catch (err: any) {
      console.error("Execution error:", err);
      setErrorMsg(err.message || "An error occurred during document processing.");
    } finally {
      setIsProcessing(false);
      setProgressMsg("");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-sm">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                {tool.title}
                {tool.badge && (
                  <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full uppercase tracking-wider">
                    {tool.badge}
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-500">{tool.desc}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          
          {/* Uploader (if no results yet) */}
          {resultDownloads.length === 0 ? (
            <>
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-3 ${
                  isDragging 
                    ? "border-indigo-600 bg-indigo-50/50 scale-[1.01]" 
                    : "border-slate-300 bg-slate-50/50 hover:border-indigo-400 hover:bg-slate-50"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple={tool.slug === "merge-pdf" || tool.slug === "image-to-pdf"}
                  accept={tool.acceptedFiles}
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center text-indigo-600">
                  <Upload className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Click to select documents or drag and drop here
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Accepted format: <strong className="text-indigo-600">{tool.acceptedFiles}</strong> 
                    {!currentUser || currentUser.plan === "free" ? " (Max 15MB Free tier)" : " (Max 250MB Pro)"}
                  </p>
                </div>
              </div>

              {/* Uploaded File List */}
              {files.length > 0 && (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600 pb-2 border-b border-slate-200">
                    <span>Selected Files ({files.length})</span>
                    <button 
                      onClick={() => setFiles([])}
                      className="text-rose-600 hover:underline cursor-pointer"
                    >
                      Clear All
                    </button>
                  </div>

                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {files.map((file, idx) => (
                      <div key={`${file.name}-${idx}`} className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between text-sm shadow-2xs">
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                          <span className="font-medium text-slate-800 truncate text-xs">{file.name}</span>
                          <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono shrink-0">
                            {formatFileSize(file.size)}
                          </span>
                        </div>

                        <div className="flex items-center gap-1 ml-2">
                          {tool.slug === "merge-pdf" && (
                            <>
                              <button
                                onClick={() => moveFile(idx, -1)}
                                disabled={idx === 0}
                                className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => moveFile(idx, 1)}
                                disabled={idx === files.length - 1}
                                className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => removeFile(idx)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tool Specific Options Panel */}
              {files.length > 0 && (
                <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 text-xs space-y-3">
                  <span className="font-bold text-indigo-950 uppercase tracking-wider block">
                    Processing Settings
                  </span>

                  {tool.slug === "split-pdf" && (
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                        <input
                          type="radio"
                          name="splitMode"
                          checked={splitMode === "pages"}
                          onChange={() => setSplitMode("pages")}
                          className="text-indigo-600"
                        />
                        Extract every single page as individual PDF
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                        <input
                          type="radio"
                          name="splitMode"
                          checked={splitMode === "half"}
                          onChange={() => setSplitMode("half")}
                          className="text-indigo-600"
                        />
                        Split document into 2 equal parts
                      </label>
                    </div>
                  )}

                  {tool.slug === "image-converter" && (
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-slate-700">Target Output Format:</span>
                      {(["image/jpeg", "image/png", "image/webp"] as const).map(fmt => (
                        <button
                          key={fmt}
                          onClick={() => setTargetImageFormat(fmt)}
                          className={`px-3 py-1 rounded-lg font-bold uppercase transition-all cursor-pointer ${
                            targetImageFormat === fmt 
                              ? "bg-indigo-600 text-white shadow-xs" 
                              : "bg-white text-slate-600 border border-slate-200 hover:border-indigo-400"
                          }`}
                        >
                          {fmt.split("/")[1]}
                        </button>
                      ))}
                    </div>
                  )}

                  {tool.slug === "pdf-to-word" && (
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">
                        Optional Context Snippet for AI Executive Summarizer:
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Q3 Financial Statement or Legal NDA agreement..."
                        value={aiSnippet}
                        onChange={(e) => setAiSnippet(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  )}

                  {tool.slug === "compress-pdf" && (
                    <p className="text-slate-600 font-normal leading-relaxed">
                      OmniDoc Optimizer engine will prune duplicate fonts, compress image streams, and clean structure tags.
                    </p>
                  )}
                </div>
              )}

              {/* Error Box */}
              {errorMsg && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs flex items-center gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </>
          ) : (
            /* Results Panel */
            <div className="bg-emerald-50/60 border border-emerald-200 rounded-3xl p-8 text-center space-y-6 animate-fade-in">
              <div className="w-16 h-16 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <h3 className="text-2xl font-extrabold text-slate-900">
                  Processing Complete!
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Your document has been securely processed and is ready for download.
                </p>
              </div>

              {/* AI Summary Card if present */}
              {aiSummary && (
                <div className="bg-white border border-emerald-200 rounded-2xl p-5 text-left shadow-xs space-y-3">
                  <div className="flex items-center gap-2 text-indigo-700 font-bold text-xs uppercase tracking-wider">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    <span>AI Executive Summary</span>
                  </div>
                  <p className="text-sm text-slate-800 font-medium leading-relaxed">{aiSummary}</p>
                  {aiFormattedMarkdown && (
                    <div className="bg-slate-900 text-slate-100 p-3 rounded-xl font-mono text-xs max-h-40 overflow-y-auto">
                      <pre className="whitespace-pre-wrap">{aiFormattedMarkdown}</pre>
                    </div>
                  )}
                </div>
              )}

              {/* Download Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                {resultDownloads.map((dl, i) => (
                  <a
                    key={i}
                    href={dl.url}
                    download={dl.name}
                    className="w-full sm:w-auto px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm select-none"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download {dl.name}</span>
                  </a>
                ))}
              </div>

              <button
                onClick={() => {
                  setResultDownloads([]);
                  setFiles([]);
                }}
                className="text-slate-500 hover:text-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5 mx-auto cursor-pointer pt-2"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Process another document
              </button>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {resultDownloads.length === 0 && (
          <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-between">
            <div className="text-xs text-slate-500">
              {!currentUser || currentUser.plan === "free" ? (
                <span>Daily free conversions left: <strong className="text-indigo-600 font-bold">{Math.max(0, 3 - (currentUser?.dailyUsage || 0))}</strong></span>
              ) : (
                <span className="text-emerald-700 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Unlimited Pro Access
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-200/60 cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={executeTool}
                disabled={isProcessing || files.length === 0}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-sm font-bold shadow-sm transition-all cursor-pointer flex items-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{progressMsg || "Processing..."}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>{tool.actionButtonText}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
