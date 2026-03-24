import React, { useState } from 'react';

const bannedPhrases = [
  /earn \$[\d,]+ /i,
  /guaranteed (job|employment|salary)/i,
  /before.*after/i,
  /\bbest (school|college|program)\b/i,
  /#1 (school|college|program)/i,
];

export function checkCompliance(variant) {
  const issues = [];

  if (variant.headline && variant.headline.length > 40) {
    issues.push('Headline exceeds 40 characters');
  }

  if (variant.description && variant.description.length > 30) {
    issues.push('Description exceeds 30 characters');
  }

  const fullText = `${variant.headline || ''} ${variant.primaryText || ''} ${variant.description || ''}`;
  bannedPhrases.forEach(pattern => {
    if (pattern.test(fullText)) {
      const match = fullText.match(pattern);
      issues.push(`Potential policy issue: "${match[0]}"`);
    }
  });

  return { compliant: issues.length === 0, issues };
}

export default function MetaComplianceChecker({ variant }) {
  const [expanded, setExpanded] = useState(false);
  const { compliant, issues } = checkCompliance(variant);

  if (compliant) {
    return (
      <div className="flex items-center gap-2 text-xs text-success">
        <span>&#10003;</span> Compliant
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-xs text-warning hover:text-text-primary transition-colors"
      >
        <span>&#9888;</span> Review Required ({issues.length})
        <span className="text-text-muted">{expanded ? '[-]' : '[+]'}</span>
      </button>
      {expanded && (
        <ul className="mt-2 space-y-1 text-xs text-warning/80">
          {issues.map((issue, i) => (
            <li key={i} className="pl-4">- {issue}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
