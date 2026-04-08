import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import logo from '../assets/logo.png'

export default function Header() {
  const { user, isAdmin, isAuthenticated, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const navLinks = [
    { to: '/participation', label: '플레이 현황', protected: true },
    { to: '/calendar', label: '참여 캘린더', protected: true },
    { to: '/leaves', label: '휴무 신청', protected: true },
    { to: '/apply', label: '가입 신청', protected: false },
    ...(isAdmin ? [
      { to: '/dashboard', label: '대시보드', admin: true },
      { to: '/members', label: '클랜원 관리', admin: true },
    ] : []),
  ]

  const isActive = (path) => location.pathname === path

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      height: '64px',
      background: 'rgba(23, 23, 27, 0.85)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        height: '100%',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '32px',
      }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          <div style={{
            padding: '2px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #ff0000, #ff7700, #ffff00, #00ff00, #0000ff, #8b00ff)',
            flexShrink: 0,
          }}>
            <img src={logo} alt="MZIP" style={{ width: '32px', height: '32px', borderRadius: '8px', objectFit: 'cover', display: 'block' }} />
          </div>
          <span style={{ fontWeight: '800', fontSize: '15px', color: '#FFFFFF', letterSpacing: '-0.5px' }}>
            MZIP
          </span>
        </Link>

        {/* Nav Links */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '4px', flex: 1 }}>
          {navLinks.map(link => (
            (!link.protected || isAuthenticated) && (
              <Link
                key={link.to}
                to={link.to}
                style={{
                  padding: '7px 14px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '500',
                  color: isActive(link.to) ? '#FFFFFF' : '#8A8A9A',
                  background: isActive(link.to) ? 'rgba(255,255,255,0.08)' : 'transparent',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => {
                  if (!isActive(link.to)) {
                    e.currentTarget.style.color = '#FFFFFF'
                    e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive(link.to)) {
                    e.currentTarget.style.color = '#8A8A9A'
                    e.currentTarget.style.background = 'transparent'
                  }
                }}
              >
                {link.admin && (
                  <span style={{
                    fontSize: '10px',
                    background: 'rgba(255,255,255,0.12)',
                    color: '#8A8A9A',
                    padding: '1px 5px',
                    borderRadius: '4px',
                    marginRight: '6px',
                    fontWeight: '600',
                    letterSpacing: '0.3px',
                  }}>
                    ADMIN
                  </span>
                )}
                {link.label}
              </Link>
            )
          ))}
        </nav>

        {/* Right: Auth */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          {isAuthenticated ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#FFFFFF',
                }}>
                  {user?.username?.[0]?.toUpperCase() || '?'}
                </div>
                <span style={{ fontSize: '14px', color: '#CCCCCC', fontWeight: '500' }}>
                  {user?.username}
                </span>
              </div>
              <button
                onClick={handleLogout}
                style={{
                  padding: '7px 14px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: '500',
                  color: '#8A8A9A',
                  background: 'transparent',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.color = '#FFFFFF'
                  e.currentTarget.style.background = 'rgba(255,255,255,0.06)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.color = '#8A8A9A'
                  e.currentTarget.style.background = 'transparent'
                }}
              >
                로그아웃
              </button>
            </>
          ) : (
            <Link
              to="/login"
              style={{
                padding: '8px 18px',
                borderRadius: '10px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#17171B',
                background: '#FFFFFF',
                transition: 'all 0.15s',
                display: 'inline-block',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#E8E8E8' }}
              onMouseLeave={e => { e.currentTarget.style.background = '#FFFFFF' }}
            >
              로그인
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
