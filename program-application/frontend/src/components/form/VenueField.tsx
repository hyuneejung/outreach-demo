import { useFormContext } from 'react-hook-form'
import type { ApplicationForm } from '../../schemas/application'
import type { Venue } from '../../types'

const OPTIONS: { value: Venue; label: string }[] = [
  { value: 'HALL', label: '강당' },
  { value: 'CLASSROOM', label: '교실' },
  { value: 'GYM', label: '체육관' },
  { value: 'OTHER', label: '기타' },
]

// 행사 장소 (radio, OTHER 선택 시 직접 입력)
export default function VenueField() {
  const { register, watch, formState } = useFormContext<ApplicationForm>()
  const venue = watch('venue')

  return (
    <div className="field">
      <label>행사 장소 *</label>
      <div className="row">
        {OPTIONS.map((o) => (
          <label key={o.value} className="chk">
            <input type="radio" value={o.value} {...register('venue')} /> {o.label}
          </label>
        ))}
      </div>
      {venue === 'OTHER' && (
        <input
          className="input"
          placeholder="장소 직접 입력"
          {...register('venueOther')}
        />
      )}
      {formState.errors.venue && <p className="err">{formState.errors.venue.message}</p>}
      {formState.errors.venueOther && (
        <p className="err">{formState.errors.venueOther.message}</p>
      )}
    </div>
  )
}
