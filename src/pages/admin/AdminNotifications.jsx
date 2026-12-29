import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { apiRequest } from '../../api/client';

export default function AdminNotifications() {
  const [emails, setEmails] = useState([]);
  const [retrying, setRetrying] = useState(false);

  const load = () => {
    apiRequest('/admin/notifications/emails').then((r) => setEmails(r.emails || [])).catch(console.error);
  };

  useEffect(() => {
    load();
  }, []);

  const handleRetry = async () => {
    setRetrying(true);
    try {
      await apiRequest('/admin/notifications/emails/retry', { method: 'POST' });
      load();
    } finally {
      setRetrying(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate">Transactional Dispatch</p>
          <h1 className="text-2xl font-bold tracking-tight mt-1">Outbound Email Logs</h1>
        </div>
        <button type="button" onClick={handleRetry} disabled={retrying} className="btn-secondary">
          <RefreshCw className={`w-4 h-4 ${retrying ? 'animate-spin' : ''}`} /> Retry Failed Queue
        </button>
      </div>

      <div className="bg-white border border-hairline rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-alabaster border-b border-hairline font-mono text-xs uppercase text-slate">
                <th className="py-3.5 px-4">Order / Recipient</th>
                <th className="py-3.5 px-4">Subject</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Attempts</th>
                <th className="py-3.5 px-4">Diagnostics</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-xs">
              {emails.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center font-mono text-slate">
                    No transactional emails queued yet.
                  </td>
                </tr>
              ) : (
                emails.map((e) => (
                  <tr key={e.id}>
                    <td className="py-3.5 px-4 font-mono">
                      <div className="font-semibold text-ink">{e.order_number || '—'}</div>
                      <div className="text-slate">{e.recipient_email}</div>
                    </td>
                    <td className="py-3.5 px-4 text-sm text-ink">{e.subject}</td>
                    <td className="py-3.5 px-4 font-mono whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          e.status === 'SENT'
                            ? 'bg-moss/10 text-moss'
                            : e.status === 'FAILED'
                              ? 'bg-signal/10 text-signal'
                              : 'bg-amber/10 text-amber'
                        }`}
                      >
                        {e.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums">{e.attempts}</td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate max-w-xs">
                      {e.last_error && (
                        <div className="text-signal truncate" title={e.last_error}>
                          {e.last_error}
                        </div>
                      )}
                      {e.sent_at && (
                        <div className="text-moss whitespace-nowrap">
                          Sent {new Date(e.sent_at).toLocaleString()}
                        </div>
                      )}
                      {!e.last_error && !e.sent_at && <span>Queued</span>}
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
