import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ShieldCheck, Database, FileSpreadsheet, CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import { datasetService } from '../services/datasetService';

export const DatasetDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const datasetId = parseInt(id || '0', 10);

  const [activeTab, setActiveTab] = useState<'preview' | 'versions' | 'validation'>('preview');

  const { data: dataset, isLoading: isDetailLoading } = useQuery({
    queryKey: ['datasetDetail', datasetId],
    queryFn: () => datasetService.getDatasetById(datasetId),
    enabled: datasetId > 0,
  });

  const { data: preview, isLoading: isPreviewLoading } = useQuery({
    queryKey: ['datasetPreview', datasetId],
    queryFn: () => datasetService.getDatasetPreview(datasetId),
    enabled: datasetId > 0,
  });

  if (isDetailLoading) {
    return (
      <div className="p-8 text-center text-brand-mint font-mono text-xs animate-pulse">
        LOADING DATASET METADATA...
      </div>
    );
  }

  if (!dataset) {
    return (
      <div className="p-8 text-center text-status-danger font-mono text-xs">
        Dataset record not found.
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-brand-border/60 pb-4">
        <button
          onClick={() => navigate('/datasets')}
          className="px-3 py-1.5 rounded-lg bg-card hover:bg-card-hover border border-brand-border text-xs text-content-secondary hover:text-brand-mint flex items-center gap-2 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Datasets</span>
        </button>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-emerald/15 border border-brand-emerald/30 text-brand-mint text-xs font-mono">
          <ShieldCheck className="w-4 h-4 text-brand-bright" />
          <span>DATASET METADATA VERIFIED</span>
        </div>
      </div>

      {/* Hero Header */}
      <div className="p-6 md:p-8 rounded-2xl bg-card border border-brand-border space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded bg-brand-emerald/20 text-brand-mint text-[11px] font-mono mb-2">
              {dataset.filename}
            </div>
            <h1 className="text-2xl font-extrabold text-content-primary tracking-wide">{dataset.name}</h1>
            <p className="text-xs text-content-muted">Uploaded By: {dataset.uploaded_by_name} | {new Date(dataset.uploaded_at).toLocaleString()}</p>
          </div>
          <div className="text-right font-mono">
            <span className="px-2.5 py-1 rounded bg-brand-emerald/20 text-brand-mint text-xs font-bold border border-brand-emerald/40 uppercase">
              {dataset.status}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl bg-background-secondary border border-brand-border text-xs font-mono">
          <div><span className="text-content-muted block text-[10px]">TOTAL ROWS:</span> {dataset.row_count.toLocaleString()}</div>
          <div><span className="text-content-muted block text-[10px]">COLUMNS:</span> {dataset.column_count}</div>
          <div><span className="text-content-muted block text-[10px]">VALID RECORDS:</span> <span className="text-brand-bright font-bold">{dataset.valid_records}</span></div>
          <div><span className="text-content-muted block text-[10px]">INVALID RECORDS:</span> <span className="text-status-warning font-bold">{dataset.invalid_records}</span></div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-brand-border/60 text-xs font-mono gap-4">
        {[
          { id: 'preview', label: 'DATA PREVIEW ROWS' },
          { id: 'versions', label: `VERSION HISTORY (${dataset.versions.length})` },
          { id: 'validation', label: 'VALIDATION REPORT' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`pb-3 px-1 border-b-2 font-semibold transition-all ${
              activeTab === tab.id
                ? 'border-brand-emerald text-brand-mint'
                : 'border-transparent text-content-muted hover:text-content-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Preview Tab */}
      {activeTab === 'preview' && (
        <div className="p-6 rounded-xl bg-card border border-brand-border">
          {isPreviewLoading ? (
            <div className="py-8 text-center text-brand-mint font-mono text-xs">Loading row preview...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead>
                  <tr className="border-b border-brand-border/80 text-content-muted font-mono uppercase text-[11px]">
                    {preview?.columns.map((col: string) => (
                      <th key={col} className="py-3 px-4">{col.replace('_', ' ')}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border/40">
                  {preview?.rows.map((row: any, idx: number) => (
                    <tr key={idx} className="hover:bg-card-hover/80">
                      <td className="py-3 px-4 font-mono text-brand-bright font-bold">{row.athlete_code}</td>
                      <td className="py-3 px-4 text-content-primary">{row.sport}</td>
                      <td className="py-3 px-4 font-mono text-content-muted">{row.test_date}</td>
                      <td className="py-3 px-4 font-mono font-bold text-status-warning">{row.biological_score}</td>
                      <td className="py-3 px-4 font-mono text-[10px]">
                        <span className={`px-2 py-0.5 rounded ${row.status === 'VALID' ? 'bg-brand-emerald/20 text-brand-mint' : 'bg-status-warning/20 text-status-warning'}`}>
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Version History Tab */}
      {activeTab === 'versions' && (
        <div className="p-6 rounded-xl bg-card border border-brand-border space-y-3">
          <h3 className="text-xs font-mono font-bold text-content-primary uppercase">Dataset Version History</h3>
          <div className="space-y-2">
            {dataset.versions.map((ver) => (
              <div key={ver.id} className="p-4 rounded bg-background-secondary border border-brand-border flex items-center justify-between text-xs font-mono">
                <div>
                  <span className="text-brand-bright font-bold">Version {ver.version_number}</span> — {ver.filename}
                </div>
                <div className="text-content-muted">
                  {ver.row_count} rows | {new Date(ver.created_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
