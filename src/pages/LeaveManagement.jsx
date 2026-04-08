import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'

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

function Modal({ title, onClose, children }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 300,
      background: 'rgba(0,0,0,0.6)',
      backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px',
    }}
      onClick={onClose}>
      <div style={{
        background: '#1E1E24',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '20px',
        padding: '32px',
        width: '100%',
        maxWidth: '500px',
      }}
        onClick={e => e.stopPropagation()}>
        <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#FFFFFF', marginBottom: '24px', letterSpacing: '-0.4px' }}>{title}</h2>
        {children}
      </div>
    </div>
  )
}

const inputStyle = {
  width: '100%', padding: '12px 16px',
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '10px', color: '#FFFFFF', fontSize: '14px',
}

function formatDate(dateStr) {
  const date = new Date(dateStr)
  return date.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })
}

export default function LeaveManagement() {
  const { user, isAdmin } = useAuth()
  const qc = useQueryClient()
  const [showCreate, setShowCreate] = useState(false)
  const [selectedLeave, setSelectedLeave] = useState(null)
  const [form, setForm] = useState({ reason: '', startDate: '', endDate: '' })
  const [approveForm, setApproveForm] = useState({ year: '', week: '' })

  const { data: leaves = [] } = useQuery({
    queryKey: ['leaves', isAdmin ? 'pending' : `user-${user?.discordId}`],
    queryFn: () => {
      if (isAdmin) {
        return api.get('/leaves/pending').then(r => r.data)
      } else {
        return api.get(`/leaves/user/${user?.discordId}`).then(r => r.data)
      }
    },
  })

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => api.get('/users').then(r => r.data),
  })

  const userMap = users.reduce((acc, u) => {
    acc[u.discordId] = u
    return acc
  }, {})

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/leaves', {
      userId: user?.discordId,
      username: user?.username,
      reason: data.reason,
      startDate: data.startDate,
      endDate: data.endDate,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['leaves'] })
      setShowCreate(false)
      setForm({ reason: '', startDate: '', endDate: '' })
    },
  })

  const approveMutation = useMutation({
    mutationFn: ({ leaveId, year, week }) =>
      api.put(`/leaves/${leaveId}/approve`, { adminUserId: user?.discordId }).then(() => {
        // 자동으로 Exemption 생성
        return api.post('/exemptions', {
          userId: selectedLeave.userId,
          username: selectedLeave.username,
          year: parseInt(year),
          week: parseInt(week),
          reason: `Leave: ${selectedLeave.reason}`,
          adminUserId: user?.discordId,
        })
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['leaves'] })
      setSelectedLeave(null)
      setApproveForm({ year: '', week: '' })
    },
  })

  const rejectMutation = useMutation({
    mutationFn: (leaveId) =>
      api.put(`/leaves/${leaveId}/reject`, { adminUserId: user?.discordId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['leaves'] })
      setSelectedLeave(null)
    },
  })

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '48px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '40px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: '800', letterSpacing: '-0.8px', color: '#FFFFFF', marginBottom: '8px' }}>
            {isAdmin ? '휴무 신청 관리' : '휴무 신청'}
          </h1>
          <p style={{ fontSize: '15px', color: '#8A8A9A' }}>
            {isAdmin ? '클랜원의 휴무 신청을 검토하고 면제를 처리합니다.' : '게임에 참여할 수 없는 기간을 알려주세요.'}
          </p>
        </div>
        {!isAdmin && (
          <button
            onClick={() => setShowCreate(true)}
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
            + 휴무 신청하기
          </button>
        )}
      </div>

      {/* Leaves Table */}
      <div style={{
        background: '#1E1E24',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '20px',
        overflow: 'hidden',
      }}>
        {leaves.length === 0 ? (
          <div style={{ padding: '60px 24px', textAlign: 'center', color: '#55556A', fontSize: '14px' }}>
            {isAdmin ? '승인 대기 중인 휴무 신청이 없습니다.' : '휴무 신청이 없습니다.'}
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                {['닉네임', '사유', '기간', '상태', ''].map(h => (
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
              {leaves.map((leave, i) => (
                <tr
                  key={leave.id}
                  style={{
                    borderBottom: i < leaves.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                    transition: 'background 0.12s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '16px 24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <Avatar
                        discordId={leave.userId}
                        avatarHash={userMap[leave.userId]?.avatar || null}
                        username={leave.username}
                        size={36}
                      />
                      <span style={{ fontSize: '14px', fontWeight: '600', color: '#FFFFFF' }}>{leave.username}</span>
                    </div>
                  </td>
                  <td style={{ padding: '16px 24px', fontSize: '14px', color: '#8A8A9A' }}>
                    {leave.reason}
                  </td>
                  <td style={{ padding: '16px 24px', fontSize: '14px', color: '#8A8A9A' }}>
                    {formatDate(leave.startDate)} ~ {formatDate(leave.endDate)}
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '100px',
                      fontSize: '11px',
                      fontWeight: '700',
                      background:
                        leave.status === 'PENDING' ? 'rgba(255,255,255,0.1)' :
                          leave.status === 'APPROVED' ? 'rgba(61,220,132,0.12)' :
                            'rgba(255,90,90,0.12)',
                      color:
                        leave.status === 'PENDING' ? '#FFFFFF' :
                          leave.status === 'APPROVED' ? '#3DDC84' :
                            '#FF5A5A',
                      letterSpacing: '0.3px',
                    }}>
                      {leave.status === 'PENDING' ? '대기' : leave.status === 'APPROVED' ? '승인' : '거절'}
                    </span>
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    {isAdmin && leave.status === 'PENDING' && (
                      <button
                        onClick={() => setSelectedLeave(leave)}
                        style={{
                          padding: '7px 14px', borderRadius: '8px',
                          background: 'rgba(61,220,132,0.15)', border: '1px solid rgba(61,220,132,0.3)',
                          color: '#3DDC84', fontSize: '12px', fontWeight: '600', cursor: 'pointer',
                          transition: 'all 0.12s', fontFamily: 'inherit',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(61,220,132,0.25)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(61,220,132,0.15)'}
                      >사유 확인</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create Leave Modal */}
      {showCreate && (
        <Modal title="휴무 신청" onClose={() => setShowCreate(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#8A8A9A', marginBottom: '8px' }}>사유</label>
              <textarea
                value={form.reason}
                onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
                placeholder="휴무 사유를 입력해주세요"
                style={{ ...inputStyle, minHeight: '80px', fontFamily: 'inherit', resize: 'vertical' }}
                onFocus={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'}
                onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#8A8A9A', marginBottom: '8px' }}>시작일</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                  style={inputStyle}
                  onFocus={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'}
                  onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#8A8A9A', marginBottom: '8px' }}>종료일</label>
                <input
                  type="date"
                  value={form.endDate}
                  onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
                  style={inputStyle}
                  onFocus={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'}
                  onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
              <button onClick={() => setShowCreate(false)} style={{ flex: 1, padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', color: '#8A8A9A', fontSize: '14px', cursor: 'pointer', fontFamily: 'inherit' }}>취소</button>
              <button
                onClick={() => createMutation.mutate(form)}
                disabled={createMutation.isPending || !form.reason || !form.startDate || !form.endDate}
                style={{ flex: 1, padding: '12px', borderRadius: '10px', background: '#FFFFFF', color: '#17171B', fontSize: '14px', fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit', opacity: (!form.reason || !form.startDate || !form.endDate) ? 0.4 : 1, transition: 'background 0.15s' }}
                onMouseEnter={e => { if (form.reason && form.startDate && form.endDate) e.currentTarget.style.background = '#E0E0E0' }}
                onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
              >
                {createMutation.isPending ? '신청 중...' : '신청하기'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Leave Details Modal (Admin) */}
      {selectedLeave && (
        <Modal title="휴무 신청 검토" onClose={() => setSelectedLeave(null)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <Avatar
                  discordId={selectedLeave.userId}
                  avatarHash={userMap[selectedLeave.userId]?.avatar || null}
                  username={selectedLeave.username}
                  size={40}
                />
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#FFFFFF' }}>{selectedLeave.username}</div>
                  <div style={{ fontSize: '12px', color: '#8A8A9A' }}>{formatDate(selectedLeave.startDate)} ~ {formatDate(selectedLeave.endDate)}</div>
                </div>
              </div>
              <div style={{ fontSize: '13px', color: '#FFFFFF', lineHeight: '1.5' }}>
                {selectedLeave.reason}
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#8A8A9A', marginBottom: '8px' }}>면제 대상 주간 (선택)</label>
              <p style={{ fontSize: '12px', color: '#55556A', marginBottom: '8px' }}>어느 주간의 플레이 면제를 처리할지 입력하세요</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <input
                  type="number"
                  placeholder="연도 (예: 2026)"
                  value={approveForm.year}
                  onChange={e => setApproveForm(f => ({ ...f, year: e.target.value }))}
                  style={inputStyle}
                />
                <input
                  type="number"
                  placeholder="주차 (1-53)"
                  value={approveForm.week}
                  onChange={e => setApproveForm(f => ({ ...f, week: e.target.value }))}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => rejectMutation.mutate(selectedLeave.id)}
                disabled={rejectMutation.isPending}
                style={{
                  flex: 1, padding: '12px', borderRadius: '10px',
                  background: 'rgba(255,90,90,0.15)', border: '1px solid rgba(255,90,90,0.3)',
                  color: '#FF5A5A', fontSize: '14px', fontWeight: '600', cursor: 'pointer',
                  fontFamily: 'inherit', transition: 'all 0.12s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,90,90,0.25)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,90,90,0.15)'}
              >
                {rejectMutation.isPending ? '거절 중...' : '거절'}
              </button>
              <button
                onClick={() => approveMutation.mutate({ leaveId: selectedLeave.id, year: approveForm.year, week: approveForm.week })}
                disabled={approveMutation.isPending || !approveForm.year || !approveForm.week}
                style={{
                  flex: 1, padding: '12px', borderRadius: '10px',
                  background: '#FFFFFF', color: '#17171B',
                  fontSize: '14px', fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit',
                  opacity: (!approveForm.year || !approveForm.week) ? 0.4 : 1,
                  transition: 'background 0.15s'
                }}
                onMouseEnter={e => { if (approveForm.year && approveForm.week) e.currentTarget.style.background = '#E0E0E0' }}
                onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
              >
                {approveMutation.isPending ? '승인 중...' : '승인 및 면제'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
