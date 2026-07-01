import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { useToast } from '../hooks/useToast';
import { FileDown, RefreshCw, FileText, CheckCircle } from 'lucide-react';

const GeneratedReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await client.get('/api/reports/my-reports/');
      setReports(res.data);
    } catch (err) {
      addToast("Failed to fetch generated reports list.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleDownload = async (filename) => {
    try {
      addToast("Starting download...", "info");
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
      addToast("File downloaded successfully.", "success");
    } catch (err) {
      addToast("Download failed.", "error");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100">My Generated Reports</h2>
          <p className="text-xs text-slate-500 mt-0.5">List and download official sheets generated for your subjects</p>
        </div>
        <button 
          onClick={fetchReports}
          className="flex items-center gap-2 text-xs font-semibold bg-slate-900 border border-slate-800 text-slate-300 hover:text-slate-100 hover:bg-slate-850 px-3.5 py-2 rounded-xl transition-all duration-200"
        >
          <RefreshCw size={14} />
          Reload List
        </button>
      </div>

      {loading ? (
        <div className="h-[40vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
        </div>
      ) : reports.length === 0 ? (
        <div className="h-[30vh] border border-slate-800 border-dashed rounded-2xl flex items-center justify-center text-slate-500 text-sm">
          No generated reports found. Hit the "Generate Report" button on your subjects to compile files.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reports.map((rep) => (
            <div 
              key={rep.id}
              className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between hover:border-slate-700/80 transition-all duration-300 shadow-lg group"
            >
              <div className="flex flex-col gap-3.5 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold tracking-widest text-indigo-400 bg-indigo-950/60 border border-indigo-500/20 px-2.5 py-1 rounded-full uppercase">
                    {rep.subject_assignment_detail.subject_detail.subject_code}
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 bg-slate-950 border border-slate-800 px-2 py-0.5 rounded">
                    {rep.exam_type}
                  </span>
                </div>
                
                <div>
                  <h3 className="text-sm font-bold text-slate-200 leading-snug truncate" title={rep.subject_assignment_detail.subject_detail.subject_name}>
                    {rep.subject_assignment_detail.subject_detail.subject_name}
                  </h3>
                  <p className="text-[10px] text-slate-500 mt-1 font-semibold uppercase tracking-wide">
                    AY: {rep.subject_assignment_detail.academic_year} • Sem {rep.subject_assignment_detail.semester} • Sec {rep.subject_assignment_detail.section}
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-800/85 pt-4 flex flex-col gap-3">
                <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                  <span>Student Rows:</span>
                  <span className="text-slate-300">{rep.student_count} rows filled</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                  <span>Compiled At:</span>
                  <span className="text-slate-350">{new Date(rep.generated_at).toLocaleDateString()}</span>
                </div>
                
                <button
                  onClick={() => handleDownload(rep.generated_filename)}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-indigo-650 hover:bg-indigo-600 text-white text-xs rounded-xl font-bold transition-all duration-150 shadow-md shadow-indigo-950/20"
                >
                  <FileDown size={13} />
                  Download Spreadsheet
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GeneratedReports;
