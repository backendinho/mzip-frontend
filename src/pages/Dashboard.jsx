import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import api from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'

function Avatar({ discordId, avatarHash, username, size = 32 }) {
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
      fontSize: '13px', fontWeight: '700', color: '#FFFFFF', flexShrink: 0,
    }}>
      {username?.[0]?.toUpperCase() || '?'}
    </div>
  )
}

function StatCard({ label, value, sub, highlight }) {
  return (
    <div style={{
      background: '#1E1E24',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: '20px',
      padding: '28px',
      flex: '1 1 180px',
    }}>
      <div style={{ fontSize: '13px', color: '#8A8A9A', marginBottom: '12px', fontWeight: '500' }}>{label}</div>
      <div style={{ fontSize: '36px', fontWeight: '800', letterSpacing: '-1px', color: highlight || '#FFFFFF', lineHeight: 1, marginBottom: '6px' }}>
        {value ?? '—'}
      </div>
      {sub && <div style={{ fontSize: '13px', color: '#55556A' }}>{sub}</div>}
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#25252D', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '10px 14px', fontSize: '13px', color: '#FFFFFF' }}>
      <div style={{ color: '#8A8A9A', marginBottom: '4px' }}>{label}</div>
      <div style={{ fontWeight: '700' }}>{payload[0].value}명 참여</div>
    </div>
  )
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}
      onClick={onClose}>
      <div style={{ background: '#1E1E24', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '440px' }}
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
  transition: 'border-color 0.15s',
}

export default function Dashboard() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const [showManual, setShowManual] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [showAdjust, setShowAdjust] = useState(false)
  const [form, setForm] = useState({ userId: '', username: '', date: new Date().toISOString().slice(0, 10) })
  const [manualMsg, setManualMsg] = useState('')
  const [adjustMsg, setAdjustMsg] = useState('')

  const getISOWeek = (date) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  }

  const { data: summary = [] } = useQuery({
    queryKey: ['weekly-summary', 0],
    queryFn: () => api.get('/participations/weekly/summary', { params: { offset: 0 } }).then(r => r.data),
  })

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => api.get('/users').then(r => r.data),
  })

  const userMap = users.reduce((acc, u) => {
    acc[u.discordId] = u
    return acc
  }, {})

  const { data: weeklyChart = [] } = useQuery({
    queryKey: ['weekly-chart'],
    queryFn: async () => {
      const results = await Promise.all(
        [-4, -3, -2, -1, 0].map(offset =>
          api.get('/participations/weekly/summary', { params: { offset } }).then(r => {
            const now = new Date()
            const monday = new Date(now)
            monday.setDate(now.getDate() - ((now.getDay() + 6) % 7) + offset * 7)
            const label = `${monday.getMonth() + 1}/${monday.getDate()}`
            return { week: label, participations: r.data.length }
          })
        )
      )
      return results
    },
  })

  const met = summary.filter(r => r.status === 'met').length
  const below = summary.filter(r => r.status === 'below').length
  const rate = summary.length ? Math.round((met / summary.length) * 100) : 0

  const manualMutation = useMutation({
    mutationFn: (data) => api.post('/participations/manual', data),
    onSuccess: (res) => {
      setManualMsg(res.data.message)
      qc.invalidateQueries({ queryKey: ['weekly-summary'] })
      setForm(f => ({ ...f, userId: '', username: '' }))
    },
    onError: (err) => {
      setManualMsg(err.response?.data?.error || '오류가 발생했습니다.')
    },
  })

  const addParticipationMutation = useMutation({
    mutationFn: () => {
      const now = new Date()
      const isoWeek = getISOWeek(now)
      return api.post('/participations/add-manual', {
        userId: selectedUser.userId,
        username: selectedUser.username,
        year: now.getFullYear(),
        week: isoWeek,
      })
    },
    onSuccess: () => {
      setAdjustMsg('참여 기록이 추가되었습니다.')
      qc.invalidateQueries({ queryKey: ['weekly-summary'] })
      setTimeout(() => setShowAdjust(false), 800)
    },
    onError: (err) => {
      setAdjustMsg(err.response?.data?.error || '오류가 발생했습니다.')
    },
  })

  const exemptMutation = useMutation({
    mutationFn: () => {
      const now = new Date()
      const isoWeek = getISOWeek(now)
      return api.post('/exemptions', {
        userId: selectedUser.userId,
        username: selectedUser.username,
        year: now.getFullYear(),
        week: isoWeek,
        reason: '관리자 편의',
        adminUserId: user?.discordId,
      })
    },
    onSuccess: () => {
      setAdjustMsg('면제 처리되었습니다.')
      qc.invalidateQueries({ queryKey: ['weekly-summary'] })
      setTimeout(() => setShowAdjust(false), 800)
    },
    onError: (err) => {
      setAdjustMsg(err.response?.data?.error || '오류가 발생했습니다.')
    },
  })

  const removeExemptMutation = useMutation({
    mutationFn: () => {
      const now = new Date()
      const isoWeek = getISOWeek(now)
      return api.delete(`/exemptions/user/${selectedUser.userId}/week/${now.getFullYear()}/${isoWeek}`)
    },
    onSuccess: () => {
      setAdjustMsg('면제가 취소되었습니다.')
      qc.invalidateQueries({ queryKey: ['weekly-summary'] })
      setTimeout(() => setShowAdjust(false), 800)
    },
    onError: (err) => {
      setAdjustMsg(err.response?.data?.error || '오류가 발생했습니다.')
    },
  })

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '48px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '40px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <p style={{ fontSize: '13px', color: '#55556A', fontWeight: '500', marginBottom: '8px' }}>
            안녕하세요, {user?.username || '관리자'}님
          </p>
          <h1 style={{ fontSize: '32px', fontWeight: '800', letterSpacing: '-0.8px', color: '#FFFFFF' }}>
            관리자 대시보드
          </h1>
        </div>
        <button
          onClick={() => { setShowManual(true); setManualMsg('') }}
          style={{
            padding: '12px 22px', background: '#FFFFFF', color: '#17171B',
            borderRadius: '12px', fontSize: '14px', fontWeight: '700',
            cursor: 'pointer', transition: 'background 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#E0E0E0'}
          onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
        >
          + 참여 기록 추가
        </button>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '24px' }}>
        <StatCard label="전체 클랜원" value={summary.length} sub="등록된 인원" />
        <StatCard label="주간 참여율" value={`${rate}%`} sub="이번 주 기준" />
        <StatCard label="요건 충족" value={met} sub="주 2회 이상" highlight="#3DDC84" />
        <StatCard label="요건 미달" value={below} sub="주 2회 미만" highlight="#FF5A5A" />
      </div>

      {/* Chart */}
      <div style={{ background: '#1E1E24', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '20px', padding: '32px', marginBottom: '24px' }}>
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#FFFFFF', letterSpacing: '-0.3px' }}>주간 참여 추이</h2>
          <p style={{ fontSize: '13px', color: '#8A8A9A', marginTop: '4px' }}>최근 5주 참여 클랜원 수</p>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={weeklyChart} barSize={32} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis dataKey="week" tick={{ fill: '#55556A', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#55556A', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Bar dataKey="participations" fill="#FFFFFF" radius={[6, 6, 0, 0]} opacity={0.9} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* This week table */}
      <div style={{ background: '#1E1E24', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '20px', padding: '32px' }}>
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#FFFFFF', letterSpacing: '-0.3px' }}>이번 주 현황</h2>
          <p style={{ fontSize: '13px', color: '#8A8A9A', marginTop: '4px' }}>클랜원별 참여 요건 충족 여부</p>
        </div>
        {summary.length === 0 ? (
          <p style={{ color: '#55556A', fontSize: '14px', padding: '24px 0' }}>이번 주 참여 기록이 없습니다.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                {['닉네임', '주간 참여', '상태', ''].map(h => (
                  <th key={h} style={{ padding: '0 0 14px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#55556A' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {summary.map((row, i) => (
                <tr key={row.userId} style={{ borderBottom: i < summary.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                  <td style={{ padding: '16px 0', fontSize: '14px', fontWeight: '600', color: '#FFFFFF' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Avatar 
                        discordId={row.userId}
                        avatarHash={userMap[row.userId]?.avatar || null}
                        username={row.username}
                        size={32}
                      />
                      {row.username}
                    </div>
                  </td>
                  <td style={{ padding: '16px 0', fontSize: '15px', fontWeight: '700', color: '#FFFFFF' }}>
                    {row.weeklyCount}
                    <span style={{ fontSize: '12px', color: '#55556A', fontWeight: '400', marginLeft: '3px' }}>회</span>
                  </td>
                  <td style={{ padding: '16px 0' }}>
                    <span style={{ padding: '4px 12px', borderRadius: '100px', fontSize: '12px', fontWeight: '600', background: row.isExempt ? 'rgba(255,193,7,0.15)' : (row.status === 'met' ? 'rgba(61,220,132,0.12)' : 'rgba(255,90,90,0.12)'), color: row.isExempt ? '#FFC107' : (row.status === 'met' ? '#3DDC84' : '#FF5A5A') }}>
                      {row.isExempt && row.status === 'met' ? '면제됨' : (row.status === 'met' ? '충족' : '미달')}
                    </span>
                  </td>
                  <td style={{ padding: '16px 0' }}>
                    <button
                      onClick={() => {
                        setSelectedUser(row)
                        setAdjustMsg('')
                        setShowAdjust(true)
                      }}
                      style={{
                        padding: '6px 12px', borderRadius: '8px',
                        background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)',
                        color: '#CCCCCC', fontSize: '12px', fontWeight: '600', cursor: 'pointer',
                        transition: 'all 0.12s', fontFamily: 'inherit',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                    >조정</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Adjust Parameters Modal */}
      {showAdjust && selectedUser && (
        <Modal title="참여 조정" onClose={() => setShowAdjust(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Avatar 
                  discordId={selectedUser.userId}
                  avatarHash={userMap[selectedUser.userId]?.avatar || null}
                  username={selectedUser.username}
                  size={40}
                />
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#FFFFFF' }}>{selectedUser.username}</div>
                  <div style={{ fontSize: '13px', color: '#55556A', marginTop: '2px' }}>주간 참여: <span style={{ color: '#FFFFFF', fontWeight: '700' }}>{selectedUser.weeklyCount}회</span></div>
                </div>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#8A8A9A', marginBottom: '10px' }}>참여 횟수 조정</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => addParticipationMutation.mutate()}
                  disabled={addParticipationMutation.isPending}
                  style={{
                    flex: 1, padding: '12px', borderRadius: '10px',
                    background: 'rgba(61,220,132,0.15)', border: '1px solid rgba(61,220,132,0.3)',
                    color: '#3DDC84', fontSize: '14px', fontWeight: '600', cursor: 'pointer',
                    fontFamily: 'inherit', transition: 'all 0.12s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(61,220,132,0.25)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(61,220,132,0.15)'}
                >
                  {addParticipationMutation.isPending ? '추가 중...' : '+ 참여 1회 추가'}
                </button>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#8A8A9A', marginBottom: '10px' }}>면제 처리</label>
              {selectedUser.isExempt ? (
                <button
                  onClick={() => removeExemptMutation.mutate()}
                  disabled={removeExemptMutation.isPending}
                  style={{
                    width: '100%', padding: '12px', borderRadius: '10px',
                    background: 'rgba(255,90,90,0.15)', border: '1px solid rgba(255,90,90,0.3)',
                    color: '#FF5A5A', fontSize: '14px', fontWeight: '600', cursor: 'pointer',
                    fontFamily: 'inherit', transition: 'all 0.12s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,90,90,0.25)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,90,90,0.15)'}
                >
                  {removeExemptMutation.isPending ? '취소 중...' : '✓ 면제 취소'}
                </button>
              ) : (
                <button
                  onClick={() => exemptMutation.mutate()}
                  disabled={exemptMutation.isPending}
                  style={{
                    width: '100%', padding: '12px', borderRadius: '10px',
                    background: 'rgba(61,220,132,0.15)', border: '1px solid rgba(61,220,132,0.3)',
                    color: '#3DDC84', fontSize: '14px', fontWeight: '600', cursor: 'pointer',
                    fontFamily: 'inherit', transition: 'all 0.12s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(61,220,132,0.25)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(61,220,132,0.15)'}
                >
                  {exemptMutation.isPending ? '처리 중...' : '이번 주 플레이 면제'}
                </button>
              )}
            </div>

            {adjustMsg && (
              <div style={{ padding: '12px 16px', borderRadius: '10px', fontSize: '13px', background: adjustMsg.includes('오류') ? 'rgba(255,90,90,0.1)' : 'rgba(61,220,132,0.1)', color: adjustMsg.includes('오류') ? '#FF5A5A' : '#3DDC84', border: `1px solid ${adjustMsg.includes('오류') ? 'rgba(255,90,90,0.2)' : 'rgba(61,220,132,0.2)'}` }}>
                {adjustMsg}
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setShowAdjust(false)} style={{ flex: 1, padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', color: '#8A8A9A', fontSize: '14px', cursor: 'pointer', fontFamily: 'inherit' }}>닫기</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
