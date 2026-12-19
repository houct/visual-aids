import { useId, type ReactNode } from 'react';

// Keep the prompt and its answer in the same block in either reading order.
// Changing the feedback never replaces the question, focus or input controls.
export function ReadingQuestion({prompt,children,feedback,result}:{
  prompt:ReactNode;children:ReactNode;feedback:ReactNode;result:'open'|'right'|'wrong';
}){
  const label=useId();
  return <div className="rg-question" role="group" aria-labelledby={label}>
    <p className="rg-prompt" id={label}>{prompt}</p>
    {children}
    <div className="vo-eval" role="status" aria-atomic="true" data-result={result}>{feedback}</div>
  </div>;
}
