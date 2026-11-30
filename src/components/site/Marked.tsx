const FIGURE = /((?<![A-Za-z\d.])(?:from )?(?:sub-|under )?(?<![A-Za-z])\d[\d.,]*(?:[KM]?\+|[KM]\b|%|ms)?(?: to \d[\d.]*%?)?(?=[\s.,)]|$))/;
/** Version-like and regulatory numbers are not results. */
const PLAIN = /SR 11-7/;

/** Highlights measured results in a line of evidence. */
export function Marked({ text }: { text: string }) {
  if (PLAIN.test(text)) return <>{text}</>;
  return <>{text.split(FIGURE).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))}</>;
}
