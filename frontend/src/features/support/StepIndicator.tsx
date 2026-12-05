interface StepIndicatorProps {
  steps: string[];
  currentStep: number;
}

export function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  return (
    <ol className="grid gap-2 sm:grid-cols-3">
      {steps.map((label, idx) => {
        const stepNumber = idx + 1;
        const isCurrent = stepNumber === currentStep;
        const isDone = stepNumber < currentStep;

        return (
          <li
            key={label}
            className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
              isCurrent
                ? 'border-primary bg-primary text-on-primary'
                : isDone
                  ? 'border-secondary bg-surface text-fg'
                  : 'border-border bg-card text-fg-secondary'
            }`}
          >
            {label}
          </li>
        );
      })}
    </ol>
  );
}
