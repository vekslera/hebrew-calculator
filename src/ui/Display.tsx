import { he } from '../strings/he';

interface DisplayProps {
  readonly completed: string;
  readonly main: string;
  readonly isError: boolean;
}

export function Display({ completed, main, isError }: DisplayProps) {
  return (
    <div className="display">
      <div className="display-expression" data-testid="expression" dir="ltr">
        {completed}
      </div>
      <div className="display-scroll">
        <output
          className={isError ? 'display-main display-error' : 'display-main'}
          aria-label={he.display}
          dir={isError ? 'rtl' : 'ltr'}
        >
          {main}
        </output>
      </div>
    </div>
  );
}
