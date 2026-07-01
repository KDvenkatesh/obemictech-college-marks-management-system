import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { useToast } from '../hooks/useToast';
import UploadModal from '../components/UploadModal';
import { AlertTriangle, CheckCircle, Download, FileSpreadsheet, Loader2, Upload, X } from 'lucide-react';

const FacultyDashboard = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Upload Modal States
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedAsgId, setSelectedAsgId] = useState(null);
  const [selectedExamType, setSelectedExamType] = useState('MID1');

  // Report Generation Modal States
  const [genOpen, setGenOpen] = useState(false);
  const [genAsgId, setGenAsgId] = useState(null);
  const [genExamType, setGenExamType] = useState('MID1');
  const [generating, setGenerating] = useState(false);
  const [warnings, setWarnings] = useState([]);
  const [successReport, setSuccessReport] = useState(null);

  const { addToast } = useToast();

  const fetchAssignments = async () => {
    setLoading(true);
    try {
      const res = await client.get('/api/subjects/my-assignments/');
      setAssignments(res.data);
    } catch (err) {
      addToast("Failed to fetch assigned subjects list.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  const handleDownloadTemplate = async (asgId, subjectCode) => {
    try {
      addToast("Downloading marks template...", "info");
      const res = await client.get(`/api/uploads/template/download/?assignment_id=${asgId}`, {
        responseType: 'blob'
      });

      const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', `template_${subjectCode}_ASG${asgId}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
      addToast("Template downloaded successfully.", "success");
    } catch (err) {
      addToast("Failed to download template.", "error");
    }
  };

  const handleOpenUpload = (asgId, examType) => {
    setSelectedAsgId(asgId);
    setSelectedExamType(examType);
    setUploadOpen(true);
  };

  const handleOpenGenerate = (asgId) => {
    setGenAsgId(asgId);
    setGenExamType('MID1');
    setWarnings([]);
    setSuccessReport(null);
    setGenOpen(true);
  };

  const handleGenerateReport = async (e) => {
    e.preventDefault();
    setGenerating(true);
    setWarnings([]);
    setSuccessReport(null);
    try {
      const res = await client.post('/api/reports/generate/', {
        assignment_id: genAsgId,
        exam_type: genExamType
      });
      const { report, warnings: warnList } = res.data;
      setSuccessReport(report);
      setWarnings(warnList || []);
      
      if ((warnList || []).length > 0) {
        addToast("Report generated with some warnings for missing students.", "warning");
      } else {
        addToast("Official report compiled successfully.", "success");
      }
    } catch (err) {
      addToast(err.response?.data?.detail || "Report generation failed. Please verify marks uploads.", "error");
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadGenerated = async (filename) => {
    try {
      addToast("Downloading report file...", "info");
      const res = await client.get(`/api/reports/download/${filename}/`, {
        responseType: 'blob'
      });

      const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
      addToast("Report downloaded successfully.", "success");
    } catch (err) {
      addToast("Download failed.", "error");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold text-slate-100">My Subjects</h2>
        <p className="text-xs text-slate-500 mt-0.5">Upload marks sheets and compile official reports</p>
      </div>

      {loading ? (
        <div className="h-[40vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
        </div>
      ) : assignments.length === 0 ? (
        <div className="h-[30vh] border border-slate-800 border-dashed rounded-2xl flex items-center justify-center text-slate-500 text-sm">
          No subject assignments mapped to your faculty profile.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assignments.map((asg) => (
            <div 
              key={asg.id}
              className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between hover:border-slate-700/80 transition-all duration-300 shadow-lg"
            >
              <div className="flex flex-col gap-3.5 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold tracking-widest text-indigo-400 bg-indigo-950/60 border border-indigo-500/20 px-2.5 py-1 rounded-full uppercase">
                    {asg.subject_detail.subject_code}
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 uppercase">
                    Sec {asg.section} • Year {asg.subject_detail.year}
                  </span>
                </div>
                
                <div>
                  <h3 className="text-sm font-bold text-slate-200 leading-snug">{asg.subject_detail.subject_name}</h3>
                  <p className="text-[10px] text-slate-500 font-semibold mt-1 uppercase tracking-wide">
                    AY: {asg.academic_year} • Semester {asg.semester}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-2 pt-4 border-t border-slate-800/85">
                <button
                  onClick={() => handleDownloadTemplate(asg.id, asg.subject_detail.subject_code)}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-slate-950 border border-slate-800 hover:bg-slate-900 hover:text-slate-100 text-slate-350 text-xs rounded-xl font-semibold transition-all duration-150"
                >
                  <Download size={13} />
                  Download Excel Template
                </button>
                
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleOpenUpload(asg.id, 'MID1')}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 bg-slate-950 border border-slate-800 hover:bg-slate-900 hover:text-slate-100 text-slate-350 text-xs rounded-xl font-semibold transition-all duration-150"
                  >
                    <Upload size={13} />
                    Upload MID1
                  </button>
                  <button
                    onClick={() => handleOpenUpload(asg.id, 'MID2')}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 bg-slate-950 border border-slate-800 hover:bg-slate-900 hover:text-slate-100 text-slate-350 text-xs rounded-xl font-semibold transition-all duration-150"
                  >
                    <Upload size={13} />
                    Upload MID2
                  </button>
                </div>

                <button
                  onClick={() => handleOpenGenerate(asg.id)}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-indigo-650 hover:bg-indigo-600 text-white text-xs rounded-xl font-bold transition-all duration-150 shadow-md shadow-indigo-950/20"
                >
                  <FileSpreadsheet size={13} />
                  Generate Official Report
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Drag/Drop Modal */}
      <UploadModal 
        isOpen={uploadOpen} 
        onClose={() => setUploadOpen(false)}
        assignmentId={selectedAsgId}
        examType={selectedExamType}
        onSuccess={fetchAssignments}
      />

      {/* Generate Report Selection Modal */}
      {genOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl animate-slide-in">
            <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
              <h3 className="font-bold text-slate-200 text-sm tracking-wide">
                Select Exam for Report Compilation
              </h3>
              <button onClick={() => setGenOpen(false)} className="text-slate-500 hover:text-slate-300">
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleGenerateReport} className="p-6 flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-slate-400 font-semibold tracking-wide">Exam Term</label>
                <select 
                  value={genExamType} 
                  onChange={(e) => setGenExamType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
                >
                  <option value="MID1">Mid-Term 1</option>
                  <option value="MID2">Mid-Term 2</option>
                </select>
              </div>

              {!successReport && (
                <button
                  type="submit"
                  disabled={generating}
                  className="w-full bg-indigo-650 hover:bg-indigo-600 disabled:bg-indigo-750 text-white font-bold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
                >
                  {generating ? (
                    <>
                      <Loader2 size={13} className="animate-spin" />
                      <span>Compiling workbook...</span>
                    </>
                  ) : (
                    <span>Generate Official Sheet</span>
                  )}
                </button>
              )}

              {/* Warnings display */}
              {warnings.length > 0 && (
                <div className="bg-amber-950/40 border border-amber-500/20 text-amber-300 text-[11px] p-4 rounded-xl flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5 font-bold">
                    <AlertTriangle size={14} className="text-amber-400 shrink-0" />
                    <span>Warnings Mismatch:</span>
                  </div>
                  <ul className="list-disc pl-4 flex flex-col gap-1 leading-relaxed font-medium">
                    {warnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Generation Completed Success Box */}
              {successReport && (
                <div className="bg-emerald-950/40 border border-emerald-500/20 text-emerald-300 text-xs p-4 rounded-xl flex flex-col gap-3">
                  <div className="flex items-center gap-1.5 font-bold">
                    <CheckCircle size={14} className="text-emerald-400 shrink-0" />
                    <span>Report Generated Successfully!</span>
                  </div>
                  <p className="text-[10px] text-emerald-400 font-semibold leading-relaxed">
                    Filename: {successReport.generated_filename} <br/>
                    Student records populated: {successReport.student_count}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      handleDownloadGenerated(successReport.generated_filename);
                      setGenOpen(false);
                    }}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-555 text-white rounded-lg font-bold text-xs transition-colors text-center"
                  >
                    Download Compiled Excel Sheet
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyDashboard;
