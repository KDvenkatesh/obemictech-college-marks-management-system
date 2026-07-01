import React, { useState, useEffect } from 'react';
import client from '../api/client';
import { useToast } from '../hooks/useToast';
import { CheckCircle, AlertTriangle, RefreshCw, Calendar, FileText } from 'lucide-react';

const UploadHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await client.get('/api/uploads/my-history/');
      setHistory(res.data);
    } catch (err) {
      addToast("Failed to fetch upload history logs.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Upload History Logs</h2>
          <p className="text-xs text-slate-500 mt-0.5">Audit log of your marks spreadsheet submissions</p>
        </div>
        <button 
          onClick={fetchHistory}
          className="flex items-center gap-2 text-xs font-semibold bg-slate-900 border border-slate-800 text-slate-300 hover:text-slate-100 hover:bg-slate-850 px-3.5 py-2 rounded-xl transition-all duration-200"
        >
          <RefreshCw size={14} />
          Reload History
        </button>
      </div>

      {loading ? (
        <div className="h-[40vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
        </div>
      ) : history.length === 0 ? (
        <div className="h-[30vh] border border-slate-800 border-dashed rounded-2xl flex items-center justify-center text-slate-500 text-sm">
          No upload logs found. Drag and drop templates on the dashboard to begin.
        </div>
      ) : (
        <div className="border border-slate-800/60 rounded-2xl overflow-hidden shadow-xl bg-slate-900/20 backdrop-blur-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-900 border-b border-slate-800 text-slate-400 text-[10px] sm:text-xs font-bold uppercase tracking-wider">
                  <th className="py-4 px-6">Subject / Course</th>
                  <th className="py-4 px-6 text-center">Exam Type</th>
                  <th className="py-4 px-6">Filename</th>
                  <th className="py-4 px-6 text-center">Uploaded At</th>
                  <th className="py-4 px-6 text-center">Status</th>
                  <th className="py-4 px-6">Remarks / Error report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 text-xs sm:text-sm text-slate-350">
                {history.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-900/30 transition-colors duration-150">
                    <td className="py-4 px-6">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-200">
                          {record.subject_assignment_detail.subject_detail.subject_code}
                        </span>
                        <span className="text-[10px] text-slate-500 mt-0.5 font-medium truncate max-w-xs">
                          {record.subject_assignment_detail.subject_detail.subject_name} (Sec {record.subject_assignment_detail.section})
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-center font-bold text-slate-400">
                      {record.exam_type}
                    </td>
                    <td className="py-4 px-6 truncate max-w-xs font-medium text-slate-400" title={record.original_filename}>
                      {record.original_filename}
                    </td>
                    <td className="py-4 px-6 text-center font-medium text-slate-500">
                      {new Date(record.uploaded_at).toLocaleString()}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <div className="flex justify-center">
                        {record.upload_status === 'SUCCESS' ? (
                          <div className="flex items-center gap-1 px-2.5 py-1 bg-emerald-950/60 border border-emerald-500/20 text-emerald-400 rounded-full text-[10px] font-bold">
                            <CheckCircle size={10} />
                            Success
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 px-2.5 py-1 bg-rose-950/60 border border-rose-500/20 text-rose-400 rounded-full text-[10px] font-bold">
                            <AlertTriangle size={10} />
                            Failed
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 font-medium text-slate-500 whitespace-pre-wrap max-w-xs">
                      {record.remarks || 'Successfully verified.'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadHistory;
