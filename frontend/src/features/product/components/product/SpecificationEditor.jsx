import { Button, Field, IconButton } from '../shared/AdminUI.jsx';

export function SpecificationEditor({ rows, onChange, errors = {} }) {
  const update = (index, field, value) => onChange(rows.map((row, i) => i === index ? { ...row, [field]: value } : row));
  return <div><div className="pm-spec-list">{rows.map((row, index) => <div className="pm-spec-row" key={row.key}>
    <Field label={`Tên thông số ${index + 1}`} aria-label={`Tên thông số ${index + 1}`} value={row.name} onChange={(e) => update(index, 'name', e.target.value)} error={errors[`spec_name_${index}`]} />
    <Field label={`Giá trị ${index + 1}`} aria-label={`Giá trị thông số ${index + 1}`} value={row.value} onChange={(e) => update(index, 'value', e.target.value)} error={errors[`spec_value_${index}`]} />
    <IconButton icon="trash-can" label={`Xóa thông số ${index + 1}`} onClick={() => onChange(rows.filter((_, i) => i !== index))} />
  </div>)}</div><Button variant="secondary" icon="plus" onClick={() => onChange([...rows, { key: crypto.randomUUID(), name: '', value: '' }])}>Thêm thông số</Button>
    {errors.specifications && <p className="cat-field-error" role="alert">{errors.specifications[0]}</p>}
  </div>;
}
