import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getProgram } from '../../api'
import ApplyForm from '../../components/ApplyForm'

// /apply?programId=&date= 직접 접근용 (캘린더 인라인 신청과 별개 경로)
export default function ApplyPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const programId = Number(params.get('programId'))
  const date = params.get('date') ?? ''

  const { data: program } = useQuery({
    queryKey: ['program', programId],
    queryFn: () => getProgram(programId),
    enabled: !!programId,
  })

  if (!programId || !date) {
    return (
      <div className="page">
        <p className="err">잘못된 접근입니다.</p>
        <Link to="/">캘린더로</Link>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1>출강 신청</h1>
        <nav><Link to="/">← 캘린더</Link></nav>
      </header>

      <div className="apply-summary">
        <strong>{program?.name ?? `프로그램 #${programId}`}</strong> / {date}
      </div>

      <ApplyForm programId={programId} date={date} onSuccess={() => navigate('/my')} />
    </div>
  )
}
