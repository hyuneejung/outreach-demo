import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  adminCreateDepartment,
  adminDeleteDepartment,
  adminGetDepartments,
  adminUpdateDepartment,
  type DepartmentInput,
} from '../../api/admin'
import type { Department } from '../../types'

const EMPTY: DepartmentInput = { name: '', sortOrder: 0, active: true }

export default function AdminDepartmentsPage() {
  const qc = useQueryClient()
  const { data = [], isLoading } = useQuery({ queryKey: ['admin-departments'], queryFn: adminGetDepartments })
  const [editing, setEditing] = useState<Department | null>(null)
  const [form, setForm] = useState<DepartmentInput>(EMPTY)
  const [open, setOpen] = useState(false)

  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin-departments'] })
  const saveMut = useMutation({
    mutationFn: () => (editing ? adminUpdateDepartment(editing.id, form) : adminCreateDepartment(form)),
    onSuccess: () => { invalidate(); setOpen(false) },
  })
  const delMut = useMutation({ mutationFn: (id: number) => adminDeleteDepartment(id), onSuccess: invalidate })

  const openNew = () => { setEditing(null); setForm(EMPTY); setOpen(true) }
  const openEdit = (d: Department) => {
    setEditing(d)
    setForm({ name: d.name, sortOrder: d.sortOrder, active: d.active })
    setOpen(true)
  }

  const sorted = [...data].sort((a, b) => a.sortOrder - b.sortOrder)

  return (
    <div>
      <div className="row between">
        <h1>학과 마스터</h1>
        <button onClick={openNew}>+ 추가</button>
      </div>
      {isLoading && <p>불러오는 중…</p>}
      <table className="table">
        <thead><tr><th>정렬</th><th>이름</th><th>활성</th><th></th></tr></thead>
        <tbody>
          {sorted.map((d) => (
            <tr key={d.id}>
              <td>{d.sortOrder}</td>
              <td>{d.name}</td>
              <td>{d.active ? 'Y' : 'N'}</td>
              <td className="row">
                <button onClick={() => openEdit(d)}>수정</button>
                <button onClick={() => confirm('삭제할까요?') && delMut.mutate(d.id)}>삭제</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {open && (
        <div className="modal-bg" onClick={() => setOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editing ? '학과 수정' : '학과 추가'}</h2>
            <div className="field"><label>이름</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="field"><label>정렬 순서</label>
              <input className="input" type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} /></div>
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
