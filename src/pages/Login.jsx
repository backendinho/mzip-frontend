import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import logo from '../assets/logo.png'

const DISCORD_CLIENT_ID = import.meta.env.VITE_DISCORD_CLIENT_ID || 'YOUR_CLIENT_ID'
const REDIRECT_URI = encodeURIComponent(window.location.origin + '/auth/callback')
const DISCORD_OAUTH_URL = `https://discord.com/api/oauth2/authorize?client_id=${DISCORD_CLIENT_ID}&redirect_uri=${REDIRECT_URI}&response_type=code&scope=identify`

export default function Login() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true })
  }, [isAuthenticated, navigate])

  return (
    <div style={{
      minHeight: '100vh',
      background: '#17171B',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
    }}>
      <div style={{ width: '100%', maxWidth: '400px' }}>
        {/* Logo */}
        <div style={{ marginBottom: '48px' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', marginBottom: '40px' }}>
            <div style={{
              padding: '2px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #ff0000, #ff7700, #ffff00, #00ff00, #0000ff, #8b00ff)',
              flexShrink: 0,
            }}>
              <img src={logo} alt="MiMM" style={{ width: '32px', height: '32px', borderRadius: '8px', objectFit: 'cover', display: 'block' }} />
            </div>
            <span style={{ fontSize: '15px', fontWeight: '800', color: '#FFFFFF', letterSpacing: '-0.5px' }}>MiMM</span>
          </Link>

          <h1 style={{
            fontSize: '28px',
            fontWeight: '800',
            color: '#FFFFFF',
            letterSpacing: '-0.6px',
            lineHeight: '1.3',
            marginBottom: '10px',
          }}>
            로그인
          </h1>
          <p style={{ fontSize: '15px', color: '#8A8A9A', lineHeight: '1.6' }}>
            Discord 계정으로 간편하게 접속하세요.
          </p>
        </div>

        {/* Discord Login Button */}
        <button
          onClick={() => { window.location.href = DISCORD_OAUTH_URL }}
          style={{
            width: '100%',
            padding: '15px 24px',
            background: '#5865F2',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '12px',
            fontSize: '15px',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            transition: 'background 0.15s',
            fontFamily: 'inherit',
            marginBottom: '16px',
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#4752C4'}
          onMouseLeave={e => e.currentTarget.style.background = '#5865F2'}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057c.002.022.015.043.03.056a19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/>
          </svg>
          Discord로 로그인
        </button>

        <div style={{
          padding: '16px',
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '10px',
          fontSize: '13px',
          color: '#55556A',
          lineHeight: '1.6',
          marginBottom: '32px',
        }}>
          클랜원으로 등록된 Discord 계정만 로그인할 수 있습니다.
        </div>

        <div style={{ textAlign: 'center' }}>
          <span style={{ fontSize: '14px', color: '#55556A' }}>클랜 가입을 원하시나요? </span>
          <Link
            to="/apply"
            style={{ fontSize: '14px', color: '#FFFFFF', fontWeight: '600', borderBottom: '1px solid rgba(255,255,255,0.3)', paddingBottom: '1px' }}
          >
            가입 신청하기
          </Link>
        </div>
      </div>
    </div>
  )
}
