import { useFormContext } from 'react-hook-form'
import type { ApplicationForm } from '../../schemas/application'

// 대상 학년 (고1/고2/고3, 최소 1개)
export default function TargetGradesField() {
  const { register, formState } = useFormContext<ApplicationForm>()
  const err = formState.errors.targetGrade1?.message

  return (
    <div className="field">
      <label>대상 학년 *</label>
      <div className="row">
        <label className="chk"><input type="checkbox" {...register('targetGrade1')} /> 고1</label>
        <label className="chk"><input type="checkbox" {...register('targetGrade2')} /> 고2</label>
        <label className="chk"><input type="checkbox" {...register('targetGrade3')} /> 고3</label>
      </div>
      {err && <p className="err">{err}</p>}
    </div>
  )
}
