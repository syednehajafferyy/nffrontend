import React, { useEffect, useState } from 'react';
import { Cpu, Play, Check, RotateCcw } from 'lucide-react';
import { apiRequest } from '../../api/client';

export default function AdminAiPricing() {
  const [logs, setLogs] = useState([]);
  const [running, setRunning] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [autoApply, setAutoApply] = useState(false);
  const [bannerMsg, setBannerMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const load = () => {
    apiRequest('/admin/pricing/logs')
      .then((r) => setLogs(r.logs || []))
      .catch((err) => setErrorMsg(err.message));
  };

  useEffect(() => {
    load();
  }, []);

  const handleRunNow = async () => {
    setRunning(true);
    setBannerMsg('');
    setErrorMsg('');
    try {
      const res = await apiRequest('/admin/pricing/run', { method: 'POST', body: { autoApply } });
      setBannerMsg(
        `Batch ${res.batchId} completed: evaluated ${res.evaluatedCount} active SKUs (autoApply=${res.autoApplied}).`
      );
      load();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to run AI pricing job.');
    } finally {
      setRunning(false);
    }
  };

  const handleApply = async (id) => {
    setActionId(id);
    setErrorMsg('');
    try {
      const res = await apiRequest(`/admin/pricing/logs/${id}/apply`, { method: 'POST' });
      setBannerMsg(`Applied price $${Number(res.log.new_price).toFixed(2)} for ${res.log.sku}.`);
      load();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to apply price recommendation.');
    } finally {
      setActionId(null);
    }
  };

  const handleRollback = async (id) => {
    setActionId(id);
    setErrorMsg('');
    try {
      const res = await apiRequest(`/admin/pricing/logs/${id}/rollback`, { method: 'POST' });
      setBannerMsg(`Rolled back ${res.log.sku} to $${Number(res.log.old_price).toFixed(2)}.`);
      load();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to roll back price adjustment.');
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-hairline pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate">Automated Dynamic Pricing</p>
          <h1 className="text-2xl font-bold tracking-tight mt-1">AI Pricing Engine & Audit Trail</h1>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 font-mono text-xs text-slate cursor-pointer">
            <input
              type="checkbox"
              checked={autoApply}
              onChange={(e) => setAutoApply(e.target.checked)}
              className="accent-ink w-4 h-4 rounded"
            />
            AUTO-APPLY
          </label>
          <button type="button" onClick={handleRunNow} disabled={running} className="btn-signal">
            <Play className="w-4 h-4" /> {running ? 'Evaluating Catalog...' : 'Run AI Pricing Now'}
          </button>
        </div>
      </div>

      <div className="bg-white border border-hairline rounded-2xl p-4 flex items-center gap-3 text-xs font-mono text-slate">
        <Cpu className="w-4 h-4 text-ink shrink-0" />
        <span>
          Hard Guardrails Enforced:{' '}
          <strong className="text-ink">cost_price + min_margin &le; new_price &le; max_cap</strong> at both service handler and PostgreSQL CHECK constraint layers.
        </span>
      </div>

      {bannerMsg && (
        <div className="p-3.5 rounded-xl bg-moss/10 border border-moss/30 text-moss font-mono text-xs">
          {bannerMsg}
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-signal/5 border border-signal text-signal font-mono text-xs">
          {errorMsg}
        </div>
      )}

      <div className="bg-white border border-hairline rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-alabaster border-b border-hairline font-mono text-xs uppercase text-slate">
                <th className="py-3.5 px-4">SKU / Batch</th>
                <th className="py-3.5 px-4 text-right">Old &rarr; New</th>
                <th className="py-3.5 px-4 text-right">Guardrails</th>
                <th className="py-3.5 px-4">Model & Reasoning</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-xs">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center font-mono text-slate">
                    No AI pricing runs yet. Click &ldquo;Run AI Pricing Now&rdquo; to evaluate the catalog.
                  </td>
                </tr>
              ) : (
                logs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-semibold text-ink">{l.sku}</div>
                      <div className="text-slate truncate max-w-[160px]">{l.product_name}</div>
                      <div className="font-mono text-xs text-slate mt-0.5">{l.run_batch_id}</div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                      <span className="text-slate">${Number(l.old_price).toFixed(2)}</span>
                      <span className="mx-1.5">&rarr;</span>
                      <span className="font-bold text-ink">${Number(l.new_price).toFixed(2)}</span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs text-slate tabular-nums whitespace-nowrap">
                      <div>
                        [${Number(l.floor_guardrail).toFixed(0)} &ndash; ${Number(l.cap_guardrail).toFixed(0)}]
                      </div>
                      {l.guardrail_clamped && (
                        <span className="text-signal font-semibold">
                          CLAMPED (AI ${Number(l.recommended_price).toFixed(2)})
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-mono text-xs uppercase text-slate">{l.model_name}</div>
                      <p className="text-ink leading-snug mt-0.5">{l.reasoning_summary}</p>
                    </td>
                    <td className="py-3.5 px-4 font-mono whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          l.status === 'APPLIED'
                            ? 'bg-moss/10 text-moss'
                            : l.status === 'ROLLED_BACK'
                              ? 'bg-alabaster text-slate'
                              : 'bg-amber/10 text-amber'
                        }`}
                      >
                        {l.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {l.status === 'PENDING_REVIEW' && (
                        <button
                          type="button"
                          disabled={actionId === l.id}
                          onClick={() => handleApply(l.id)}
                          className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 bg-ink text-white text-xs font-semibold hover:bg-moss transition-colors disabled:opacity-40"
                        >
                          <Check className="w-3.5 h-3.5" /> Accept
                        </button>
                      )}
                      {l.status === 'APPLIED' && (
                        <button
                          type="button"
                          disabled={actionId === l.id}
                          onClick={() => handleRollback(l.id)}
                          className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 border border-signal text-signal text-xs font-semibold hover:bg-signal hover:text-white transition-colors disabled:opacity-40"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Rollback
                        </button>
                      )}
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
