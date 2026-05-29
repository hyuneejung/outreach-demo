import { useEffect } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { adminLogout, adminMe } from '../../api/admin'

// 인증 가드 + 관리자 공통 레이아웃 (스펙 7절)
export default function AdminLayout() {
  const navigate = useNavigate()
  const { isError, isLoading } = useQuery({
    queryKey: ['admin-me'],
    queryFn: adminMe,
    retry: false,
  })

  useEffect(() => {
    if (isError) navigate('/admin/login')
  }, [isError, navigate])

  if (isLoading) return <div className="page">인증 확인 중…</div>
  if (isError) return null

  const onLogout = async () => {
    await adminLogout()
    navigate('/admin/login')
  }

  return (
    <div className="admin">
      <aside className="admin-nav">
        <h2><Link to="/admin">관리자</Link></h2>
        <NavLink to="/admin/applications">신청 목록</NavLink>
        <NavLink to="/admin/programs">프로그램</NavLink>
        <NavLink to="/admin/departments">학과</NavLink>
        <button className="logout" onClick={onLogout}>로그아웃</button>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  )
}
