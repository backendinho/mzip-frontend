import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '../services/api.js'

const WEEKDAYS = ['월', '화', '수', '목', '금', '토', '일']

function getMonthRange(year, month) {
  const start = new Date(year, month, 1)
  const end = new Date(year, month + 1, 0)
  const fmt = d => {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }
  return { start: fmt(start), end: fmt(end) }
}

function buildCalendarDays(year, month) {
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startOffset = (firstDay.getDay() + 6) % 7
  const days = []
  for (let i = 0; i < startOffset; i++) days.push(null)
  for (let d = 1; d <= lastDay.getDate(); d++) days.push(d)
  return days
}

function toDateKey(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function getAvatarUrl(discordId, avatarHash) {
  if (!avatarHash) return null
  return `https://cdn.discordapp.com/avatars/${discordId}/${avatarHash}.png?size=64`
}

function Avatar({ discordId, avatarHash, username, size = 24, fontSize = 10 }) {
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
    <div title={username} style={{
      width: size, height: size, borderRadius: '50%',
      background: 'rgba(255,255,255,0.12)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize, fontWeight: '700', color: '#FFFFFF', flexShrink: 0,
    }}>
      {username?.[0]?.toUpperCase() || '?'}
    </div>
  )
}

export default function Calendar() {
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())
  const [selected, setSelected] = useState(null)

  const { start, end } = getMonthRange(year, month)

  const { data: records = [] } = useQuery({
    queryKey: ['participations-range', start, end],
    queryFn: () => api.get('/participations/range', { params: { start, end } }).then(r => r.data),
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

  // 날짜별 그룹핑 + 유저 정보 합치기 (서버 별명, avatar hash 우선)
  const byDate = records.reduce((acc, r) => {
    const key = r.date
    if (!acc[key]) acc[key] = []
    const user = userMap[r.userId]
    acc[key].push({
      userId: r.userId,
      username: user?.username || r.username, // DB 서버 별명 우선
      avatarHash: user?.avatar || null,       // avatar hash
    })
    return acc
  }, {})

  const days = buildCalendarDays(year, month)
  const todayKey = toDateKey(today.getFullYear(), today.getMonth(), today.getDate())

  const prevMonth = () => {
    if (month === 0) { setYear(y => y - 1); setMonth(11) }
    else setMonth(m => m - 1)
  }
  const nextMonth = () => {
    if (month === 11) { setYear(y => y + 1); setMonth(0) }
    else setMonth(m => m + 1)
  }

  const handleDayClick = (day) => {
    if (!day) return
    const key = toDateKey(year, month, day)
    setSelected({ date: key, members: byDate[key] || [] })
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '48px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '800', letterSpacing: '-0.8px', color: '#FFFFFF', marginBottom: '8px' }}>
          참여 캘린더
        </h1>
        <p style={{ fontSize: '15px', color: '#8A8A9A' }}>
          날짜를 클릭하면 그날 함께 게임한 클랜원을 확인할 수 있습니다.
        </p>
      </div>

      {/* Month Navigator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        <button onClick={prevMonth} style={navBtn}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
        >←</button>
        <span style={{ fontSize: '20px', fontWeight: '800', color: '#FFFFFF', letterSpacing: '-0.5px', minWidth: '120px', textAlign: 'center' }}>
          {year}년 {month + 1}월
        </span>
        <button onClick={nextMonth} style={navBtn}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
        >→</button>
      </div>

      {/* Calendar */}
      <div style={{ background: '#1E1E24', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '20px', overflow: 'hidden' }}>
        {/* Weekday headers */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          {WEEKDAYS.map((d, i) => (
            <div key={d} style={{
              padding: '14px 0', textAlign: 'center', fontSize: '12px', fontWeight: '700',
              color: i >= 5 ? 'rgba(255,90,90,0.5)' : '#55556A', letterSpacing: '0.5px',
            }}>{d}</div>
          ))}
        </div>

        {/* Days grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
          {days.map((day, i) => {
            const key = day ? toDateKey(year, month, day) : null
            const members = key ? (byDate[key] || []) : []
            const isToday = key === todayKey
            const colIndex = i % 7
            const isLastRow = i >= days.length - 7

            return (
              <div
                key={i}
                onClick={() => handleDayClick(day)}
                style={{
                  minHeight: '110px',
                  padding: '10px 8px',
                  borderRight: colIndex < 6 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                  borderBottom: !isLastRow ? '1px solid rgba(255,255,255,0.04)' : 'none',
                  cursor: day ? 'pointer' : 'default',
                  background: isToday ? 'rgba(255,255,255,0.04)' : 'transparent',
                  transition: 'background 0.12s',
                }}
                onMouseEnter={e => { if (day) e.currentTarget.style.background = 'rgba(255,255,255,0.06)' }}
                onMouseLeave={e => { e.currentTarget.style.background = isToday ? 'rgba(255,255,255,0.04)' : 'transparent' }}
              >
                {day && (
                  <>
                    {/* Date number */}
                    <div style={{ marginBottom: '8px' }}>
                      {isToday ? (
                        <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', color: '#17171B', fontWeight: '800' }}>
                          {day}
                        </span>
                      ) : (
                        <span style={{ fontSize: '13px', fontWeight: '500', color: colIndex >= 5 ? 'rgba(255,90,90,0.5)' : '#8A8A9A' }}>
                          {day}
                        </span>
                      )}
                    </div>

                    {/* Participants */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      {members.slice(0, 4).map((m, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <Avatar
                            discordId={m.userId}
                            avatarHash={m.avatarHash}
                            username={m.username}
                            size={20}
                            fontSize={8}
                          />
                          <span style={{
                            fontSize: '11px', color: '#CCCCCC', fontWeight: '500',
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                            maxWidth: '80px',
                          }}>
                            {m.username}
                          </span>
                        </div>
                      ))}
                      {members.length > 4 && (
                        <span style={{ fontSize: '10px', color: '#55556A', paddingLeft: '2px' }}>
                          +{members.length - 4}명 더보기
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}
          onClick={() => setSelected(null)}
        >
          <div
            style={{ background: '#1E1E24', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '400px', maxHeight: '80vh', overflowY: 'auto' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ marginBottom: '24px' }}>
              <p style={{ fontSize: '13px', color: '#55556A', marginBottom: '6px' }}>{selected.date}</p>
              <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#FFFFFF', letterSpacing: '-0.4px' }}>
                {selected.members.length > 0 ? `${selected.members.length}명 참여` : '참여 기록 없음'}
              </h2>
            </div>

            {selected.members.length === 0 ? (
              <p style={{ color: '#55556A', fontSize: '14px' }}>이날 참여 기록이 없습니다.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {selected.members.map((m, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', background: 'rgba(255,255,255,0.04)', borderRadius: '12px' }}>
                    <Avatar
                      discordId={m.userId}
                      avatarHash={m.avatarHash}
                      username={m.username}
                      size={36}
                      fontSize={14}
                    />
                    <span style={{ fontSize: '14px', fontWeight: '600', color: '#FFFFFF' }}>{m.username}</span>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => setSelected(null)}
              style={{ width: '100%', marginTop: '24px', padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', color: '#8A8A9A', fontSize: '14px', cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

const navBtn = {
  width: '36px', height: '36px',
  borderRadius: '10px',
  background: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(255,255,255,0.08)',
  color: '#FFFFFF', fontSize: '16px', cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  transition: 'background 0.15s',
}
