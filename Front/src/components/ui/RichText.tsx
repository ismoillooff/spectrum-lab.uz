import { Fragment, memo } from 'react';

/** Renders `*word*` segments with the yellow highlight. */
export const RichText = memo(function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('*') && part.endsWith('*') ? (
          <span key={i} className="hl">
            {part.slice(1, -1)}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
});

export const stripMarks = (text: string) => text.replace(/\*/g, '');
