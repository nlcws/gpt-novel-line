export type OperatorNote = {
  date: string;
  label: string;
  title: string;
  body: string;
  boundary: string;
};

export const operatorNotes: OperatorNote[] = [];

export function notesText() {
  const lines = [
    "# GPT Novel Line Operator Notes",
    "",
    "ROLE: OPERATOR_NOTES",
    "CANON_STATUS: notes only; not runtime canon, public policy text, READ_ORDER, manifest, or work condition source.",
    "SCOPE: operator memos, grumbles, background reasoning, and non-binding commentary.",
    "STATUS: empty; items will be added only after operator-provided content is supplied.",
    "",
  ];

  if (operatorNotes.length === 0) {
    lines.push("NO_ITEMS_YET: true");
    lines.push("");
  }

  for (const note of operatorNotes) {
    lines.push(`## ${note.date} / ${note.label}`);
    lines.push(`TITLE: ${note.title}`);
    lines.push(`BODY: ${note.body}`);
    lines.push(`BOUNDARY: ${note.boundary}`);
    lines.push("");
  }

  return lines.join("\n");
}
