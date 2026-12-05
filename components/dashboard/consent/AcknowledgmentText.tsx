"use client";

const EMPHASIS = "explicitly consented";

/**
 * Renders an acknowledgment text exactly as the backend records it. The phrase
 * "explicitly consented" keeps the bold emphasis the consent dialogs always had.
 */
export function AcknowledgmentText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const index = text.indexOf(EMPHASIS);
  if (index === -1) return <p className={className}>{text}</p>;
  return (
    <p className={className}>
      {text.slice(0, index)}
      <strong>{EMPHASIS}</strong>
      {text.slice(index + EMPHASIS.length)}
    </p>
  );
}
