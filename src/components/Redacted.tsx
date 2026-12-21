/** Renders [[…]] passages as blacked-out bars; screen readers hear "redacted". */
export function Redacted({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[\[.*?\]\])/g).map((part, i) =>
        part.startsWith("[[") ? (
          <span key={i} className="mx-0.5 inline-block bg-current align-middle" aria-label="redacted" role="img">
            <span className="invisible">{part.slice(2, -2)}</span>
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}
