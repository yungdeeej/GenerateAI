import React from 'react';

const STEP_LABELS = {
  1: 'Load brand profile',
  2: 'Research market trends',
  3: 'Generate ad copy',
  4: 'Generate images',
  5: 'Save package',
};

export default function ProgressSteps({ steps }) {
  const stepMap = {};
  for (const s of steps) {
    stepMap[s.step] = s;
  }

  return (
    <div className="card p-6 space-y-3">
      <h3 className="label">Generation Progress</h3>
      {[1, 2, 3, 4, 5].map(num => {
        const step = stepMap[num];
        let icon, textClass;

        if (step?.status === 'complete') {
          icon = <span className="text-success">&#10003;</span>;
          textClass = 'text-text-primary';
        } else if (step?.status === 'in_progress' || step?.status === 'progress') {
          icon = <span className="animate-spin inline-block w-4 h-4 border-2 border-accent border-t-transparent rounded-full" />;
          textClass = 'text-accent';
        } else if (step?.status === 'error') {
          icon = <span className="text-error">&#10007;</span>;
          textClass = 'text-error';
        } else {
          icon = <span className="text-text-muted">&#8226;</span>;
          textClass = 'text-text-muted';
        }

        return (
          <div key={num} className={`flex items-center gap-3 text-sm ${textClass}`}>
            <span className="w-5 text-center">{icon}</span>
            <span>Step {num}: {step?.message || STEP_LABELS[num]}</span>
          </div>
        );
      })}
    </div>
  );
}
