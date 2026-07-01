import React, { useState, useEffect, useContext } from 'react';
import client from '../api/client';
import { useToast } from '../hooks/useToast';
import { AuthContext } from '../contexts/AuthContext';
import { FileDown, FileText, CheckCircle, AlertTriangle, Loader2 } from 'lucide-react';

const Reports = () => {
  const { user } = useContext(AuthContext);
  const [assignments, setAssignments] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  // Form Fields
  const [formAsg, setFormAsg] = useState('');
  const [formExam, setFormExam] = useState('MID1');

  // Warnings display
  const [warnings, setWarnings] = useState([]);

  const { addToast } = useToast();
  
  const isManagement = user?.role === 'MANAGEMENT';

  const loadData = async () => {
    setLoading(true);
    try {
      const [asgRes, repRes] = await Promise.all([
        client.get('/api/subjects/assignments/'),
        client.get('/api/reports/list/')
      ]);
      setAssignments(asgRes.data);
      setReports(repRes.data);
      
      if (asgRes.data.length > 0) {
        setFormAsg(asgRes.data[0].id);
      }
    } catch (err) {
      addToast("Failed to fetch reports details.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (isManagement) return;
    if (!formAsg) {
      addToast("Please select a subject assignment mapping.", "warning");
      return;
    }

    setGenerating(true);
    setWarnings([]);
    try {
      const res = await client.post('/api/reports/generate/', {
        assignment_id: parseInt(formAsg),
        exam_type: formExam
      });
      
      const { report, warnings: warnList } = res.data;
      setReports([report, ...reports]);
      setWarnings(warnList);
      
      if (warnList.length > 0) {
        addToast("Report generated with warnings for missing students.", "warning");
      } else {
        addToast("Official Excel report compiled successfully.", "success");
      }
    } catch (err) {
      addToast(err.response?.data?.detail || "Report generation failed. Please check marks files.", "error");
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = async (filename) => {
    try {
      addToast("Starting file download...", "info");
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
      addToast("Download completed successfully.", "success");
    } catch (err) {
      addToast("Failed to download file.", "error");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold text-slate-100">Official Reports</h2>
        <p className="text-xs text-slate-500 mt-0.5">Generate and download official college internal sheets</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Generator Controls */}
        {!isManagement && (
          <div className="lg:col-span-1 bg-slate-900 border border-slate-800/80 p-6 rounded-2xl shadow-xl flex flex-col gap-5 h-max">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <FileText size={16} className="text-indigo-400" />
              <span>Generate Report</span>
            </h3>

          <form onSubmit={handleGenerate} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-slate-400 font-semibold tracking-wide">Course Allocation</label>
              <select 
                value={formAsg} 
                onChange={(e) => setFormAsg(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
              >
                {assignments.map(asg => (
                  <option key={asg.id} value={asg.id}>
                    {asg.subject_detail.subject_code} - {asg.subject_detail.subject_name} (Sec {asg.section})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-slate-400 font-semibold tracking-wide">Exam Type</label>
              <select 
                value={formExam} 
                onChange={(e) => setFormExam(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500"
              >
                <option value="MID1">Mid-Term 1</option>
                <option value="MID2">Mid-Term 2</option>
              </select>
            </div>

            <button 
              type="submit"
              disabled={generating || assignments.length === 0}
              className="w-full mt-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-650 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-2 text-xs"
            >
              {generating ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Compiling layout...</span>
                </>
              ) : (
                <span>Compile Official Excel</span>
              )}
            </button>
          </form>

          {/* Warnings Alert panel */}
          {warnings.length > 0 && (
            <div className="bg-amber-950/40 border border-amber-500/20 text-amber-300 text-xs p-4 rounded-xl flex flex-col gap-2">
              <div className="flex items-center gap-1.5 font-bold">
                <AlertTriangle size={14} className="text-amber-400 shrink-0" />
                <span>Validation Warnings</span>
              </div>
              <ul className="list-disc pl-4 flex flex-col gap-1.5 font-medium leading-relaxed">
                {warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
        )}

        {/* Generated Files Table */}
        <div className={`${isManagement ? 'lg:col-span-3' : 'lg:col-span-2'} bg-slate-900 border border-slate-800/80 p-6 rounded-2xl shadow-xl flex flex-col gap-4`}>
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            Generated Reports
          </h3>

          {loading ? (
            <div className="h-[30vh] flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
            </div>
          ) : reports.length === 0 ? (
            <div className="h-[25vh] border border-slate-800 border-dashed rounded-xl flex items-center justify-center text-slate-500 text-xs">
              No compiled sheets found. Select parameters to generate.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4 text-center">Exam</th>
                    <th className="py-3 px-4 text-center">Students</th>
                    <th className="py-3 px-4 text-center">Date</th>
                    <th className="py-3 px-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/30 text-slate-300">
                  {reports.map((rep) => (
                    <tr key={rep.id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-indigo-400">{rep.subject_assignment_detail.subject_detail.subject_code}</span>
                          <span className="text-slate-400 mt-0.5 truncate max-w-xs">{rep.subject_assignment_detail.subject_detail.subject_name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center font-semibold text-slate-400">
                        {rep.exam_type}
                      </td>
                      <td className="py-3 px-4 text-center font-medium">
                        {rep.student_count} rows
                      </td>
                      <td className="py-3 px-4 text-center text-slate-500 font-medium">
                        {new Date(rep.generated_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => handleDownload(rep.generated_filename)}
                          className="inline-flex items-center gap-1 bg-slate-950 border border-slate-800 hover:bg-slate-850 text-[10px] text-slate-300 px-3 py-1.5 rounded-lg transition-colors font-bold uppercase"
                        >
                          <FileDown size={12} />
                          Download
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;
