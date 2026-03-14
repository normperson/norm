'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Globe, ExternalLink } from 'lucide-react';
import type { LandingPage } from '@/types';
import { formatDate } from '@/lib/utils';

export default function LandingPagesPage() {
  const [pages, setPages] = useState<LandingPage[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', url: '', description: '' });

  const fetchPages = () => {
    fetch('/api/landing-pages')
      .then((r) => r.json())
      .then((data) => {
        setPages(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchPages();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/landing-pages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setForm({ name: '', url: '', description: '' });
    setShowForm(false);
    fetchPages();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('이 랜딩페이지를 삭제하시겠습니까?')) return;
    await fetch(`/api/landing-pages?id=${id}`, { method: 'DELETE' });
    fetchPages();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">로딩 중...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">랜딩페이지 관리</h1>
          <p className="text-gray-500 mt-1">
            캠페인에 연결할 랜딩페이지를 관리합니다
          </p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          랜딩페이지 추가
        </button>
      </div>

      {showForm && (
        <div className="card mb-6">
          <h2 className="text-lg font-semibold mb-4">새 랜딩페이지</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">페이지 이름</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="예: 봄 세일 랜딩페이지"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">URL</label>
                <input
                  type="url"
                  className="input-field"
                  placeholder="https://example.com/landing"
                  value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                  required
                />
              </div>
            </div>
            <div>
              <label className="label">설명 (선택)</label>
              <input
                type="text"
                className="input-field"
                placeholder="페이지에 대한 간단한 설명"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn-primary">추가</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                취소
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {pages.map((page) => (
          <div key={page.id} className="card">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-primary-500" />
                <h3 className="font-semibold text-gray-900">{page.name}</h3>
              </div>
            </div>
            <a
              href={page.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary-600 hover:underline flex items-center gap-1 mb-2"
            >
              {page.url}
              <ExternalLink className="w-3 h-3" />
            </a>
            {page.description && (
              <p className="text-sm text-gray-500 mb-3">{page.description}</p>
            )}
            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              <span className="text-xs text-gray-400">
                {formatDate(page.createdAt)}
              </span>
              <button
                onClick={() => handleDelete(page.id)}
                className="text-red-500 hover:bg-red-50 p-1.5 rounded transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {pages.length === 0 && (
        <div className="card text-center py-12">
          <Globe className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-500">등록된 랜딩페이지가 없습니다</h3>
        </div>
      )}
    </div>
  );
}
