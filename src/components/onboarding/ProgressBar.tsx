"use client";

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
}

export function ProgressBar({ currentStep, totalSteps }: ProgressBarProps) {
  const percentage = (currentStep / totalSteps) * 100;

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-muted-foreground">
          Etape {currentStep} de {totalSteps}
        </span>
        <span className="text-sm font-medium text-primary">
          {percentage.toFixed(0)}%
        </span>
      </div>
      <div className="relative h-2 bg-muted rounded-full overflow-hidden">
        <div
          className="absolute left-0 top-0 h-full bg-primary rounded-full transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
        {/* Step indicators */}
        <div className="absolute inset-0 flex items-center justify-between px-0">
          {Array.from({ length: totalSteps }, (_, i) => i + 1).map((step) => (
            <div
              key={step}
              className={`w-3 h-3 rounded-full border-2 transition-all ${
                step <= currentStep
                  ? "bg-primary border-primary"
                  : "bg-white border-muted-foreground/30"
              }`}
              style={{
                marginLeft: step === 1 ? 0 : undefined,
                marginRight: step === totalSteps ? 0 : undefined,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
