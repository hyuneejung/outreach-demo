import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminLogin } from '../../api/admin'

// 관리자 폼 로그인 (스펙 9절)
export default function AdminLogin() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr('')
    setLoading(true)
    try {
      await adminLogin(username, password)
      navigate('/admin/applications')
    } catch {
      setErr('아이디 또는 비밀번호가 올바르지 않습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page narrow">
      <h1>관리자 로그인</h1>
      <form className="form" onSubmit={onSubmit}>
        <div className="field">
          <label>아이디</label>
          <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} required />
        </div>
        <div className="field">
          <label>비밀번호</label>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        {err && <p className="err">{err}</p>}
        <button type="submit" disabled={loading}>로그인</button>
      </form>
    </div>
  )
}
