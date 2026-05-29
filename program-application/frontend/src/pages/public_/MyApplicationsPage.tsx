import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cancelApplication, getMyApplications } from '../../api'
import type { ApplicationStatus } from '../../types'

const STATUS_LABEL: Record<ApplicationStatus, string> = {
  PENDING: '검토중',
  APPROVED: '승인',
  REJECTED: '반려',
  CANCELED: '취소',
}

// 본인 이메일로 신청 내역 조회 + 취소 (스펙 7절)
export default function MyApplicationsPage() {
  const [email, setEmail] = useState('')
  const [query, setQuery] = useState('')
  const qc = useQueryClient()

  const { data = [], isLoading, isError } = useQuery({
    queryKey: ['my-applications', query],
    queryFn: () => getMyApplications(query),
    enabled: !!query,
  })

  const cancelMut = useMutation({
    mutationFn: (id: number) => cancelApplication(id, query),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['my-applications', query] }),
    onError: () => alert('취소에 실패했습니다. 승인된 신청은 입학팀에 문의하세요.'),
  })

  return (
    <div className="page">
      <header className="page-head">
        <h1>내 신청 내역</h1>
        <nav><Link to="/">← 캘린더</Link></nav>
      </header>

      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault()
          setQuery(email.trim())
        }}
      >
        <input
          className="input"
          type="email"
          placeholder="신청 시 입력한 이메일"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <button type="submit">조회</button>
      </form>

      {isLoading && <p>불러오는 중…</p>}
      {isError && <p className="err">조회에 실패했습니다. (백엔드 미연결)</p>}
      {query && !isLoading && !isError && data.length === 0 && <p>신청 내역이 없습니다.</p>}

      <div className="cards">
        {data.map((a) => (
          <div className="card" key={a.id}>
            <div className="row between">
              <strong>{a.programName}</strong>
              <span className={`badge ${a.status}`}>{STATUS_LABEL[a.status]}</span>
            </div>
            <p>신청일: {a.requestedDate}</p>
            <p>{a.schoolName} · {a.teacherName}</p>
            <p>
              희망학과:{' '}
              {a.desiredDepartments
                .slice()
                .sort((x, y) => x.preferenceOrder - y.preferenceOrder)
                .map((d) => `${d.preferenceOrder}.${d.name}`)
                .join(' / ')}
            </p>
            {a.status === 'PENDING' && (
              <button onClick={() => cancelMut.mutate(a.id)} disabled={cancelMut.isPending}>
                취소
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
