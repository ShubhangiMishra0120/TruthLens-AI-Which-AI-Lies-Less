export default function EvalCard({ response, isBest }) {
  const { type, model, response: text } = response;

  return (
    <div className={`results-response-card ${isBest ? "best" : ""}`}>
      <div className="response-card-header">
        <span className="response-tag">{type}</span>
        {isBest && <span className="best-tag">★ Best</span>}
      </div>
      <p className="response-text">{text}</p>
      <p className="response-model">Model: {model}</p>
    </div>
  );
}