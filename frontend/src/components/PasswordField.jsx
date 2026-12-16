import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/**
 * Reusable password input with an accessible 44x44px Apple HIG visibility toggle.
 */
export default function PasswordField({
  id,
  name,
  value,
  onChange,
  placeholder = 'Enter password',
  autoComplete = 'current-password',
  minLength,
  required = true,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      <input
        id={id}
        name={name}
        type={visible ? 'text' : 'password'}
        required={required}
        minLength={minLength}
        autoComplete={autoComplete}
        className="field"
        style={{ paddingRight: '48px' }}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
      />
      <button
        type="button"
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        onClick={() => setVisible((v) => !v)}
        style={{
          position: 'absolute',
          right: '2px',
          minWidth: '44px',
          minHeight: '44px',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'none',
          border: 0,
          borderRadius: '10px',
          color: 'var(--label-2)',
          cursor: 'pointer',
        }}
      >
        {visible ? (
          <EyeOff size={18} strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <Eye size={18} strokeWidth={1.75} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
