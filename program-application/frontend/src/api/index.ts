import { client } from './client'
import type {
  ApplicationResponse,
  DateAvailability,
  Department,
  Program,
  Venue,
} from '../types'

// ===== 공개 API (스펙 5절) =====
export async function getPrograms(from: string, to: string) {
  const { data } = await client.get<Program[]>('/programs', { params: { from, to } })
  return data
}

export async function getProgram(id: number) {
  const { data } = await client.get<Program>(`/programs/${id}`)
  return data
}

export async function getProgramsByDate(date: string) {
  const { data } = await client.get<DateAvailability[]>('/programs/by-date', { params: { date } })
  return data
}

export async function getDepartments() {
  const { data } = await client.get<Department[]>('/departments')
  return data
}

// 백엔드 ApplicationCreateRequest (스펙 5절) — majorMode 없이 XOR 필드만
export interface DesiredDepartmentInput {
  departmentId?: number
  customName?: string
  preferenceOrder: number
}
export interface ApplicationCreateRequest {
  programId: number
  requestedDate: string
  schoolName: string
  teacherName: string
  teacherEmail: string
  teacherPhone: string
  participantCount: number
  desiredDepartments: DesiredDepartmentInput[]
  preferredTimeSlot: string
  venue: Venue
  venueOther?: string
  targetGrade1: boolean
  targetGrade2: boolean
  targetGrade3: boolean
  memo?: string
}

export async function createApplication(req: ApplicationCreateRequest) {
  const { data } = await client.post<ApplicationResponse>('/applications', req)
  return data
}

export async function getMyApplications(email: string) {
  const { data } = await client.get<ApplicationResponse[]>('/applications', { params: { email } })
  return data
}

export async function cancelApplication(id: number, email: string) {
  await client.delete(`/applications/${id}`, { params: { email } })
}
