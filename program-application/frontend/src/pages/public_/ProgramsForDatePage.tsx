import { useNavigate, useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getProgramsByDate } from '../../api'

// 날짜별 운영 프로그램 + 잔여 슬롯 (스펙 7절)
export default function ProgramsForDatePage() {
  const { date = '' } = useParams()
  const navigate = useNavigate()

  const { data = [], isLoading, isError } = useQuery({
    queryKey: ['programs-by-date', date],
    queryFn: () => getProgramsByDate(date),
    enabled: !!date,
  })

  return (
    <div className="page">
      <header className="page-head">
        <h1>{date} 운영 프로그램</h1>
        <nav><Link to="/">← 캘린더</Link></nav>
      </header>

      {isLoading && <p>불러오는 중…</p>}
      {isError && <p className="err">목록을 불러오지 못했습니다. (백엔드 미연결)</p>}
      {!isLoading && !isError && data.length === 0 && <p>이 날짜에 운영되는 프로그램이 없습니다.</p>}

      <div className="cards">
        {data.map((p) => {
          const full = p.remainingApplications <= 0
          return (
            <div className="card" key={p.programId}>
              <h3>{p.programName}</h3>
              {p.description && <p className="desc">{p.description}</p>}
              <p className="slot">
                잔여 {p.remainingApplications} / {p.dailyApplicationLimit}
                {full && <strong className="full"> (마감)</strong>}
              </p>
              <button
                disabled={full}
                onClick={() => navigate(`/apply?programId=${p.programId}&date=${date}`)}
              >
                {full ? '마감' : '신청하기'}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
