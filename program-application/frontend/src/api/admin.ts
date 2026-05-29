import { client } from './client'
import type { ApplicationResponse, ApplicationStatus, Department, Program } from '../types'

// ===== 관리자 API (스펙 5절) =====
export async function adminLogin(username: string, password: string) {
  // Spring Security 폼 로그인
  const body = new URLSearchParams({ username, password })
  await client.post('/admin/login', body, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  })
}

export async function adminLogout() {
  await client.post('/admin/logout')
}

export async function adminMe() {
  await client.get('/admin/me')
}

// 프로그램 CRUD
export type ProgramInput = Omit<Program, 'id'>
export async function adminGetPrograms() {
  const { data } = await client.get<Program[]>('/admin/programs')
  return data
}
export async function adminCreateProgram(input: ProgramInput) {
  const { data } = await client.post<Program>('/admin/programs', input)
  return data
}
export async function adminUpdateProgram(id: number, input: ProgramInput) {
  const { data } = await client.put<Program>(`/admin/programs/${id}`, input)
  return data
}
export async function adminDeleteProgram(id: number) {
  await client.delete(`/admin/programs/${id}`)
}

// 학과 마스터 CRUD
export type DepartmentInput = Omit<Department, 'id'>
export async function adminGetDepartments() {
  const { data } = await client.get<Department[]>('/admin/departments')
  return data
}
export async function adminCreateDepartment(input: DepartmentInput) {
  const { data } = await client.post<Department>('/admin/departments', input)
  return data
}
export async function adminUpdateDepartment(id: number, input: DepartmentInput) {
  const { data } = await client.put<Department>(`/admin/departments/${id}`, input)
  return data
}
export async function adminDeleteDepartment(id: number) {
  await client.delete(`/admin/departments/${id}`)
}

// 신청 목록/상세/상태변경
export interface ApplicationFilter {
  status?: ApplicationStatus
  from?: string
  to?: string
  programId?: number
  q?: string
}
export async function adminGetApplications(filter: ApplicationFilter) {
  const { data } = await client.get<ApplicationResponse[]>('/admin/applications', {
    params: filter,
  })
  return data
}
export async function adminGetApplication(id: number) {
  const { data } = await client.get<ApplicationResponse>(`/admin/applications/${id}`)
  return data
}
export async function adminUpdateStatus(
  id: number,
  status: ApplicationStatus,
  adminMemo?: string,
) {
  const { data } = await client.patch<ApplicationResponse>(`/admin/applications/${id}/status`, {
    status,
    adminMemo,
  })
  return data
}
