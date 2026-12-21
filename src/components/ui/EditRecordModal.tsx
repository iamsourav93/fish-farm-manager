import { useEffect, useState } from 'react';
import { Modal } from './Modal';
import { fieldInputClass, fieldLabelClass } from './FormPrimitives';
import { useLanguage } from '../../i18n/LanguageContext';

export interface EditFieldOption {
  value: string;
  label: string;
}

export interface EditFieldConfig {
  label: string;
  name: string;
  type: 'text' | 'number' | 'date' | 'select' | 'textarea' | 'time';
  value: string | number;
  options?: Array<string | EditFieldOption>;
  step?: string;
  placeholder?: string;
}

interface EditRecordModalProps {
  open: boolean;
  title: string;
  fields: EditFieldConfig[];
  onSave: (values: Record<string, string>) => void;
  onClose: () => void;
}

export function EditRecordModal({
  open,
  title,
  fields,
  onSave,
  onClose,
}: EditRecordModalProps) {
  const { t, tStatus } = useLanguage();
  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    const initial: Record<string, string> = {};
    fields.forEach((f) => {
      initial[f.name] = String(f.value ?? '');
    });
    setValues(initial);
  }, [open, fields]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(values);
  };

  return (
    <Modal
      open={open}
      title={title}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#cbd6d1] bg-white px-4 py-2 text-sm font-medium text-[#223632] transition-colors hover:bg-[#eff3f1]"
          >
            {t.common.cancel}
          </button>
          <button
            type="submit"
            form="edit-record-form"
            className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
          >
            {t.common.saveChanges}
          </button>
        </>
      }
    >
      <form id="edit-record-form" onSubmit={handleSubmit} className="space-y-4">
        {fields.map((field) => (
          <div key={field.name} className="flex flex-col">
            <label htmlFor={`edit-${field.name}`} className={fieldLabelClass}>
              {field.label}
            </label>
            {field.type === 'textarea' ? (
              <textarea
                id={`edit-${field.name}`}
                rows={3}
                className={fieldInputClass}
                value={values[field.name] ?? ''}
                placeholder={field.placeholder}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                }
              />
            ) : field.type === 'select' ? (
              <select
                id={`edit-${field.name}`}
                className={fieldInputClass}
                value={values[field.name] ?? ''}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                }
              >
                {(field.options ?? []).map((opt) => {
                  const optVal = typeof opt === 'string' ? opt : opt.value;
                  const optLabel = typeof opt === 'string' ? tStatus(opt) : opt.label;
                  return (
                    <option key={optVal} value={optVal}>
                      {optLabel}
                    </option>
                  );
                })}
              </select>
            ) : (
              <input
                id={`edit-${field.name}`}
                type={field.type}
                step={field.type === 'number' ? (field.step ?? '0.01') : undefined}
                className={fieldInputClass}
                value={values[field.name] ?? ''}
                placeholder={field.placeholder}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                }
              />
            )}
          </div>
        ))}
      </form>
    </Modal>
  );
}
