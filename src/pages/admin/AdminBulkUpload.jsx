import React, { useState, useEffect } from 'react';
import { Upload, Download, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { apiRequest, downloadFile } from '../../api/client';

export default function AdminBulkUpload() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [report, setReport] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');

  const loadHistory = () => {
    apiRequest('/admin/bulk/history').then((r) => setHistory(r.history || [])).catch(console.error);
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setError('');
    setReport(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiRequest('/admin/bulk/upload', { method: 'POST', body: fd, isFormData: true });
      setReport(res);
      loadHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const exportErrorLog = () => {
    if (!report?.errors?.length) return;
    const blob = new Blob([JSON.stringify(report.errors, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bulk_upload_errors_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate">Catalog Import</p>
          <h1 className="text-2xl font-bold tracking-tight mt-1">CSV / Excel Bulk Product Upload</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => downloadFile('/admin/bulk/template?format=csv', 'nordfeld_products_template.csv')}
            className="btn-secondary"
          >
            <Download className="w-4 h-4" /> .CSV Template
          </button>
          <button
            type="button"
            onClick={() => downloadFile('/admin/bulk/template?format=xlsx', 'nordfeld_products_template.xlsx')}
            className="btn-secondary"
          >
            <Download className="w-4 h-4" /> .XLSX Template
          </button>
        </div>
      </div>

      <form onSubmit={handleUpload} className="bg-white border border-hairline rounded-2xl p-6 space-y-4">
        <p className="text-sm text-slate leading-relaxed">
          Upload a <span className="font-mono text-ink">.csv</span> or <span className="font-mono text-ink">.xlsx</span> catalog sheet. Valid rows are upserted atomically by SKU; invalid rows are isolated with exact row numbers and validation errors.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <input
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="input-field font-mono text-xs py-2.5"
          />
          <button type="submit" disabled={!file || uploading} className="btn-primary shrink-0">
            <Upload className="w-4 h-4" /> {uploading ? 'Uploading...' : 'Run Import'}
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl border border-signal bg-signal/5 text-xs font-mono text-signal">
            {error}
          </div>
        )}
      </form>

      {report && (
        <div className="bg-white border border-ink rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
            <div className="flex items-center gap-2">
              {report.failed === 0 ? (
                <CheckCircle2 className="w-5 h-5 text-moss" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-signal" />
              )}
              <span className="font-mono text-sm font-bold uppercase">{report.status}</span>
              <span className="font-mono text-xs text-slate">({report.filename})</span>
            </div>
            <div className="flex gap-4 font-mono text-xs tabular-nums">
              <span>TOTAL: {report.totalRows}</span>
              <span className="text-moss font-semibold">SUCCEEDED: {report.succeeded}</span>
              <span className="text-signal font-semibold">FAILED: {report.failed}</span>
            </div>
          </div>

          {report.errors?.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-signal">
                  Row-Level Validation Errors
                </h3>
                <button type="button" onClick={exportErrorLog} className="btn-secondary py-2 px-4 text-xs">
                  Export Error Log (.JSON)
                </button>
              </div>
              <div className="border border-hairline rounded-xl divide-y divide-hairline max-h-80 overflow-y-auto">
                {report.errors.map((err, i) => (
                  <div key={i} className="p-3 text-xs font-mono flex flex-wrap sm:flex-nowrap gap-4">
                    <span className="text-signal font-bold shrink-0">ROW {err.row}</span>
                    <span className="text-slate shrink-0 w-28 truncate">{err.sku || '—'}</span>
                    <ul className="list-disc pl-4 space-y-0.5 text-ink">
                      {err.reasons.map((r, j) => (
                        <li key={j}>{r}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Upload History */}
      <div className="bg-white border border-hairline rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 bg-alabaster border-b border-hairline text-xs font-semibold uppercase tracking-wider text-slate">
          Recent Import Runs
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-hairline font-mono text-xs uppercase text-slate">
                <th className="py-3 px-5">Filename</th>
                <th className="py-3 px-5 text-right">Succeeded</th>
                <th className="py-3 px-5 text-right">Failed</th>
                <th className="py-3 px-5 text-right">Total</th>
                <th className="py-3 px-5 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline font-mono text-xs">
              {history.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-6 text-center text-slate">
                    No bulk imports executed yet.
                  </td>
                </tr>
              ) : (
                history.map((h) => (
                  <tr key={h.id}>
                    <td className="py-3 px-5 font-semibold text-ink">{h.filename}</td>
                    <td className="py-3 px-5 text-right text-moss tabular-nums">{h.succeeded_rows}</td>
                    <td className="py-3 px-5 text-right text-signal tabular-nums">{h.failed_rows}</td>
                    <td className="py-3 px-5 text-right text-ink tabular-nums">{h.total_rows}</td>
                    <td className="py-3 px-5 text-right text-slate whitespace-nowrap">
                      {new Date(h.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
