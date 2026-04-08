import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '../services/api.js'

function getWeekRange(offset) {
  const now = new Date()
  const monday = new Date(now)
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7) + offset * 7)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  const fmt = d => `${d.getMonth() + 1}월 ${d.getDate()}일`
  return `${fmt(monday)} — ${fmt(sunday)}`
}

function getAvatarUrl(discordId, avatarHash) {
  if (!avatarHash) return null
  return `https://cdn.discordapp.com/avatars/${discordId}/${avatarHash}.png?size=64`
}

function Avatar({ discordId, avatarHash, username, size = 36 }) {
  const url = getAvatarUrl(discordId, avatarHash)
  return url ? (
    <img
      src={url}
      alt={username}
      title={username}
      style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
      onError={e => {
        e.currentTarget.style.display = 'none'
        e.currentTarget.nextSibling.style.display = 'flex'
      }}
    />
  ) : (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: 'rgba(255,255,255,0.12)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size / 2, fontWeight: '700', color: '#FFFFFF', flexShrink: 0,
    }}>
      {username?.[0]?.toUpperCase() || '?'}
    </div>
  )
}

export default function Participation() {
  const [weekOffset, setWeekOffset] = useState(0)

  const { data: rows = [], isLoading, isError } = useQuery({
    queryKey: ['weekly-summary', weekOffset],
    queryFn: () => api.get('/participations/weekly/summary', { params: { offset: weekOffset } }).then(r => r.data),
  })

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => api.get('/users').then(r => r.data),
  })

  // userId → user 매핑
  const userMap = users.reduce((acc, u) => {
    acc[u.discordId] = u
    return acc
  }, {})

  const met = rows.filter(r => r.status === 'met').length
  const below = rows.filter(r => r.status === 'below').length
  const rate = rows.length ? Math.round((met / rows.length) * 100) : 0

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '48px 24px' }}>
      {/* Page Header */}
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '800', letterSpacing: '-0.8px', color: '#FFFFFF', marginBottom: '8px' }}>
          플레이 현황
        </h1>
        <p style={{ fontSize: '15px', color: '#8A8A9A' }}>
          클랜원의 주간 참여 현황을 확인하세요.
        </p>
      </div>

      {/* Week Navigator */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '16px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => setWeekOffset(o => o - 1)}
            style={{
              width: '36px', height: '36px',
              borderRadius: '10px',
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: '#FFFFFF', fontSize: '16px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
          >←</button>

          <div>
            <div style={{ fontSize: '16px', fontWeight: '700', color: '#FFFFFF' }}>{getWeekRange(weekOffset)}</div>
            <div style={{ fontSize: '12px', color: '#55556A', marginTop: '2px' }}>
              {weekOffset === 0 ? '이번 주' : weekOffset === -1 ? '지난 주' : `${Math.abs(weekOffset)}주 전`}
            </div>
          </div>

          <button
            onClick={() => setWeekOffset(o => Math.min(0, o + 1))}
            disabled={weekOffset === 0}
            style={{
              width: '36px', height: '36px',
              borderRadius: '10px',
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: weekOffset === 0 ? '#3A3A4A' : '#FFFFFF',
              fontSize: '16px',
              cursor: weekOffset === 0 ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => { if (weekOffset < 0) e.currentTarget.style.background = 'rgba(255,255,255,0.1)' }}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
          >→</button>
        </div>

        {/* Summary */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { label: '전체', value: rows.length, color: '#8A8A9A' },
            { label: '충족', value: met, color: '#3DDC84' },
            { label: '미달', value: below, color: '#FF5A5A' },
            { label: '참여율', value: `${rate}%`, color: '#FFFFFF' },
          ].map(b => (
            <div key={b.label} style={{
              padding: '8px 16px',
              background: '#1E1E24',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: '10px',
              display: 'flex', gap: '8px', alignItems: 'center',
            }}>
              <span style={{ fontSize: '12px', color: '#55556A' }}>{b.label}</span>
              <span style={{ fontSize: '15px', fontWeight: '700', color: b.color }}>{b.value}</span>
            </div>
          ))}
        </div>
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
            <div style={{
              width: '32px', height: '32px',
              border: '2px solid rgba(255,255,255,0.08)',
              borderTopColor: '#FFFFFF',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
              margin: '0 auto 12px',
            }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            <p style={{ color: '#55556A', fontSize: '14px' }}>불러오는 중...</p>
          </div>
        ) : isError ? (
          <div style={{ padding: '80px', textAlign: 'center' }}>
            <p style={{ color: '#FF5A5A', fontSize: '14px' }}>데이터를 불러오지 못했습니다.</p>
          </div>
        ) : rows.length === 0 ? (
          <div style={{ padding: '80px', textAlign: 'center' }}>
            <p style={{ color: '#55556A', fontSize: '15px', fontWeight: '600', marginBottom: '8px' }}>이번 주 참여 기록이 없습니다.</p>
            <p style={{ color: '#3A3A4A', fontSize: '13px' }}>디스코드 채널에서 클랜원을 멘션하면 자동으로 기록됩니다.</p>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                {['#', '닉네임', '참여 횟수', '상태'].map(h => (
                  <th key={h} style={{
                    padding: '18px 24px',
                    textAlign: 'left',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#55556A',
                    letterSpacing: '0.3px',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => {
                const isMet = row.status === 'met'
                return (
                  <tr
                    key={row.userId}
                    style={{
                      borderBottom: i < rows.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                      transition: 'background 0.12s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '16px 24px', fontSize: '13px', color: '#55556A', width: '48px' }}>{i + 1}</td>
                    <td style={{ padding: '16px 24px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Avatar 
                          discordId={row.userId}
                          avatarHash={userMap[row.userId]?.avatar || null}
                          username={row.username}
                          size={36}
                        />
                        <span style={{ fontSize: '14px', fontWeight: '600', color: '#FFFFFF' }}>{row.username}</span>
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <span style={{ fontSize: '20px', fontWeight: '800', color: '#FFFFFF', letterSpacing: '-0.5px' }}>
                        {row.weeklyCount}
                      </span>
                      <span style={{ fontSize: '12px', color: '#55556A', marginLeft: '3px' }}>회</span>
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <span style={{
                        padding: '5px 14px',
                        borderRadius: '100px',
                        fontSize: '12px',
                        fontWeight: '600',
                        background: row.isExempt ? 'rgba(255,193,7,0.15)' : (isMet ? 'rgba(61,220,132,0.1)' : 'rgba(255,90,90,0.1)'),
                        color: row.isExempt ? '#FFC107' : (isMet ? '#3DDC84' : '#FF5A5A'),
                      }}>
                        {row.isExempt && row.status === 'met' ? '면제' : (isMet ? '충족' : '미달')}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
