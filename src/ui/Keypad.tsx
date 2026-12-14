import type { CalculatorAction } from '../domain/calculator';
import { he } from '../strings/he';
import { keypadLayout } from './keypadLayout';

interface KeypadProps {
  readonly onPress: (action: CalculatorAction) => void;
}

export function Keypad({ onPress }: KeypadProps) {
  return (
    <div className="keypad" role="group" aria-label={he.keypad} dir="ltr">
      {keypadLayout.map(({ label, name, kind, action }) => (
        <button
          key={label}
          type="button"
          className={`key key-${kind}`}
          aria-label={name}
          // A click leaves the focus where it was, so that Enter then calculates instead of pressing this key again.
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onPress(action)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
