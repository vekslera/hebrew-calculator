import type { CalculatorState } from '../domain/calculator';
import { formatNumber } from '../domain/formatNumber';
import type { Token } from '../domain/tokens';
import { he } from '../strings/he';
import { operatorSymbols } from './operatorSymbols';

/** The main line: an error, the expression being typed, or the result. */
export function mainText({ tokens, error }: CalculatorState): string {
  if (error) return he.errors[error];
  return tokens.length > 0 ? expressionText(tokens) : '0';
}

/** The small line above it: the expression that was calculated. */
export function completedText({ completed }: CalculatorState): string {
  return completed ? `${expressionText(completed)} =` : '';
}

function expressionText(tokens: readonly Token[]): string {
  return tokens.map((token, index) => tokenText(token, tokens[index - 1])).join('');
}

function tokenText(token: Token, previous: Token | undefined): string {
  switch (token.type) {
    case 'number':
      return token.text;
    case 'result':
      return formatNumber(token.value).replace('-', operatorSymbols.subtract);
    case 'open':
      return '(';
    case 'close':
      return ')';
    case 'operator': {
      const symbol = operatorSymbols[token.operator];
      const isSign = !previous || previous.type === 'open';
      return isSign ? symbol : ` ${symbol} `;
    }
  }
}
