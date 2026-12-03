import React from 'react';

interface Props {
  id: string;
  value: boolean;
  onChange: (arg: { value: boolean; valid: boolean }) => void;
  onSave: () => void;
}

const BooleanInput: React.FC<Props> = ({ id, value, onChange, onSave }) => (
  <span className="flex items-center gap-3">
    <input
      id={id}
      className="dashboard-checkbox"
      type="checkbox"
      checked={value}
      onChange={(evt) =>
        onChange({
          value: evt.target.checked,
          valid: true,
        })
      }
    />
    <button
      className="dashboard-button"
      type="button"
      onClick={onSave}
    >
      Save
    </button>
  </span>
);

export default BooleanInput;
