import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Database, ShieldCheck, Search, Filter, Upload, FileSpreadsheet, CheckCircle2, AlertTriangle, ChevronRight, Eye
} from 'lucide-react';
import { datasetService } from '../services/datasetService';
import { Dataset } from '../types';

export const DataManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [newDatasetName, setNewDatasetName] = useState('');
  const [newFilename, setNewFilename] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const { data: datasets, isLoading } = useQuery({
    queryKey: ['datasetsList', statusFilter],
    queryFn: () => datasetService.getDatasets(statusFilter !== 'all' ? statusFilter : undefined),
  });

  const uploadMutation = useMutation({
    mutationFn: (data: { name: string; filename: string }) =>
      datasetService.uploadDataset(data.name, data.filename),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['datasetsList'] });
      setNewDatasetName('');
      setNewFilename('');
      setIsUploading(false);
    },
  });

  const filteredDatasets = datasets?.filter((d) =>
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.filename.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const totalRows = datasets?.reduce((acc, d) => acc + d.row_count, 0) || 0;
  const totalValid = datasets?.reduce((acc, d) => acc + d.valid_records, 0) || 0;
  const totalInvalid = datasets?.reduce((acc, d) => acc + d.invalid_records, 0) || 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header & Hero */}
      <div className="relative rounded-2xl bg-card border border-brand-border p-6 md:p-8 overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-card-subtle">
        <div 
          className="absolute right-0 top-0 bottom-0 w-full md:w-1/2 opacity-25 bg-cover bg-right bg-no-repeat pointer-events-none"
          style={{ backgroundImage: `url('/images/datasets/dataset-analysis.svg')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-card via-card/90 to-transparent pointer-events-none" />

        <div className="relative z-10 space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-emerald/15 border border-brand-emerald/30 text-brand-mint text-xs font-mono">
            <ShieldCheck className="w-4 h-4 text-brand-bright" />
            <span>DATA INTELLIGENCE OPERATIONS</span>
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold text-content-primary tracking-wide">
            DATASET MANAGEMENT WORKSPACE
          </h1>
          <p className="text-xs md:text-sm font-mono text-content-muted">
            CSV dataset ingest, integrity validation, version tracking, and analytical feature mapping.
          </p>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-card border border-brand-border space-y-1">
          <span className="text-[11px] font-mono text-content-muted uppercase block">Total Datasets</span>
          <div className="text-2xl font-extrabold font-mono text-brand-mint">{datasets?.length ?? 0}</div>
        </div>
        <div className="p-4 rounded-xl bg-card border border-brand-border space-y-1">
          <span className="text-[11px] font-mono text-content-muted uppercase block">Processed Rows</span>
          <div className="text-2xl font-extrabold font-mono text-brand-bright">{totalRows.toLocaleString()}</div>
        </div>
        <div className="p-4 rounded-xl bg-card border border-brand-border space-y-1">
          <span className="text-[11px] font-mono text-content-muted uppercase block">Valid Records</span>
          <div className="text-2xl font-extrabold font-mono text-status-success">{totalValid.toLocaleString()}</div>
        </div>
        <div className="p-4 rounded-xl bg-card border border-brand-border space-y-1">
          <span className="text-[11px] font-mono text-content-muted uppercase block">Invalid Records</span>
          <div className="text-2xl font-extrabold font-mono text-status-warning">{totalInvalid}</div>
        </div>
      </div>

      {/* Interactive Dataset Ingest Component */}
      <div className="p-6 rounded-xl bg-card border border-brand-border space-y-4">
        <div className="flex items-center gap-2 border-b border-brand-border/60 pb-3">
          <Upload className="w-4 h-4 text-brand-emerald" />
          <h3 className="text-xs font-mono font-bold text-content-primary uppercase">Dataset Ingest & Integrity Validation Vault</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Dataset Name (e.g. WADA Testing Master 2026)"
            value={newDatasetName}
            onChange={(e) => setNewDatasetName(e.target.value)}
            className="px-3 py-2 rounded bg-background-secondary border border-brand-border text-xs text-content-primary outline-none"
          />
          <input
            type="text"
            placeholder="Filename (e.g. testing_catalog_q1.csv)"
            value={newFilename}
            onChange={(e) => setNewFilename(e.target.value)}
            className="px-3 py-2 rounded bg-background-secondary border border-brand-border text-xs text-content-primary outline-none"
          />
          <button
            disabled={!newDatasetName.trim() || uploadMutation.isPending}
            onClick={() => uploadMutation.mutate({ name: newDatasetName, filename: newFilename || 'testing_catalog_q1.csv' })}
            className="px-4 py-2 rounded bg-brand-emerald hover:bg-brand-bright text-white text-xs font-semibold shadow-emerald-glow disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Validate & Ingest Dataset</span>
          </button>
        </div>
      </div>

      {/* Datasets Table */}
      <div className="p-6 rounded-xl bg-card border border-brand-border">
        {isLoading ? (
          <div className="py-12 text-center text-brand-mint font-mono text-xs animate-pulse">
            LOADING DATASET REGISTRY...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="border-b border-brand-border/80 text-content-muted font-mono uppercase text-[11px]">
                  <th className="py-3 px-4">Dataset Name</th>
                  <th className="py-3 px-4">Filename</th>
                  <th className="py-3 px-4">Row Count</th>
                  <th className="py-3 px-4">Valid / Invalid</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Uploaded By</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/40">
                {filteredDatasets.map((ds) => (
                  <tr
                    key={ds.id}
                    onClick={() => navigate(`/datasets/${ds.id}`)}
                    className="hover:bg-card-hover/80 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-bold text-content-primary">{ds.name}</td>
                    <td className="py-3.5 px-4 font-mono text-brand-mint font-bold">{ds.filename}</td>
                    <td className="py-3.5 px-4 font-mono text-content-primary">{ds.row_count.toLocaleString()}</td>
                    <td className="py-3.5 px-4 font-mono">
                      <span className="text-brand-bright font-bold">{ds.valid_records}</span> / <span className="text-status-warning">{ds.invalid_records}</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono uppercase text-[10px]">
                      <span className="px-2 py-0.5 rounded bg-brand-emerald/20 text-brand-mint font-bold border border-brand-emerald/40">
                        {ds.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-content-muted">{ds.uploaded_by_name || 'System Uploader'}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/datasets/${ds.id}`);
                        }}
                        className="px-3 py-1 rounded bg-brand-emerald/20 hover:bg-brand-emerald text-brand-mint hover:text-white text-[11px] font-semibold transition-all inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>INSPECT</span>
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
  );
};
