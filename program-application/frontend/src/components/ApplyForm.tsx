import { useForm, FormProvider, useFormContext } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { AxiosError } from 'axios'
import { applicationSchema, type ApplicationForm } from '../schemas/application'
import { createApplication, getDepartments, type ApplicationCreateRequest } from '../api'
import DesiredMajorList from './form/DesiredMajorList'
import TimeSlotField from './form/TimeSlotField'
import VenueField from './form/VenueField'
import TargetGradesField from './form/TargetGradesField'

// 에러 코드 → 안내문 (스펙 5절)
const ERR_MSG: Record<string, string> = {
  DUPLICATE_APPLICATION: '이미 같은 날짜에 신청한 내역이 있습니다.',
  CAPACITY_EXCEEDED: '해당 날짜 신청이 마감되었습니다.',
  OUT_OF_RANGE: '프로그램 운영 기간이 아닙니다.',
  INVALID_DEPARTMENT_INPUT: '희망 학과 입력을 확인해주세요.',
  INVALID_VENUE_INPUT: '행사 장소 입력을 확인해주세요.',
  NO_TARGET_GRADE: '대상 학년을 1개 이상 선택해주세요.',
}

// 신청 폼 본체 (캘린더 인라인 / 신청 페이지 양쪽에서 재사용)
export default function ApplyForm({
  programId,
  date,
  onSuccess,
  onCancel,
}: {
  programId: number
  date: string
  onSuccess: () => void
  onCancel?: () => void
}) {
  const [submitErr, setSubmitErr] = useState('')

  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: getDepartments,
  })

  const methods = useForm<ApplicationForm>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      programId,
      requestedDate: date,
      schoolName: '',
      teacherName: '',
      teacherEmail: '',
      teacherPhone: '',
      participantCount: 1,
      desiredDepartments: [{ majorMode: 'SELECT', preferenceOrder: 1 }] as never,
      preferredTimeSlot: '',
      venue: undefined as never,
      venueOther: '',
      targetGrade1: false,
      targetGrade2: false,
      targetGrade3: false,
      memo: '',
    },
  })

  const onSubmit = async (form: ApplicationForm) => {
    setSubmitErr('')
    // 폼(majorMode 포함) → 백엔드 요청(XOR 필드만)으로 변환
    const req: ApplicationCreateRequest = {
      programId: form.programId,
      requestedDate: form.requestedDate,
      schoolName: form.schoolName,
      teacherName: form.teacherName,
      teacherEmail: form.teacherEmail,
      teacherPhone: form.teacherPhone,
      participantCount: form.participantCount,
      desiredDepartments: form.desiredDepartments.map((d) => ({
        departmentId: d.majorMode === 'SELECT' ? d.departmentId : undefined,
        customName: d.majorMode === 'CUSTOM' ? d.customName : undefined,
        preferenceOrder: d.preferenceOrder,
      })),
      preferredTimeSlot: form.preferredTimeSlot,
      venue: form.venue,
      venueOther: form.venue === 'OTHER' ? form.venueOther || undefined : undefined,
      targetGrade1: form.targetGrade1,
      targetGrade2: form.targetGrade2,
      targetGrade3: form.targetGrade3,
      memo: form.memo || undefined,
    }
    try {
      await createApplication(req)
      alert('신청이 접수되었습니다.')
      onSuccess()
    } catch (e) {
      const code = (e as AxiosError<{ code?: string }>).response?.data?.code
      setSubmitErr((code && ERR_MSG[code]) || '신청에 실패했습니다. 잠시 후 다시 시도해주세요.')
    }
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} className="form">
        <fieldset>
          <legend>학교 정보</legend>
          <Field name="schoolName" label="학교명 *" />
          <Field name="teacherName" label="교사명 *" />
          <Field name="teacherEmail" label="이메일 *" type="email" />
          <Field name="teacherPhone" label="전화 *" />
        </fieldset>

        <fieldset>
          <legend>행사 정보</legend>
          <Field name="participantCount" label="참여 학생 수 *" type="number" />
          <TimeSlotField />
          <VenueField />
          <TargetGradesField />
        </fieldset>

        <fieldset>
          <legend>희망 학과</legend>
          <DesiredMajorList departments={departments} />
        </fieldset>

        <fieldset>
          <legend>비고</legend>
          <textarea className="input" rows={3} {...methods.register('memo')} />
        </fieldset>

        {submitErr && <p className="err">{submitErr}</p>}
        <div className="row between">
          {onCancel && <button type="button" onClick={onCancel}>닫기</button>}
          <button type="submit" disabled={methods.formState.isSubmitting}>
            신청 제출
          </button>
        </div>
      </form>
    </FormProvider>
  )
}

// 간단 텍스트/숫자 입력 헬퍼 (FormProvider 컨텍스트 사용)
function Field({ name, label, type = 'text' }: { name: keyof ApplicationForm; label: string; type?: string }) {
  const { register, formState } = useFormContext<ApplicationForm>()
  const err = (formState.errors as Record<string, { message?: string }>)[name]?.message
  return (
    <div className="field">
      <label>{label}</label>
      <input
        className="input"
        type={type}
        {...register(name, type === 'number' ? { valueAsNumber: true } : {})}
      />
      {err && <p className="err">{err}</p>}
    </div>
  )
}
