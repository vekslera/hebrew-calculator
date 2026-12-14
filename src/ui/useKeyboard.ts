import { useEffect } from 'react';
import type { CalculatorAction } from '../domain/calculator';
import { actionForKey } from './keyboardMap';

/** Sends the calculator the keys typed anywhere on the page. */
export function useKeyboard(dispatch: (action: CalculatorAction) => void): void {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      // Enter on a key reached with Tab presses that key.
      if (event.key === 'Enter' && event.target instanceof HTMLButtonElement) return;

      const action = actionForKey(event.key);
      if (!action) return;
      event.preventDefault();
      dispatch(action);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dispatch]);
}
