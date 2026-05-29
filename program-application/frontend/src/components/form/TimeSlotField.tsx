import { useState } from 'react'
import { useFormContext } from 'react-hook-form'
import type { ApplicationForm } from '../../schemas/application'

const PRESETS = ['1-2교시', '3-4교시', '5-6교시', '오전', '오후']

// 희망 시간대/교시 (프리셋 select + 기타 직접 입력)
export default function TimeSlotField() {
  const { register, setValue, formState } = useFormContext<ApplicationForm>()
  const [custom, setCustom] = useState(false)

  return (
    <div className="field">
      <label>희망 시간대 / 교시 *</label>
      {!custom ? (
        <select
          className="input"
          defaultValue=""
          onChange={(e) => {
            if (e.target.value === '__custom__') {
              setCustom(true)
              setValue('preferredTimeSlot', '')
            } else {
              setValue('preferredTimeSlot', e.target.value, { shouldValidate: true })
            }
          }}
        >
          <option value="" disabled>선택</option>
          {PRESETS.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
          <option value="__custom__">기타(직접입력)</option>
        </select>
      ) : (
        <div className="row">
          <input className="input" placeholder="예: 4교시 이후" {...register('preferredTimeSlot')} />
          <button type="button" onClick={() => { setCustom(false); setValue('preferredTimeSlot', '') }}>
            목록선택
          </button>
        </div>
      )}
      {formState.errors.preferredTimeSlot && (
        <p className="err">{formState.errors.preferredTimeSlot.message}</p>
      )}
    </div>
  )
}
