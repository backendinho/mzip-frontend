import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../services/api.js'

const MOCK_MEMBERS = [
  { id: 1, username: 'ProGamer99',   discordId: '1234567890', role: 'ADMIN',  createdAt: '2025-01-15' },
  { id: 2, username: 'SniperKing',   discordId: '2345678901', role: 'USER',   createdAt: '2025-02-03' },
  { id: 3, username: 'BattleAce',    discordId: '3456789012', role: 'USER',   createdAt: '2025-02-20' },
  { id: 4, username: 'StormRider',   discordId: '4567890123', role: 'USER',   createdAt: '2025-03-01' },
  { id: 5, username: 'ClutchMaster', discordId: '5678901234', role: 'USER',   createdAt: '2025-03-15' },
]

function Avatar({ discordId, avatarHash, username, size = 36 }) {
  const getAvatarUrl = (discordId, avatarHash) => {
    if (!avatarHash) return null
    return `https://cdn.discordapp.com/avatars/${discordId}/${avatarHash}.png?size=64`
  }

  const url = getAvatarUrl(discordId, avatarHash)
  return url ? (
    <img src={url} style={{ borderRadius: '50%', width: size, height: size, objectFit: 'cover' }} alt={username} />
  ) : (
    <div style={{
      width: size, height: size, borderRadius: '50%', background: 'rgba(255,255,255,0.08)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '14px', fontWeight: '700', color: '#FFFFFF', flexShrink: 0,
    }}>
      {username?.[0]?.toUpperCase() || '?'}
    </div>
  )
}

function Modal({ onClose, children }) {
  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 300,
        background: 'rgba(0,0,0,0.6)',
        backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '24px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#1E1E24',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '20px',
          padding: '32px',
          width: '100%',
          maxWidth: '460px',
          boxShadow: '0 32px 80px rgba(0,0,0,0.7)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  )
}

const inputStyle = {
  width: '100%',
  padding: '12px 16px',
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '10px',
  color: '#FFFFFF',
  fontSize: '14px',
  transition: 'border-color 0.15s',
}

function Field({ label, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <label style={{ fontSize: '13px', fontWeight: '600', color: '#8A8A9A' }}>{label}</label>
      {children}
    </div>
  )
}

export default function Members() {
  const qc = useQueryClient()
  const [showAdd, setShowAdd] = useState(false)
  const [editMember, setEditMember] = useState(null)
  const [deleteMember, setDeleteMember] = useState(null)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({ username: '', discordId: '', role: 'USER', createdAt: '' })

  const { data, isLoading } = useQuery({
    queryKey: ['members'],
    queryFn: () => api.get('/users').then(r => r.data),
    retry: false,
  })

  const members = (data ?? MOCK_MEMBERS).filter(m =>
    m.username.toLowerCase().includes(search.toLowerCase()) ||
    m.discordId.includes(search)
  )

  const addMutation = useMutation({
    mutationFn: (f) => api.post('/users', f),
    onSuccess: () => { qc.invalidateQueries(['members']); setShowAdd(false) },
  })
  const editMutation = useMutation({
    mutationFn: ({ id, f }) => api.put(`/users/${id}`, f),
    onSuccess: () => { qc.invalidateQueries(['members']); setEditMember(null) },
  })
  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/users/${id}`),
    onSuccess: () => { qc.invalidateQueries(['members']); setDeleteMember(null) },
  })

  const openEdit = (m) => {
    setForm({ username: m.username, discordId: m.discordId, role: m.role, createdAt: m.createdAt })
    setEditMember(m)
  }
  const openAdd = () => {
    setForm({ username: '', discordId: '', role: 'USER', createdAt: '' })
    setShowAdd(true)
  }

  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const MemberFormFields = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <Field label="닉네임">
        <input value={form.username} onChange={e => setF('username', e.target.value)} placeholder="게임 닉네임" required style={inputStyle}
          onFocus={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'}
          onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'} />
      </Field>
      <Field label="디스코드 ID">
        <input value={form.discordId} onChange={e => setF('discordId', e.target.value)} placeholder="000000000000000000" required style={inputStyle}
          onFocus={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'}
          onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'} />
      </Field>
      <Field label="역할">
        <select value={form.role} onChange={e => setF('role', e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
          <option value="USER">Member</option>
          <option value="ADMIN">Admin</option>
        </select>
      </Field>
      <Field label="가입일">
        <input type="date" value={form.createdAt} onChange={e => setF('createdAt', e.target.value)} style={inputStyle}
          onFocus={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'}
          onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'} />
      </Field>
    </div>
  )

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '48px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '40px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: '800', letterSpacing: '-0.8px', color: '#FFFFFF', marginBottom: '8px' }}>
            클랜원 관리
          </h1>
          <p style={{ fontSize: '15px', color: '#8A8A9A' }}>클랜원을 추가, 수정, 삭제합니다.</p>
        </div>
        <button
          onClick={openAdd}
          style={{
            padding: '12px 22px',
            background: '#FFFFFF',
            color: '#17171B',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '700',
            cursor: 'pointer',
            transition: 'background 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#E0E0E0'}
          onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
        >
          + 클랜원 추가
        </button>
      </div>

      {/* Search */}
      <div style={{ marginBottom: '16px' }}>
        <input
          type="text"
          placeholder="닉네임 또는 디스코드 ID 검색..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            ...inputStyle,
            maxWidth: '360px',
            background: '#1E1E24',
            border: '1px solid rgba(255,255,255,0.07)',
          }}
          onFocus={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'}
          onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'}
        />
      </div>

      {/* Table */}
      <div style={{
        background: '#1E1E24',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '20px',
        overflow: 'hidden',
      }}>
        {isLoading ? (
          <div style={{ padding: '80px', textAlign: 'center' }}>
            <div style={{ width: '32px', height: '32px', border: '2px solid rgba(255,255,255,0.08)', borderTopColor: '#FFFFFF', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            <p style={{ color: '#55556A', fontSize: '14px' }}>불러오는 중...</p>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                {['#', '닉네임', '디스코드 ID', '역할', '가입일', ''].map(h => (
                  <th key={h} style={{
                    padding: '18px 24px',
                    textAlign: 'left',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#55556A',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {members.map((m, i) => (
                <tr
                  key={m.id}
                  style={{
                    borderBottom: i < members.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                    transition: 'background 0.12s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '16px 24px', fontSize: '13px', color: '#55556A' }}>{i + 1}</td>
                  <td style={{ padding: '16px 24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <Avatar 
                        discordId={m.discordId}
                        avatarHash={m.avatar || null}
                        username={m.username}
                        size={36}
                      />
                      <span style={{ fontSize: '14px', fontWeight: '600', color: '#FFFFFF' }}>{m.username}</span>
                    </div>
                  </td>
                  <td style={{ padding: '16px 24px', fontSize: '13px', color: '#8A8A9A', fontFamily: 'monospace' }}>{m.discordId}</td>
                  <td style={{ padding: '16px 24px' }}>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '100px',
                      fontSize: '11px',
                      fontWeight: '700',
                      background: m.role === 'ADMIN' ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.05)',
                      color: m.role === 'ADMIN' ? '#FFFFFF' : '#8A8A9A',
                      letterSpacing: '0.3px',
                    }}>
                      {m.role === 'ADMIN' ? 'ADMIN' : 'MEMBER'}
                    </span>
                  </td>
                  <td style={{ padding: '16px 24px', fontSize: '13px', color: '#8A8A9A' }}>{m.createdAt}</td>
                  <td style={{ padding: '16px 24px' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      <button
                        onClick={() => openEdit(m)}
                        style={{
                          padding: '7px 14px', borderRadius: '8px',
                          background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)',
                          color: '#CCCCCC', fontSize: '12px', fontWeight: '600', cursor: 'pointer',
                          transition: 'all 0.12s', fontFamily: 'inherit',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                      >수정</button>
                      <button
                        onClick={() => setDeleteMember(m)}
                        style={{
                          padding: '7px 14px', borderRadius: '8px',
                          background: 'rgba(255,90,90,0.08)', border: '1px solid rgba(255,90,90,0.15)',
                          color: '#FF5A5A', fontSize: '12px', fontWeight: '600', cursor: 'pointer',
                          transition: 'all 0.12s', fontFamily: 'inherit',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,90,90,0.15)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,90,90,0.08)'}
                      >삭제</button>
                    </div>
                  </td>
                </tr>
              ))}
              {members.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ padding: '60px', textAlign: 'center', color: '#55556A', fontSize: '14px' }}>
                    검색 결과가 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Modal */}
      {showAdd && (
        <Modal onClose={() => setShowAdd(false)}>
          <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#FFFFFF', marginBottom: '24px', letterSpacing: '-0.4px' }}>클랜원 추가</h2>
          <MemberFormFields />
          <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
            <button onClick={() => setShowAdd(false)} style={{ flex: 1, padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', color: '#8A8A9A', fontSize: '14px', cursor: 'pointer', fontFamily: 'inherit' }}>취소</button>
            <button
              onClick={() => addMutation.mutate(form)}
              disabled={addMutation.isPending}
              style={{ flex: 1, padding: '12px', borderRadius: '10px', background: '#FFFFFF', color: '#17171B', fontSize: '14px', fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.background = '#E0E0E0'}
              onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
            >
              {addMutation.isPending ? '추가 중...' : '추가하기'}
            </button>
          </div>
        </Modal>
      )}

      {/* Edit Modal */}
      {editMember && (
        <Modal onClose={() => setEditMember(null)}>
          <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#FFFFFF', marginBottom: '24px', letterSpacing: '-0.4px' }}>클랜원 수정</h2>
          <MemberFormFields />
          <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
            <button onClick={() => setEditMember(null)} style={{ flex: 1, padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', color: '#8A8A9A', fontSize: '14px', cursor: 'pointer', fontFamily: 'inherit' }}>취소</button>
            <button
              onClick={() => editMutation.mutate({ id: editMember.id, f: form })}
              disabled={editMutation.isPending}
              style={{ flex: 1, padding: '12px', borderRadius: '10px', background: '#FFFFFF', color: '#17171B', fontSize: '14px', fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.background = '#E0E0E0'}
              onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
            >
              {editMutation.isPending ? '저장 중...' : '저장하기'}
            </button>
          </div>
        </Modal>
      )}

      {/* Delete Modal */}
      {deleteMember && (
        <Modal onClose={() => setDeleteMember(null)}>
          <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#FFFFFF', marginBottom: '12px', letterSpacing: '-0.4px' }}>정말 삭제할까요?</h2>
          <p style={{ fontSize: '14px', color: '#8A8A9A', lineHeight: '1.6', marginBottom: '28px' }}>
            <span style={{ color: '#FFFFFF', fontWeight: '600' }}>{deleteMember.username}</span> 클랜원이 삭제됩니다.<br />
            이 작업은 되돌릴 수 없습니다.
          </p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => setDeleteMember(null)} style={{ flex: 1, padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', color: '#8A8A9A', fontSize: '14px', cursor: 'pointer', fontFamily: 'inherit' }}>취소</button>
            <button
              onClick={() => deleteMutation.mutate(deleteMember.id)}
              disabled={deleteMutation.isPending}
              style={{ flex: 1, padding: '12px', borderRadius: '10px', background: '#FF5A5A', color: '#FFFFFF', fontSize: '14px', fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit', transition: 'opacity 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
            >
              {deleteMutation.isPending ? '삭제 중...' : '삭제'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
