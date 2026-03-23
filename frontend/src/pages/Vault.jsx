import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Shield, Upload, FileText, Image, File, Trash2, Download,
  Plus, Search, Filter, X, CheckCircle, AlertCircle,
  Scan, ClipboardList, Pill, FolderOpen, Eye
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import api from '../utils/api';

const CATEGORIES = [
  { key: 'ALL', label: 'All Files', icon: FolderOpen, color: '#6366f1' },
  { key: 'SCAN', label: 'Scans', icon: Scan, color: '#0891b2' },
  { key: 'REPORT', label: 'Reports', icon: ClipboardList, color: '#16a34a' },
  { key: 'PRESCRIPTION', label: 'Prescriptions', icon: Pill, color: '#9333ea' },
  { key: 'OTHER', label: 'Other', icon: File, color: '#ea580c' },
];

function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function FileIcon({ type }) {
  const isImage = type?.startsWith('image/');
  const isPdf = type === 'application/pdf';
  if (isImage) return <Image size={22} color="#0891b2" />;
  if (isPdf) return <FileText size={22} color="#dc2626" />;
  return <File size={22} color="#64748b" />;
}

function getCatInfo(key) {
  return CATEGORIES.find(c => c.key === key) || CATEGORIES[CATEGORIES.length - 1];
}

export default function Vault() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const fileInputRef = useRef();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ALL');
  const [search, setSearch] = useState('');
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [form, setForm] = useState({ title: '', category: 'OTHER', notes: '', file: null });

  useEffect(() => { fetchItems(); }, []);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const data = await api.get('/vault');
      setItems(data.items || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!form.file) return setUploadError('Please select a file');
    setUploadError(''); setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', form.file);
      fd.append('title', form.title);
      fd.append('category', form.category);
      fd.append('notes', form.notes);
      const token = localStorage.getItem('telecura_token');
      const res = await fetch('http://localhost:5000/api/vault', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setItems(prev => [data.item, ...prev]);
      setUploadSuccess('File uploaded successfully to your vault!');
      setForm({ title: '', category: 'OTHER', notes: '', file: null });
      setShowUpload(false);
      setTimeout(() => setUploadSuccess(''), 3500);
    } catch (err) {
      setUploadError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/vault/${id}`);
      setItems(prev => prev.filter(i => i.id !== id));
      setDeleteId(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) { setForm(p => ({ ...p, file, title: p.title || file.name.replace(/\.[^.]+$/, '') })); setShowUpload(true); }
  };

  const filtered = items.filter(item => {
    const matchesCat = activeTab === 'ALL' || item.category === activeTab;
    const matchesSearch = !search || item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.fileName?.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const counts = CATEGORIES.reduce((acc, cat) => {
    acc[cat.key] = cat.key === 'ALL' ? items.length : items.filter(i => i.category === cat.key).length;
    return acc;
  }, {});

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #0d1f4e, #1e3a8a, #2563eb)', padding: '2.5rem 2rem 3.5rem' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: 'rgba(240,192,64,0.15)', border: '1.5px solid rgba(240,192,64,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield size={26} color="#f0c040" />
            </div>
            <div>
              <h1 style={{ color: 'white', margin: 0, fontSize: '1.8rem', fontWeight: 900 }}>
                {t('vault.title')}
              </h1>
              <p style={{ color: 'rgba(255,255,255,0.6)', margin: 0, fontSize: '0.9rem' }}>
                Secure storage for your scans, reports & prescriptions
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
            {[
              { label: 'Total Files', value: items.length },
              { label: 'Scans', value: counts['SCAN'] },
              { label: 'Reports', value: counts['REPORT'] },
              { label: 'Prescriptions', value: counts['PRESCRIPTION'] },
            ].map((s, i) => (
              <div key={i} style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 10, padding: '0.6rem 1.2rem', backdropFilter: 'blur(8px)' }}>
                <div style={{ color: '#f0c040', fontWeight: 800, fontSize: '1.3rem' }}>{s.value}</div>
                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.75rem' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: '-1.5rem auto 0', padding: '0 1rem 3rem' }}>
        {/* Success toast */}
        {uploadSuccess && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem 1.25rem', background: '#ecfdf5', border: '1px solid #86efac', borderRadius: 12, marginBottom: '1.25rem', boxShadow: '0 4px 16px rgba(16,185,129,0.15)' }}>
            <CheckCircle size={18} color="#16a34a" />
            <span style={{ color: '#166534', fontWeight: 600 }}>{uploadSuccess}</span>
          </div>
        )}

        {/* Main card */}
        <div style={{ background: 'white', borderRadius: 20, boxShadow: '0 4px 32px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
          {/* Toolbar */}
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f1f5f9', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Search */}
            <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                placeholder="Search files…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ width: '100%', padding: '0.6rem 0.75rem 0.6rem 2.2rem', border: '1px solid #e2e8f0', borderRadius: 10, fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' }}
              />
              {search && <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}><X size={14} /></button>}
            </div>
            {/* Upload button */}
            <button
              onClick={() => setShowUpload(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem 1.25rem', background: 'linear-gradient(135deg, #1e3a8a, #2563eb)', color: 'white', border: 'none', borderRadius: 10, fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem', boxShadow: '0 4px 12px rgba(37,99,235,0.3)', whiteSpace: 'nowrap' }}
            >
              <Plus size={16} /> {t('vault.upload')}
            </button>
          </div>

          {/* Category tabs */}
          <div style={{ padding: '0 1.5rem', display: 'flex', gap: '0.25rem', borderBottom: '1px solid #f1f5f9', overflowX: 'auto' }}>
            {CATEGORIES.map(cat => {
              const Icon = cat.icon;
              const active = activeTab === cat.key;
              return (
                <button key={cat.key} onClick={() => setActiveTab(cat.key)} style={{
                  display: 'flex', alignItems: 'center', gap: '0.4rem',
                  padding: '0.875rem 1rem', border: 'none', background: 'none', cursor: 'pointer',
                  borderBottom: active ? `3px solid ${cat.color}` : '3px solid transparent',
                  color: active ? cat.color : '#64748b', fontWeight: active ? 700 : 500,
                  fontSize: '0.875rem', whiteSpace: 'nowrap', transition: 'all 0.2s'
                }}>
                  <Icon size={15} />
                  {cat.label}
                  <span style={{ fontSize: '0.72rem', background: active ? cat.color : '#e2e8f0', color: active ? 'white' : '#64748b', padding: '1px 6px', borderRadius: 20, fontWeight: 700, minWidth: 18, textAlign: 'center' }}>
                    {counts[cat.key] || 0}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Drop zone / file list */}
          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            style={{ minHeight: 300, padding: '1.5rem', position: 'relative', background: dragOver ? 'rgba(37,99,235,0.03)' : 'transparent', transition: 'background 0.2s' }}
          >
            {dragOver && (
              <div style={{ position: 'absolute', inset: 0, border: '2px dashed #2563eb', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10, background: 'rgba(37,99,235,0.05)' }}>
                <div style={{ textAlign: 'center' }}>
                  <Upload size={36} color="#2563eb" />
                  <p style={{ color: '#2563eb', fontWeight: 700, marginTop: 8 }}>Drop to upload</p>
                </div>
              </div>
            )}

            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
                <div style={{ width: 36, height: 36, border: '3px solid #e2e8f0', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
                  <Shield size={36} color="#cbd5e1" />
                </div>
                <h3 style={{ color: '#1e293b', marginBottom: '0.5rem' }}>
                  {search ? 'No files match your search' : 'Your vault is empty'}
                </h3>
                <p style={{ color: '#94a3b8', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                  {search ? 'Try a different search term.' : 'Upload your first health document — scans, reports, prescriptions.'}
                </p>
                {!search && (
                  <button onClick={() => setShowUpload(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.5rem', background: 'linear-gradient(135deg,#1e3a8a,#2563eb)', color: 'white', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem' }}>
                    <Plus size={16} /> {t('vault.uploadFirst')}
                  </button>
                )}
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
                {filtered.map(item => {
                  const cat = getCatInfo(item.category);
                  const CatIcon = cat.icon;
                  const isImage = item.fileType?.startsWith('image/');
                  return (
                    <div key={item.id} style={{
                      background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 14,
                      padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem',
                      transition: 'all 0.2s', cursor: 'default'
                    }}
                      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)'}
                      onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem' }}>
                        <div style={{ width: 44, height: 44, borderRadius: 10, background: `${cat.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <FileIcon type={item.fileType} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.92rem', marginBottom: '0.2rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {item.title}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {item.fileName}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.2rem 0.6rem', background: `${cat.color}18`, color: cat.color, borderRadius: 20, fontSize: '0.72rem', fontWeight: 700 }}>
                          <CatIcon size={10} />{cat.label}
                        </span>
                        <span style={{ color: '#94a3b8', fontSize: '0.72rem' }}>•</span>
                        <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{formatFileSize(item.fileSize)}</span>
                        <span style={{ color: '#94a3b8', fontSize: '0.72rem' }}>•</span>
                        <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{new Date(item.uploadedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      </div>

                      {item.notes && (
                        <p style={{ margin: 0, color: '#64748b', fontSize: '0.8rem', lineHeight: 1.5, padding: '0.5rem 0.75rem', background: 'white', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                          {item.notes}
                        </p>
                      )}

                      {/* Actions */}
                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                        {isImage && (
                          <button onClick={() => setPreviewItem(item)} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.5rem', background: 'rgba(8,145,178,0.08)', color: '#0891b2', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}>
                            <Eye size={13} /> Preview
                          </button>
                        )}
                        <a
                          href={`http://localhost:5000${item.fileUrl}`}
                          target="_blank" rel="noopener noreferrer"
                          style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.5rem', background: 'rgba(37,99,235,0.08)', color: '#2563eb', borderRadius: 8, textDecoration: 'none', fontSize: '0.8rem', fontWeight: 600 }}
                        >
                          <Download size={13} /> Download
                        </a>
                        <button onClick={() => setDeleteId(item.id)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.5rem 0.7rem', background: 'rgba(239,68,68,0.08)', color: '#ef4444', border: 'none', borderRadius: 8, cursor: 'pointer' }}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div style={{ background: 'white', borderRadius: 20, width: '100%', maxWidth: 500, boxShadow: '0 24px 64px rgba(0,0,0,0.25)', overflow: 'hidden' }}>
            <div style={{ padding: '1.5rem 1.75rem', background: 'linear-gradient(135deg,#0d1f4e,#1e3a8a)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Upload size={20} color="#f0c040" />
                <h3 style={{ margin: 0, color: 'white', fontWeight: 700 }}>{t('vault.uploadTitle')}</h3>
              </div>
              <button onClick={() => { setShowUpload(false); setUploadError(''); setForm({ title: '', category: 'OTHER', notes: '', file: null }); }}
                style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', borderRadius: 8, padding: '0.35rem', cursor: 'pointer', display: 'flex' }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpload} style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              {uploadError && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.75rem 1rem', background: '#fee2e2', border: '1px solid #fecaca', borderRadius: 10, color: '#dc2626', fontSize: '0.875rem' }}>
                  <AlertCircle size={15} /> {uploadError}
                </div>
              )}

              {/* File drop zone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: `2px dashed ${form.file ? '#2563eb' : '#e2e8f0'}`,
                  borderRadius: 12, padding: '1.5rem', textAlign: 'center',
                  cursor: 'pointer', background: form.file ? '#eff6ff' : '#f8fafc',
                  transition: 'all 0.2s'
                }}
              >
                <input ref={fileInputRef} type="file" style={{ display: 'none' }}
                  accept="image/*,application/pdf,.doc,.docx"
                  onChange={e => {
                    const f = e.target.files[0];
                    if (f) setForm(p => ({ ...p, file: f, title: p.title || f.name.replace(/\.[^.]+$/, '') }));
                  }} />
                {form.file ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', justifyContent: 'center' }}>
                    <FileIcon type={form.file.type} />
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ fontWeight: 700, color: '#1e3a8a', fontSize: '0.9rem' }}>{form.file.name}</div>
                      <div style={{ color: '#64748b', fontSize: '0.8rem' }}>{formatFileSize(form.file.size)}</div>
                    </div>
                    <button type="button" onClick={e => { e.stopPropagation(); setForm(p => ({ ...p, file: null })); }}
                      style={{ background: 'rgba(239,68,68,0.1)', border: 'none', color: '#ef4444', borderRadius: 6, padding: '3px 6px', cursor: 'pointer', marginLeft: 'auto' }}>
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <>
                    <Upload size={28} color="#94a3b8" style={{ marginBottom: 8 }} />
                    <p style={{ margin: 0, color: '#475569', fontWeight: 600, fontSize: '0.9rem' }}>Click or drag & drop</p>
                    <p style={{ margin: '4px 0 0', color: '#94a3b8', fontSize: '0.78rem' }}>Images, PDF, DOC — max 20 MB</p>
                  </>
                )}
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Title *</label>
                <input required value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Chest X-Ray January 2025"
                  className="form-input" />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Category</label>
                <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} className="form-select">
                  <option value="SCAN">Scan</option>
                  <option value="REPORT">Lab Report</option>
                  <option value="PRESCRIPTION">Prescription</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Notes (optional)</label>
                <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
                  placeholder="Any notes about this document…"
                  rows={2}
                  className="form-input" style={{ resize: 'vertical', minHeight: 60 }} />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem' }}>
                <button type="button" onClick={() => { setShowUpload(false); setUploadError(''); }}
                  style={{ flex: 1, padding: '0.75rem', background: '#f1f5f9', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 600, color: '#475569', fontSize: '0.9rem' }}>
                  Cancel
                </button>
                <button type="submit" disabled={uploading || !form.file}
                  style={{ flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.75rem', background: 'linear-gradient(135deg,#1e3a8a,#2563eb)', color: 'white', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem', opacity: (uploading || !form.file) ? 0.7 : 1 }}>
                  {uploading ? (
                    <><div style={{ width: 15, height: 15, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /> Uploading…</>
                  ) : (
                    <><Upload size={15} /> Upload to Vault</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div style={{ background: 'white', borderRadius: 16, padding: '2rem', maxWidth: 380, width: '100%', boxShadow: '0 24px 64px rgba(0,0,0,0.2)', textAlign: 'center' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
              <Trash2 size={24} color="#ef4444" />
            </div>
            <h3 style={{ color: '#1e293b', marginBottom: '0.5rem' }}>{t('vault.deleteConfirm')}</h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              This file will be permanently removed from your vault.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={() => setDeleteId(null)} style={{ flex: 1, padding: '0.75rem', background: '#f1f5f9', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
              <button onClick={() => handleDelete(deleteId)} style={{ flex: 1, padding: '0.75rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 700 }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Image Preview Modal */}
      {previewItem && (
        <div onClick={() => setPreviewItem(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: '1rem', cursor: 'zoom-out' }}>
          <div onClick={e => e.stopPropagation()} style={{ maxWidth: '90vw', maxHeight: '90vh', position: 'relative' }}>
            <img src={`http://localhost:5000${previewItem.fileUrl}`} alt={previewItem.title}
              style={{ maxWidth: '85vw', maxHeight: '85vh', objectFit: 'contain', borderRadius: 12, boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }} />
            <button onClick={() => setPreviewItem(null)} style={{ position: 'absolute', top: -14, right: -14, background: 'white', border: 'none', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}>
              <X size={16} />
            </button>
            <div style={{ position: 'absolute', bottom: -40, left: 0, right: 0, textAlign: 'center', color: 'rgba(255,255,255,0.8)', fontSize: '0.875rem' }}>
              {previewItem.title}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .form-select { width: 100%; padding: 0.65rem 0.875rem; border: 1px solid #e2e8f0; border-radius: 10px; background: white; font-size: 0.9rem; outline: none; color: #1e293b; }
      `}</style>
    </div>
  );
}
