import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import {
  adminGetApplication,
  adminGetApplications,
  adminUpdateStatus,
  type ApplicationFilter,
} from '../../api/admin'
import type { ApplicationResponse, ApplicationStatus } from '../../types'

const STATUSES: ApplicationStatus[] = ['PENDING', 'APPROVED', 'REJECTED', 'CANCELED']
const STATUS_LABEL: Record<ApplicationStatus, string> = {
  PENDING: '검토중', APPROVED: '승인', REJECTED: '반려', CANCELED: '취소',
}

const col = createColumnHelper<ApplicationResponse>()

export default function AdminApplicationsPage() {
  const qc = useQueryClient()
  const [filter, setFilter] = useState<ApplicationFilter>({})
  const [detailId, setDetailId] = useState<number | null>(null)

  const { data = [], isLoading } = useQuery({
    queryKey: ['admin-applications', filter],
    queryFn: () => adminGetApplications(filter),
  })

  const columns = useMemo(
    () => [
      col.accessor('requestedDate', { header: '신청일' }),
      col.accessor('programName', { header: '프로그램' }),
      col.accessor('schoolName', { header: '학교' }),
      col.accessor('teacherName', { header: '교사' }),
      col.accessor('status', {
        header: '상태',
        cell: (c) => <span className={`badge ${c.getValue()}`}>{STATUS_LABEL[c.getValue()]}</span>,
      }),
      col.display({
        id: 'action',
        header: '',
        cell: (c) => <button onClick={() => setDetailId(c.row.original.id)}>상세</button>,
      }),
    ],
    [],
  )

  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() })

  return (
    <div>
      <h1>신청 목록</h1>

      <div className="row filters">
        <select value={filter.status ?? ''} onChange={(e) => setFilter({ ...filter, status: (e.target.value || undefined) as ApplicationStatus })}>
          <option value="">전체 상태</option>
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
        <input className="input" type="date" value={filter.from ?? ''} onChange={(e) => setFilter({ ...filter, from: e.target.value || undefined })} />
        <input className="input" type="date" value={filter.to ?? ''} onChange={(e) => setFilter({ ...filter, to: e.target.value || undefined })} />
        <input className="input" placeholder="학교/교사 검색" value={filter.q ?? ''} onChange={(e) => setFilter({ ...filter, q: e.target.value || undefined })} />
      </div>

      {isLoading && <p>불러오는 중…</p>}
      <table className="table">
        <thead>
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id}>
              {hg.headers.map((h) => (
                <th key={h.id}>{flexRender(h.column.columnDef.header, h.getContext())}</th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((r) => (
            <tr key={r.id}>
              {r.getVisibleCells().map((c) => (
                <td key={c.id}>{flexRender(c.column.columnDef.cell, c.getContext())}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!isLoading && data.length === 0 && <p>신청이 없습니다.</p>}

      {detailId != null && (
        <DetailModal
          id={detailId}
          onClose={() => setDetailId(null)}
          onSaved={() => qc.invalidateQueries({ queryKey: ['admin-applications'] })}
        />
      )}
    </div>
  )
}

// 상세 + 상태변경 모달
function DetailModal({ id, onClose, onSaved }: { id: number; onClose: () => void; onSaved: () => void }) {
  const { data: a, isLoading } = useQuery({
    queryKey: ['admin-application', id],
    queryFn: () => adminGetApplication(id),
  })
  const [adminMemo, setAdminMemo] = useState('')

  const mut = useMutation({
    mutationFn: (status: ApplicationStatus) => adminUpdateStatus(id, status, adminMemo || undefined),
    onSuccess: () => { onSaved(); onClose() },
    onError: () => alert('상태 변경에 실패했습니다.'),
  })

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        {isLoading || !a ? (
          <p>불러오는 중…</p>
        ) : (
          <>
            <h2>신청 상세 #{a.id}</h2>
            <p><b>{a.programName}</b> / {a.requestedDate}</p>
            <p>{a.schoolName} · {a.teacherName} · {a.teacherEmail} · {a.teacherPhone}</p>
            <p>참여 학생 수: {a.participantCount}</p>
            <p>시간대: {a.preferredTimeSlot} / 장소: {a.venue}{a.venueOther ? `(${a.venueOther})` : ''}</p>
            <p>대상학년: {[a.targetGrade1 && '고1', a.targetGrade2 && '고2', a.targetGrade3 && '고3'].filter(Boolean).join(', ')}</p>
            <p>희망학과: {a.desiredDepartments.slice().sort((x, y) => x.preferenceOrder - y.preferenceOrder).map((d) => `${d.preferenceOrder}.${d.name}`).join(' / ')}</p>
            {a.memo && <p>비고: {a.memo}</p>}

            <div className="field">
              <label>관리자 메모 (매칭/사유)</label>
              <textarea className="input" defaultValue={a.adminMemo ?? ''} onChange={(e) => setAdminMemo(e.target.value)} />
            </div>

            <div className="row between">
              <button onClick={onClose}>닫기</button>
              <div className="row">
                <button onClick={() => mut.mutate('REJECTED')} disabled={mut.isPending}>반려</button>
                <button onClick={() => mut.mutate('APPROVED')} disabled={mut.isPending}>승인</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
