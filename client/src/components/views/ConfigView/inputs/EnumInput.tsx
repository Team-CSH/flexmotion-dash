import React from 'react';

interface Props {
  id: string;
  value: string;
  enumValues: string[];
  onChange: (arg: { value: string; valid: boolean }) => void;
  onSave: () => void;
}

const EnumInput: React.FC<Props> = ({
  id,
  value,
  enumValues,
  onChange,
  onSave,
}) => (
  <span>
    <select
      id={id}
      className={`
        dashboard-select mr-4 h-8 px-2 py-0 text-sm
      `}
      value={value}
      onChange={(evt) =>
        onChange({
          value: evt.target.value,
          valid: true,
        })
      }
    >
      {enumValues.map((enumValue) => (
        <option key={enumValue} value={enumValue}>
          {enumValue}
        </option>
      ))}
    </select>
    <button
      className={`
      dark:text-primary-50 rounded border border-gray-200 bg-gray-100 px-2
      transition hover:border-gray-400 hover:shadow focus:border-gray-500
      focus:bg-gray-300 dark:border-transparent dark:bg-primary-600 dark:highlight-primary-100/30 dark:hover:border-primary-400/80 dark:hover:shadow-md dark:hover:shadow-blue-200/20 dark:focus:bg-primary-700
    `}
      onClick={onSave}
    >
      Save
    </button>
  </span>
);

export default EnumInput;
