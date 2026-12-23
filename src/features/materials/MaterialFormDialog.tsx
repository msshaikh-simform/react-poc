import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { ApiError } from '../../shared/api/errors'
import { Field } from '../../shared/ui/Field'
import { Modal } from '../../shared/ui/Modal'
import { useToast } from '../../shared/ui/Toast'
import { useSaveMaterial } from './queries'
import { categories, materialSchema, units, type Material, type MaterialInput } from './types'

export function MaterialFormDialog({ material, onClose }: { material?: Material; onClose: () => void }) {
  const save = useSaveMaterial(material)
  const toast = useToast()

  // #region rhf-form
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<MaterialInput>({
    resolver: zodResolver(materialSchema), // client validation
    defaultValues: material ?? { code: '', name: '', category: 'Plate', unit: 'lb' },
  })
  // #endregion rhf-form

  // #region server-errors
  const onSubmit = handleSubmit(async (values) => {
    try {
      await save.mutateAsync(values)
      toast(material ? 'Material updated' : 'Material added')
      onClose()
    } catch (error) {
      if (!(error instanceof ApiError)) throw error
      // Map the server's ProblemDetails back onto the matching fields (400, 409)
      const fields = Object.entries(error.fieldErrors)
      fields.forEach(([field, [message]]) => setError(field as keyof MaterialInput, { message }))
      if (fields.length === 0) setError('root', { message: error.message })
    }
  })
  // #endregion server-errors

  return (
    <Modal title={material ? `Edit ${material.code}` : 'Add material'} onClose={onClose}>
      <form onSubmit={onSubmit} noValidate>
        <Field label="Code (try PL-001 to see a 409)" error={errors.code?.message}>
          {(a) => <input {...a} {...register('code')} placeholder="PL-010" />}
        </Field>
        <Field label="Name" error={errors.name?.message}>
          {(a) => <input {...a} {...register('name')} />}
        </Field>
        <div className="row">
          <Field label="Category">
            {(a) => <select {...a} {...register('category')}>{categories.map((c) => <option key={c}>{c}</option>)}</select>}
          </Field>
          <Field label="Unit">
            {(a) => <select {...a} {...register('unit')}>{units.map((u) => <option key={u}>{u}</option>)}</select>}
          </Field>
        </div>
        <div className="row">
          <Field label="Price (USD)" error={errors.price?.message}>
            {(a) => <input {...a} type="number" step="0.01" {...register('price', { valueAsNumber: true })} />}
          </Field>
          <Field label="Stock" error={errors.stock?.message}>
            {(a) => <input {...a} type="number" {...register('stock', { valueAsNumber: true })} />}
          </Field>
        </div>
        {errors.root && <p className="field-error" role="alert">{errors.root.message}</p>}
        <div className="row end">
          <button type="button" onClick={onClose}>Cancel</button>
          <button className="primary" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  )
}
