'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, RefreshCw, Users, Wifi, WifiOff } from 'lucide-react';
import type { CRMConnection, CRMType } from '@/types';
import {
  getCRMDisplayName,
  getStatusColor,
  getStatusLabel,
  formatDate,
} from '@/lib/utils';

export default function CRMPage() {
  const [connections, setConnections] = useState<CRMConnection[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    type: 'hubspot' as CRMType,
    name: '',
    apiKey: '',
    apiEndpoint: '',
    syncEnabled: true,
  });

  const fetchConnections = () => {
    fetch('/api/crm')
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
    await fetch('/api/crm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        status: 'connected',
        lastSynced: new Date().toISOString(),
      }),
    });
    setForm({ type: 'hubspot', name: '', apiKey: '', apiEndpoint: '', syncEnabled: true });
    setShowForm(false);
    fetchConnections();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('이 CRM 연결을 삭제하시겠습니까?')) return;
    await fetch(`/api/crm?id=${id}`, { method: 'DELETE' });
    fetchConnections();
  };

  const handleSync = async (id: string) => {
    await fetch('/api/crm', {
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

  const handleToggleSync = async (id: string, syncEnabled: boolean) => {
    await fetch('/api/crm', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, syncEnabled }),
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
          <h1 className="text-2xl font-bold text-gray-900">CRM 연동</h1>
          <p className="text-gray-500 mt-1">
            CRM 시스템을 연결하여 전환 데이터를 자동 동기화합니다
          </p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          CRM 연결 추가
        </button>
      </div>

      {showForm && (
        <div className="card mb-6">
          <h2 className="text-lg font-semibold mb-4">새 CRM 연결</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">CRM 유형</label>
              <select
                className="select-field"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as CRMType })}
              >
                <option value="hubspot">HubSpot</option>
                <option value="salesforce">Salesforce</option>
                <option value="custom">Custom CRM</option>
              </select>
            </div>
            <div>
              <label className="label">연결 이름</label>
              <input
                type="text"
                className="input-field"
                placeholder="예: HubSpot - Marketing Hub"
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
                placeholder="CRM API 키"
                value={form.apiKey}
                onChange={(e) => setForm({ ...form, apiKey: e.target.value })}
                required
              />
            </div>
            {form.type === 'custom' && (
              <div>
                <label className="label">API Endpoint</label>
                <input
                  type="url"
                  className="input-field"
                  placeholder="https://your-crm.com/api"
                  value={form.apiEndpoint}
                  onChange={(e) => setForm({ ...form, apiEndpoint: e.target.value })}
                />
              </div>
            )}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="syncEnabled"
                checked={form.syncEnabled}
                onChange={(e) => setForm({ ...form, syncEnabled: e.target.checked })}
                className="rounded border-gray-300"
              />
              <label htmlFor="syncEnabled" className="text-sm text-gray-700">
                자동 동기화 활성화
              </label>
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {connections.map((conn) => (
          <div key={conn.id} className="card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Users className="w-5 h-5 text-primary-500" />
                  <span className="px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                    {getCRMDisplayName(conn.type)}
                  </span>
                </div>
                <h3 className="font-semibold text-gray-900">{conn.name}</h3>
              </div>
              <div className="flex items-center gap-1">
                {conn.status === 'connected' ? (
                  <Wifi className="w-4 h-4 text-green-500" />
                ) : (
                  <WifiOff className="w-4 h-4 text-gray-400" />
                )}
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(conn.status)}`}>
                  {getStatusLabel(conn.status)}
                </span>
              </div>
            </div>

            <div className="space-y-2 text-sm text-gray-500 mb-4">
              <div className="flex justify-between">
                <span>자동 동기화</span>
                <button
                  onClick={() => handleToggleSync(conn.id, !conn.syncEnabled)}
                  className={`text-xs px-2 py-0.5 rounded font-medium ${
                    conn.syncEnabled
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {conn.syncEnabled ? '활성' : '비활성'}
                </button>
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
          <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-500">연결된 CRM이 없습니다</h3>
          <p className="text-gray-400 mt-1">CRM을 연결하여 전환 데이터를 자동으로 동기화하세요</p>
        </div>
      )}

      {/* CRM 연동 가이드 */}
      <div className="card mt-8">
        <h2 className="text-lg font-semibold mb-4">CRM 연동 가이드</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 border border-gray-200 rounded-lg">
            <h3 className="font-medium mb-2">1. API 키 발급</h3>
            <p className="text-sm text-gray-500">
              사용 중인 CRM의 설정에서 API 키를 발급받으세요
            </p>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg">
            <h3 className="font-medium mb-2">2. 연결 설정</h3>
            <p className="text-sm text-gray-500">
              위의 폼에서 CRM 유형과 API 키를 입력하여 연결합니다
            </p>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg">
            <h3 className="font-medium mb-2">3. 캠페인 연결</h3>
            <p className="text-sm text-gray-500">
              캠페인 생성 시 CRM을 선택하면 전환 데이터가 자동 동기화됩니다
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
