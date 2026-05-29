import { z } from 'zod'

// 스펙 8절 zod 스키마
export const VenueEnum = z.enum(['HALL', 'CLASSROOM', 'GYM', 'OTHER'])

const desiredDept = z.discriminatedUnion('majorMode', [
  z.object({
    majorMode: z.literal('SELECT'),
    departmentId: z.number().int().positive(),
    customName: z.undefined().optional(),
    preferenceOrder: z.number().int().min(1).max(9),
  }),
  z.object({
    majorMode: z.literal('CUSTOM'),
    departmentId: z.undefined().optional(),
    customName: z.string().min(1, '학과를 입력해주세요').max(200),
    preferenceOrder: z.number().int().min(1).max(9),
  }),
])

export const applicationSchema = z
  .object({
    programId: z.number().int().positive(),
    requestedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    schoolName: z.string().min(1, '학교명을 입력해주세요').max(200),
    teacherName: z.string().min(1, '교사명을 입력해주세요').max(100),
    teacherEmail: z.string().email('이메일 형식이 아닙니다'),
    teacherPhone: z.string().regex(/^[0-9\-+() ]{8,30}$/, '전화번호 형식을 확인해주세요'),
    participantCount: z.number().int().min(1, '1명 이상').max(500),

    desiredDepartments: z
      .array(desiredDept)
      .min(1, '희망 학과를 1개 이상 선택해주세요')
      .max(9)
      .refine(
        (arr) => new Set(arr.map((d) => d.preferenceOrder)).size === arr.length,
        '우선순위가 중복되었습니다',
      ),

    preferredTimeSlot: z.string().min(1, '희망 시간대를 입력해주세요').max(100),
    venue: VenueEnum,
    venueOther: z.string().max(200).optional().or(z.literal('')),

    targetGrade1: z.boolean(),
    targetGrade2: z.boolean(),
    targetGrade3: z.boolean(),

    memo: z.string().max(1000).optional().or(z.literal('')),
  })
  .refine((d) => d.targetGrade1 || d.targetGrade2 || d.targetGrade3, {
    message: '대상 학년을 1개 이상 선택해주세요',
    path: ['targetGrade1'],
  })
  .refine((d) => d.venue !== 'OTHER' || (d.venueOther && d.venueOther.length > 0), {
    message: '장소를 직접 입력해주세요',
    path: ['venueOther'],
  })

export type ApplicationForm = z.infer<typeof applicationSchema>
