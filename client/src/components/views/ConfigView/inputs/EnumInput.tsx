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
      className="dashboard-button"
      type="button"
      onClick={onSave}
    >
      Save
    </button>
  </span>
);

export default EnumInput;
