import { useReducer } from 'react';
import { calculatorReducer, initialState } from '../domain/calculator';
import { he } from '../strings/he';
import { Display } from './Display';
import { Keypad } from './Keypad';
import { completedText, mainText } from './presentation';
import { useKeyboard } from './useKeyboard';

export function App() {
  const [state, dispatch] = useReducer(calculatorReducer, initialState);
  useKeyboard(dispatch);

  return (
    <main className="calculator">
      <h1>{he.title}</h1>
      <Display completed={completedText(state)} main={mainText(state)} isError={state.error !== null} />
      <Keypad onPress={dispatch} />
    </main>
  );
}
