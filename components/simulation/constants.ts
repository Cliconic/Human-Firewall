/** Confidence options. Values are on the shared 0–1 scale; labels are plain language. */
export const CONFIDENCE_OPTIONS = [
  { value: 0.5, label: "Just guessing" },
  { value: 0.65, label: "Somewhat sure" },
  { value: 0.8, label: "Fairly sure" },
  { value: 0.95, label: "Very sure" },
] as const;

/** Optional self-reported evidence cues (generic, so they never hint at the answer). */
export const REASON_TAGS = [
  { id: "sender", label: "Sender address" },
  { id: "link", label: "Link destination" },
  { id: "attachment", label: "Attachment" },
  { id: "urgency", label: "Urgency or pressure" },
  { id: "authority", label: "Authority" },
  { id: "sensitive", label: "Asks for sensitive info" },
  { id: "fits", label: "Fits what I know" },
  { id: "doesnt-fit", label: "Doesn't fit what I know" },
] as const;

export const PERSONA = {
  name: "Alex Morgan",
  role: "Designer at Brightline Studio",
  address: "alex.morgan@brightline.example",
};
