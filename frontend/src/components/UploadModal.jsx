import React, { useState, useRef } from 'react';
import client from '../api/client';
import { useToast } from '../hooks/useToast';
import { X, UploadCloud, File, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react';

const UploadModal = ({ isOpen, onClose, assignmentId, examType, onSuccess }) => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorList, setErrorList] = useState([]);
  const [errorDetail, setErrorDetail] = useState('');
  
  const fileInputRef = useRef(null);
  const { addToast } = useToast();

  if (!isOpen) return null;

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      validateAndSetFile(droppedFile);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      validateAndSetFile(selectedFile);
    }
  };

  const validateAndSetFile = (selectedFile) => {
    setErrorList([]);
    setErrorDetail('');
    const extension = selectedFile.name.split('.').pop().toLowerCase();
    if (extension !== 'xlsx') {
      addToast("Only Excel spreadsheet files (.xlsx) are permitted.", "warning");
      return;
    }
    setFile(selectedFile);
  };

  const simulateProgress = (onDone) => {
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 10;
      });
    }, 150);

    return () => {
      clearInterval(interval);
      setProgress(100);
      setTimeout(onDone, 200);
    };
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    setErrorList([]);
    setErrorDetail('');
    
    const stopProgress = simulateProgress(() => {});

    const formData = new FormData();
    formData.append('assignment_id', assignmentId);
    formData.append('file', file);

    const uploadUrl = examType === 'MID1' ? '/api/uploads/upload-mid1/' : '/api/uploads/upload-mid2/';

    try {
      await client.post(uploadUrl, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      stopProgress();
      setProgress(100);
      addToast(`Marks spreadsheet uploaded successfully for ${examType}!`, "success");
      if (onSuccess) onSuccess();
      handleClose();
    } catch (err) {
      stopProgress();
      setProgress(0);
      const resData = err.response?.data;
      if (resData?.errors) {
        setErrorList(resData.errors);
      } else {
        setErrorDetail(resData?.detail || "Spreadsheet upload failed. Verify data formats.");
      }
      addToast("Upload failed due to validation errors.", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    setFile(null);
    setProgress(0);
    setUploading(false);
    setErrorList([]);
    setErrorDetail('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl animate-slide-in">
        <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
          <h3 className="font-bold text-slate-200 text-sm tracking-wide">
            Upload Marks Spreadsheet - {examType}
          </h3>
          <button onClick={handleClose} className="text-slate-500 hover:text-slate-300">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-5">
          {/* Drag and Drop Zone */}
          {!file && (
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current.click()}
              className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all duration-200 ${
                dragActive 
                  ? 'border-indigo-500 bg-indigo-500/5' 
                  : 'border-slate-800 hover:border-slate-700/80 bg-slate-950/20'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx"
                onChange={handleChange}
                className="hidden"
              />
              <UploadCloud size={40} className="text-indigo-400 animate-pulse" />
              <div className="text-center">
                <p className="text-xs font-semibold text-slate-300">Drag and drop your spreadsheet here</p>
                <p className="text-[10px] text-slate-500 mt-1">or click to browse local files (.xlsx only)</p>
              </div>
            </div>
          )}

          {/* Selected File Details */}
          {file && (
            <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <File className="text-indigo-400 shrink-0" size={24} />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-200 truncate">{file.name}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5 font-medium">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
              </div>
              {!uploading && (
                <button onClick={() => setFile(null)} className="text-slate-500 hover:text-slate-300">
                  <X size={16} />
                </button>
              )}
            </div>
          )}

          {/* Progress Bar */}
          {uploading && (
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center text-[10px] font-semibold text-slate-400 uppercase tracking-wide">
                <span>Uploading & Parsing file</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-850">
                <div 
                  className="bg-indigo-650 h-full rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Validation Errors panel */}
          {(errorList.length > 0 || errorDetail) && (
            <div className="bg-rose-950/40 border border-rose-500/20 text-rose-300 text-xs p-4 rounded-xl flex flex-col gap-2 max-h-[160px] overflow-y-auto">
              <div className="flex items-center gap-1.5 font-bold">
                <AlertTriangle size={14} className="text-rose-400 shrink-0" />
                <span>Spreadsheet Evaluation Errors</span>
              </div>
              {errorDetail && <p className="font-medium">{errorDetail}</p>}
              {errorList.length > 0 && (
                <ul className="list-disc pl-4 flex flex-col gap-1 font-medium">
                  {errorList.map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Buttons */}
          {file && !uploading && (
            <div className="flex justify-end gap-3 border-t border-slate-850 pt-4">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 bg-slate-950 border border-slate-800 hover:bg-slate-900 text-slate-350 text-xs rounded-xl font-semibold transition-all duration-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleUploadSubmit}
                className="px-4 py-2 bg-indigo-650 hover:bg-indigo-600 text-white text-xs rounded-xl flex items-center gap-2 font-bold transition-all duration-200"
              >
                Start Verification
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadModal;
