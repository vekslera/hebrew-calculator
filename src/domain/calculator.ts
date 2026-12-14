import type { CalculationError } from './arithmetic';
import { closeParentheses, editExpression, isComplete, type ExpressionEdit } from './editExpression';
import { evaluate } from './evaluate';
import type { Token } from './tokens';

export interface CalculatorState {
  /** The expression being typed; after `=`, the result alone; after an error, empty. */
  readonly tokens: readonly Token[];
  /** The expression that `=` calculated, until the next key. */
  readonly completed: readonly Token[] | null;
  readonly error: CalculationError | null;
}

export type CalculatorAction = ExpressionEdit | { readonly type: 'equals' } | { readonly type: 'clear' };

export const initialState: CalculatorState = { tokens: [], completed: null, error: null };

/** The state after a key. A key that does nothing returns the same state. */
export function calculatorReducer(state: CalculatorState, action: CalculatorAction): CalculatorState {
  switch (action.type) {
    case 'clear':
      return initialState;
    case 'equals':
      return calculateExpression(state);
    case 'backspace':
      return state.error ? initialState : edit(state, action);
    default:
      return edit(state, action);
  }
}

function edit(state: CalculatorState, action: ExpressionEdit): CalculatorState {
  const tokens = editExpression(state.tokens, action);
  return tokens === state.tokens ? state : { tokens, completed: null, error: null };
}

function calculateExpression(state: CalculatorState): CalculatorState {
  const isResult = state.tokens.length === 1 && state.tokens[0]?.type === 'result';
  if (isResult || !isComplete(state.tokens)) return state;

  const completed = closeParentheses(state.tokens);
  const result = evaluate(completed);
  return result.ok
    ? { tokens: [{ type: 'result', value: result.value }], completed, error: null }
    : { tokens: [], completed, error: result.error };
}
