// Keep copy-edit IDs in the source; only the review routes show them.
const notePattern = /\s*\(수정필요 \d+\)/g;

export function clean(text: string) {
  return text.replace(notePattern, "").trim();
}

// A Korean interpunct should end the previous line, not start the next one.
export function titleParts(text: string, review: boolean) {
  const label = clean(text);
  if (!label.includes("·")) return copyFor(review)(text);
  return (
    <>
      {label.split(/(?<=·)/).map((part, index) => (
        <span key={index} className="title-part">{part}</span>
      ))}
      {review && copyFor(true)(text.slice(label.length))}
    </>
  );
}

export function copyFor(review: boolean) {
  return function formatCopy(text = "") {
    const label = clean(text);
    const notes = review && text.match(notePattern);
    if (!notes) return label;
    return (
      <>
        {label}
        {notes.map((note) => <i className="copy-note" key={note}>{note.trim()}</i>)}
      </>
    );
  };
}
