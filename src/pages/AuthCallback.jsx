import { useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import api from '../services/api.js'

export default function AuthCallback() {
  const [searchParams] = useSearchParams()
  const { login } = useAuth()
  const navigate = useNavigate()
  const called = useRef(false)

  useEffect(() => {
    if (called.current) return
    called.current = true

    const code = searchParams.get('code')
    const error = searchParams.get('error')

    if (error || !code) {
      navigate('/login', { replace: true })
      return
    }

    api.post(`auth/discord?code=${encodeURIComponent(code)}`)
      .then(res => {
        const { token, user } = res.data
        login(token, user)
        navigate('/', { replace: true })
      })
      .catch((error) => {
        console.error('Discord auth error:', error)
        navigate('/login', { replace: true })
      })
  }, [])

  return (
    <div style={{
      minHeight: '100vh',
      background: '#17171B',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '20px',
      color: '#A0A0A0',
    }}>
      <div style={{
        width: '48px',
        height: '48px',
        border: '3px solid rgba(200,169,81,0.2)',
        borderTopColor: '#C8A951',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <p style={{ fontSize: '15px' }}>Discord 인증 처리 중...</p>
    </div>
  )
}
