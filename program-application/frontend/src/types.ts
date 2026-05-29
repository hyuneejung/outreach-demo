// 스펙 5절 DTO 기준 도메인 타입
export type Venue = 'HALL' | 'CLASSROOM' | 'GYM' | 'OTHER'
export type ApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELED'

export interface Department {
  id: number
  name: string
  sortOrder: number
  active: boolean
}

export interface Program {
  id: number
  name: string
  description?: string
  startDate: string // yyyy-MM-dd
  endDate: string
  dailyApplicationLimit: number
  active: boolean
}

export interface DateAvailability {
  programId: number
  programName: string
  description?: string
  dailyApplicationLimit: number
  reservedApplications: number
  remainingApplications: number
}

export interface DesiredDepartmentResponse {
  departmentId: number | null
  name: string
  custom: boolean
  preferenceOrder: number
}

export interface ApplicationResponse {
  id: number
  programId: number
  programName: string
  requestedDate: string
  schoolName: string
  teacherName: string
  teacherEmail: string
  teacherPhone: string
  participantCount: number
  desiredDepartments: DesiredDepartmentResponse[]
  preferredTimeSlot: string
  venue: Venue
  venueOther?: string | null
  targetGrade1: boolean
  targetGrade2: boolean
  targetGrade3: boolean
  memo?: string | null
  adminMemo?: string | null
  status: ApplicationStatus
  createdAt: string
}
