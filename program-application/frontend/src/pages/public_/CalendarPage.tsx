import { useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Calendar, dateFnsLocalizer, type View } from 'react-big-calendar'
import { format, parse, startOfWeek, getDay, startOfMonth, endOfMonth } from 'date-fns'
import { ko } from 'date-fns/locale'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import { getPrograms, getProgramsByDate } from '../../api'
import ApplyForm from '../../components/ApplyForm'

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 0 }),
  getDay,
  locales: { ko },
})

function ymd(d: Date) {
  return format(d, 'yyyy-MM-dd')
}

// 메인: 출강 가능 일정 캘린더 + 인라인 신청 (스펙 7절)
export default function CalendarPage() {
  const [cursor, setCursor] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  const from = ymd(startOfMonth(cursor))
  const to = ymd(endOfMonth(cursor))

  const { data: programs = [], isLoading, isError } = useQuery({
    queryKey: ['programs', from, to],
    queryFn: () => getPrograms(from, to),
  })

  const events = useMemo(
    () =>
      programs.map((p) => ({
        title: p.name,
        start: new Date(p.startDate),
        end: new Date(p.endDate),
        allDay: true,
      })),
    [programs],
  )

  return (
    <div className="page">
      <header className="page-head">
        <h1>전공체험 신청</h1>
        <nav><a href="/my">내 신청 내역</a></nav>
      </header>

      <p className="hint">날짜를 클릭하면 아래에서 신청서를 작성할 수 있어요.</p>
      {isLoading && <p>불러오는 중…</p>}
      {isError && <p className="err">일정을 불러오지 못했습니다. (백엔드 미연결)</p>}

      <div style={{ height: 600 }}>
        <Calendar
          localizer={localizer}
          events={events}
          views={['month'] as View[]}
          defaultView="month"
          culture="ko"
          selectable
          date={cursor}
          onNavigate={(d) => { setCursor(d); setSelectedDate(null) }}
          onSelectSlot={(slot) => {
            const d = slot.start
            // 현재 보고 있는 달의 평일만 선택 가능
            const inMonth =
              d.getMonth() === cursor.getMonth() && d.getFullYear() === cursor.getFullYear()
            const day = getDay(d)
            if (!inMonth || day === 0 || day === 6) return
            setSelectedDate(ymd(d))
          }}
          dayPropGetter={(date) => {
            const inMonth =
              date.getMonth() === cursor.getMonth() &&
              date.getFullYear() === cursor.getFullYear()
            if (!inMonth) return {}
            const day = getDay(date)
            if (day === 0) return { className: 'rbc-weekend rbc-sun' }
            if (day === 6) return { className: 'rbc-weekend rbc-sat' }
            return {}
          }}
          messages={{ next: '다음', previous: '이전', today: '오늘', month: '월' }}
        />
      </div>

      {selectedDate && (
        <SelectedDateSection date={selectedDate} onClose={() => setSelectedDate(null)} />
      )}
    </div>
  )
}

// 선택한 날짜의 프로그램 목록 + 인라인 신청 폼
function SelectedDateSection({ date, onClose }: { date: string; onClose: () => void }) {
  const qc = useQueryClient()
  const [programId, setProgramId] = useState<number | null>(null)

  const { data = [], isLoading, isError } = useQuery({
    queryKey: ['programs-by-date', date],
    queryFn: () => getProgramsByDate(date),
  })

  const onApplied = () => {
    setProgramId(null)
    qc.invalidateQueries({ queryKey: ['programs-by-date', date] }) // 잔여슬롯 갱신
  }

  return (
    <section className="selected-date">
      <div className="row between">
        <h2>{date} 신청</h2>
        <button onClick={onClose}>닫기</button>
      </div>

      {isLoading && <p>불러오는 중…</p>}
      {isError && <p className="err">목록을 불러오지 못했습니다. (백엔드 미연결)</p>}
      {!isLoading && !isError && data.length === 0 && <p>이 날짜에 운영되는 프로그램이 없습니다.</p>}

      <div className="cards">
        {data.map((p) => {
          const full = p.remainingApplications <= 0
          const open = programId === p.programId
          return (
            <div className="card" key={p.programId}>
              <h3>{p.programName}</h3>
              {p.description && <p className="desc">{p.description}</p>}
              <p className="slot">
                잔여 {p.remainingApplications} / {p.dailyApplicationLimit}
                {full && <strong className="full"> (마감)</strong>}
              </p>
              <button disabled={full} onClick={() => setProgramId(open ? null : p.programId)}>
                {full ? '마감' : open ? '접기' : '신청하기'}
              </button>
            </div>
          )
        })}
      </div>

      {programId != null && (
        <div className="inline-form">
          <ApplyForm
            programId={programId}
            date={date}
            onSuccess={onApplied}
            onCancel={() => setProgramId(null)}
          />
        </div>
      )}
    </section>
  )
}
