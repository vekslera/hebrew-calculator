import type { Operator } from './arithmetic';

/** One part of an expression. A `result` is a number that was calculated, not typed. */
export type Token =
  | { readonly type: 'number'; readonly text: string }
  | { readonly type: 'result'; readonly value: string }
  | { readonly type: 'operator'; readonly operator: Operator }
  | { readonly type: 'open' }
  | { readonly type: 'close' };
