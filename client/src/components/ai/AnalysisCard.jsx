// The assistant's review of the current website, shown before its redesigns.
import { ThumbsUp, Wrench } from 'lucide-react';

export default function AnalysisCard({ analysis }) {
  if (!analysis || (!analysis.weaknesses?.length && !analysis.strengths?.length)) return null;
  return (
    <div className="analysis">
      {analysis.summary && <p className="analysis__summary">{analysis.summary}</p>}
      <div className="analysis__cols">
        {analysis.weaknesses?.length > 0 && (
          <div>
            <h4>
              <Wrench size={14} /> What I’d improve
            </h4>
            <ul>
              {analysis.weaknesses.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        )}
        {analysis.strengths?.length > 0 && (
          <div>
            <h4>
              <ThumbsUp size={14} /> What already works
            </h4>
            <ul>
              {analysis.strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <p className="analysis__by">{analysis.by === 'ai' ? 'Review by Google Gemini' : 'Automatic review by Moldify'}</p>
    </div>
  );
}
