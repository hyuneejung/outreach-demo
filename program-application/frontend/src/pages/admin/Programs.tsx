import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  adminCreateProgram,
  adminDeleteProgram,
  adminGetPrograms,
  adminUpdateProgram,
  type ProgramInput,
} from '../../api/admin'
import type { Program } from '../../types'

const EMPTY: ProgramInput = {
  name: '',
  description: '',
  startDate: '',
  endDate: '',
  dailyApplicationLimit: 1,
  active: true,
}

export default function AdminProgramsPage() {
  const qc = useQueryClient()
  const { data = [], isLoading } = useQuery({ queryKey: ['admin-programs'], queryFn: adminGetPrograms })
  const [editing, setEditing] = useState<Program | null>(null)
  const [form, setForm] = useState<ProgramInput>(EMPTY)
  const [open, setOpen] = useState(false)

  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin-programs'] })
  const saveMut = useMutation({
    mutationFn: () =>
      editing ? adminUpdateProgram(editing.id, form) : adminCreateProgram(form),
    onSuccess: () => { invalidate(); setOpen(false) },
  })
  const delMut = useMutation({
    mutationFn: (id: number) => adminDeleteProgram(id),
    onSuccess: invalidate,
  })

  const openNew = () => { setEditing(null); setForm(EMPTY); setOpen(true) }
  const openEdit = (p: Program) => {
    setEditing(p)
    setForm({ name: p.name, description: p.description ?? '', startDate: p.startDate, endDate: p.endDate, dailyApplicationLimit: p.dailyApplicationLimit, active: p.active })
    setOpen(true)
  }

  return (
    <div>
      <div className="row between">
        <h1>프로그램</h1>
        <button onClick={openNew}>+ 추가</button>
      </div>
      {isLoading && <p>불러오는 중…</p>}
      <table className="table">
        <thead>
          <tr><th>이름</th><th>기간</th><th>일일한도</th><th>활성</th><th></th></tr>
        </thead>
        <tbody>
          {data.map((p) => (
            <tr key={p.id}>
              <td>{p.name}</td>
              <td>{p.startDate} ~ {p.endDate}</td>
              <td>{p.dailyApplicationLimit}</td>
              <td>{p.active ? 'Y' : 'N'}</td>
              <td className="row">
                <button onClick={() => openEdit(p)}>수정</button>
                <button onClick={() => confirm('삭제할까요?') && delMut.mutate(p.id)}>삭제</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {open && (
        <div className="modal-bg" onClick={() => setOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editing ? '프로그램 수정' : '프로그램 추가'}</h2>
            <div className="field"><label>이름</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="field"><label>설명</label>
              <textarea className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="row">
              <div className="field"><label>시작일</label>
                <input className="input" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></div>
              <div className="field"><label>종료일</label>
                <input className="input" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></div>
            </div>
            <div className="field"><label>일일 신청 한도</label>
              <input className="input" type="number" min={1} value={form.dailyApplicationLimit} onChange={(e) => setForm({ ...form, dailyApplicationLimit: Number(e.target.value) })} /></div>
            <label className="chk"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> 활성</label>
            <div className="row between">
              <button onClick={() => setOpen(false)}>취소</button>
              <button onClick={() => saveMut.mutate()} disabled={saveMut.isPending}>저장</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
