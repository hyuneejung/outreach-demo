import { useFieldArray, useFormContext } from 'react-hook-form'
import type { ApplicationForm } from '../../schemas/application'
import type { Department } from '../../types'

// 희망 학과 우선순위 슬롯 (1순위 필수, 최대 9). 슬롯 순서 = preferenceOrder
export default function DesiredMajorList({ departments }: { departments: Department[] }) {
  const { control, register, watch, setValue, formState } = useFormContext<ApplicationForm>()
  const { fields, append, remove } = useFieldArray({ control, name: 'desiredDepartments' })
  const items = watch('desiredDepartments')

  const arrErr = formState.errors.desiredDepartments

  return (
    <div className="field">
      <label>희망 학과 (우선순위) *</label>

      {fields.map((f, i) => {
        const mode = items?.[i]?.majorMode
        return (
          <div key={f.id} className="row major-row">
            <span className="rank">{i + 1}순위</span>

            <select
              className="input"
              value={mode === 'CUSTOM' ? '__custom__' : String(items?.[i]?.departmentId ?? '')}
              onChange={(e) => {
                // preferenceOrder는 슬롯 위치로 고정 → 우선순위 중복 불가
                setValue(`desiredDepartments.${i}.preferenceOrder`, i + 1)
                if (e.target.value === '__custom__') {
                  setValue(`desiredDepartments.${i}.majorMode`, 'CUSTOM')
                  setValue(`desiredDepartments.${i}.departmentId`, undefined)
                  setValue(`desiredDepartments.${i}.customName`, '')
                } else if (e.target.value === '') {
                  setValue(`desiredDepartments.${i}.majorMode`, 'SELECT')
                  setValue(`desiredDepartments.${i}.departmentId`, undefined as never)
                } else {
                  setValue(`desiredDepartments.${i}.majorMode`, 'SELECT')
                  setValue(`desiredDepartments.${i}.customName`, undefined)
                  setValue(`desiredDepartments.${i}.departmentId`, Number(e.target.value), {
                    shouldValidate: true,
                  })
                }
              }}
            >
              <option value="">학과 선택</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
              <option value="__custom__">기타(직접입력)</option>
            </select>

            {mode === 'CUSTOM' && (
              <input
                className="input"
                placeholder="학과명 직접 입력"
                {...register(`desiredDepartments.${i}.customName`)}
              />
            )}

            {fields.length > 1 && (
              <button type="button" onClick={() => remove(i)}>
                -
              </button>
            )}
          </div>
        )
      })}

      {fields.length < 9 && (
        <button
          type="button"
          onClick={() =>
            append({
              majorMode: 'SELECT',
              departmentId: undefined as never,
              preferenceOrder: fields.length + 1,
            })
          }
        >
          + 학과 추가
        </button>
      )}

      {/* 배열 전체 / 각 항목 에러 */}
      {arrErr && 'message' in arrErr && <p className="err">{arrErr.message as string}</p>}
      {Array.isArray(arrErr) &&
        arrErr.map((e, i) =>
          e ? (
            <p className="err" key={i}>
              {i + 1}순위: {e.departmentId?.message || e.customName?.message || '입력을 확인하세요'}
            </p>
          ) : null,
        )}
    </div>
  )
}
