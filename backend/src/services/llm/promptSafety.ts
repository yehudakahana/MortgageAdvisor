// Prompt-injection hardening for the delimiter scheme in prompts.ts.
//
// Uploaded documents are wrapped in <untrusted-data>...</untrusted-data> and the
// advisor's rules in <advisor-rules>...</advisor-rules>. If a document (or a
// rule, or a client's notes) contains one of those tags literally, it can
// "close" its own block early and make the text after it look like trusted
// instructions. Every user-controlled string is therefore passed through
// neutralizeDelimiters before it is placed inside a delimited block: any
// opening/closing form of our tags - any case, any inner whitespace - has its
// angle brackets swapped for look-alike guillemets, so the text stays
// readable for the model but can no longer match the real delimiters.

const DELIMITER_TAG = /<\s*(\/?)\s*(untrusted-data|advisor-rules)\s*>/gi;

export function neutralizeDelimiters(text: string): string {
  return text.replace(DELIMITER_TAG, (_match, slash: string, name: string) => `‹${slash}${name}›`);
}
