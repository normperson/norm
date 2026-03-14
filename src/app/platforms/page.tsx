'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, RefreshCw, Wifi, WifiOff, Plug } from 'lucide-react';
import type { PlatformConnection, PlatformType } from '@/types';
import {
  getPlatformDisplayName,
  getPlatformColor,
  getStatusColor,
  getStatusLabel,
  formatDate,
} from '@/lib/utils';

export default function PlatformsPage() {
  const [connections, setConnections] = useState<PlatformConnection[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    platform: 'google' as PlatformType,
    name: '',
    apiKey: '',
    accountId: '',
  });

  const fetchConnections = () => {
    fetch('/api/platforms')
      .then((r) => r.json())
      .then((data) => {
        setConnections(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchConnections();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/platforms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        status: 'connected',
        lastSynced: new Date().toISOString(),
      }),
    });
    setForm({ platform: 'google', name: '', apiKey: '', accountId: '' });
    setShowForm(false);
    fetchConnections();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('이 연결을 삭제하시겠습니까?')) return;
    await fetch(`/api/platforms?id=${id}`, { method: 'DELETE' });
    fetchConnections();
  };

  const handleSync = async (id: string) => {
    await fetch('/api/platforms', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id,
        lastSynced: new Date().toISOString(),
        status: 'connected',
      }),
    });
    fetchConnections();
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
          <h1 className="text-2xl font-bold text-gray-900">플랫폼 연동</h1>
          <p className="text-gray-500 mt-1">
            Google, Meta, TikTok 광고 플랫폼의 API 키를 관리합니다
          </p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          새 연결 추가
        </button>
      </div>

      {showForm && (
        <div className="card mb-6">
          <h2 className="text-lg font-semibold mb-4">새 플랫폼 연결</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">플랫폼</label>
              <select
                className="select-field"
                value={form.platform}
                onChange={(e) => setForm({ ...form, platform: e.target.value as PlatformType })}
              >
                <option value="google">Google Ads</option>
                <option value="meta">Meta Ads</option>
                <option value="tiktok">TikTok Ads</option>
              </select>
            </div>
            <div>
              <label className="label">연결 이름</label>
              <input
                type="text"
                className="input-field"
                placeholder="예: Google Ads - 메인 계정"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">API Key</label>
              <input
                type="password"
                className="input-field"
                placeholder="API 키를 입력하세요"
                value={form.apiKey}
                onChange={(e) => setForm({ ...form, apiKey: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">계정 ID</label>
              <input
                type="text"
                className="input-field"
                placeholder="광고 계정 ID"
                value={form.accountId}
                onChange={(e) => setForm({ ...form, accountId: e.target.value })}
                required
              />
            </div>
            <div className="md:col-span-2 flex gap-2">
              <button type="submit" className="btn-primary">연결하기</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                취소
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {connections.map((conn) => (
          <div key={conn.id} className="card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${getPlatformColor(
                    conn.platform
                  )}`}
                >
                  {getPlatformDisplayName(conn.platform)}
                </span>
                <h3 className="mt-2 font-semibold text-gray-900">{conn.name}</h3>
              </div>
              <div className="flex items-center gap-1">
                {conn.status === 'connected' ? (
                  <Wifi className="w-4 h-4 text-green-500" />
                ) : (
                  <WifiOff className="w-4 h-4 text-gray-400" />
                )}
                <span
                  className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(
                    conn.status
                  )}`}
                >
                  {getStatusLabel(conn.status)}
                </span>
              </div>
            </div>

            <div className="space-y-2 text-sm text-gray-500 mb-4">
              <div className="flex justify-between">
                <span>계정 ID</span>
                <span className="font-mono text-gray-700">{conn.accountId}</span>
              </div>
              <div className="flex justify-between">
                <span>마지막 동기화</span>
                <span className="text-gray-700">
                  {conn.lastSynced ? formatDate(conn.lastSynced) : '없음'}
                </span>
              </div>
            </div>

            <div className="flex gap-2 pt-3 border-t border-gray-100">
              <button
                onClick={() => handleSync(conn.id)}
                className="btn-secondary flex items-center gap-1 text-sm flex-1"
              >
                <RefreshCw className="w-3 h-3" />
                동기화
              </button>
              <button
                onClick={() => handleDelete(conn.id)}
                className="text-red-500 hover:bg-red-50 px-3 py-2 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {connections.length === 0 && (
        <div className="card text-center py-12">
          <Plug className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-500">연결된 플랫폼이 없습니다</h3>
          <p className="text-gray-400 mt-1">위의 &quot;새 연결 추가&quot; 버튼을 눌러 시작하세요</p>
        </div>
      )}
    </div>
  );
}
