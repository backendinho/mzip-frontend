import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const styles = {
  nav: {
    backgroundColor: '#17171B',
    borderBottom: '1px solid rgba(200, 169, 81, 0.25)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    boxShadow: '0 2px 20px rgba(0,0,0,0.5)',
  },
  inner: {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: '0 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '64px',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    textDecoration: 'none',
  },
  logoIcon: {
    width: '36px',
    height: '36px',
    background: 'linear-gradient(135deg, #C8A951, #8B7236)',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    fontWeight: '700',
    color: '#17171B',
    flexShrink: 0,
  },
  logoText: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#C8A951',
    letterSpacing: '0.5px',
    whiteSpace: 'nowrap',
  },
  logoSub: {
    fontSize: '11px',
    color: '#A0A0A0',
    letterSpacing: '2px',
    textTransform: 'uppercase',
    display: 'block',
    lineHeight: 1,
  },
  links: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  userBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '6px 12px',
    background: '#1E1E24',
    borderRadius: '8px',
    border: '1px solid #2A2A35',
  },
  avatar: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #C8A951, #8B7236)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: '700',
    color: '#17171B',
    flexShrink: 0,
  },
  username: {
    fontSize: '13px',
    color: '#E0E0E0',
    fontWeight: '500',
  },
  roleBadge: {
    fontSize: '10px',
    padding: '2px 6px',
    borderRadius: '4px',
    background: 'rgba(200, 169, 81, 0.15)',
    color: '#C8A951',
    border: '1px solid rgba(200, 169, 81, 0.3)',
    fontWeight: '600',
    letterSpacing: '0.5px',
    textTransform: 'uppercase',
  },
  logoutBtn: {
    background: 'transparent',
    border: '1px solid #2A2A35',
    color: '#A0A0A0',
    padding: '6px 14px',
    borderRadius: '6px',
    fontSize: '13px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    fontFamily: 'inherit',
  },
  hamburger: {
    display: 'none',
    background: 'none',
    border: 'none',
    color: '#A0A0A0',
    fontSize: '22px',
    cursor: 'pointer',
    padding: '4px',
  },
}

function NavItem({ to, children }) {
  return (
    <NavLink
      to={to}
      style={({ isActive }) => ({
        display: 'flex',
        alignItems: 'center',
        padding: '6px 14px',
        borderRadius: '6px',
        fontSize: '14px',
        fontWeight: isActive ? '600' : '400',
        color: isActive ? '#C8A951' : '#A0A0A0',
        background: isActive ? 'rgba(200, 169, 81, 0.1)' : 'transparent',
        border: isActive ? '1px solid rgba(200, 169, 81, 0.2)' : '1px solid transparent',
        transition: 'all 0.2s',
        textDecoration: 'none',
        whiteSpace: 'nowrap',
      })}
      onMouseEnter={e => {
        if (!e.currentTarget.style.background.includes('0.1')) {
          e.currentTarget.style.color = '#E0E0E0'
          e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
        }
      }}
      onMouseLeave={e => {
        const isActive = e.currentTarget.getAttribute('aria-current') === 'page'
        if (!isActive) {
          e.currentTarget.style.color = '#A0A0A0'
          e.currentTarget.style.background = 'transparent'
        }
      }}
    >
      {children}
    </NavLink>
  )
}

export default function Navbar() {
  const { user, logout, isAdmin, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (!isAuthenticated) return null

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>
        {/* Logo */}
        <NavLink to="/" style={styles.logo}>
          <div style={styles.logoIcon}>P</div>
          <div>
            <span style={styles.logoText}>클랜 매니저</span>
            <span style={styles.logoSub}>PUBG Clan</span>
          </div>
        </NavLink>

        {/* Nav Links */}
        <div style={styles.links}>
          <NavItem to="/">대시보드</NavItem>
          <NavItem to="/participation">참여현황</NavItem>
          {isAdmin && <NavItem to="/members">클랜원 관리</NavItem>}
        </div>

        {/* Right Side */}
        <div style={styles.right}>
          {user && (
            <div style={styles.userBadge}>
              <div style={styles.avatar}>
                {(user.username || 'U')[0].toUpperCase()}
              </div>
              <div>
                <div style={styles.username}>{user.username || '사용자'}</div>
              </div>
              {isAdmin && <span style={styles.roleBadge}>Admin</span>}
            </div>
          )}
          <button
            style={styles.logoutBtn}
            onClick={handleLogout}
            onMouseEnter={e => {
              e.currentTarget.style.color = '#F44336'
              e.currentTarget.style.borderColor = 'rgba(244, 67, 54, 0.4)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.color = '#A0A0A0'
              e.currentTarget.style.borderColor = '#2A2A35'
            }}
          >
            로그아웃
          </button>
        </div>
      </div>
    </nav>
  )
}
