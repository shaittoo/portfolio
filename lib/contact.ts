// Shared by the contact form and its API route, so both check the same things.
export const CONTACT_TOPICS = ["Full time role", "Freelance project", "Just saying hi", "Other"] as const;
export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export const MESSAGE_MAX = 1000;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type ContactErrors = Partial<Record<"name" | "email" | "message", string>>;

export function checkContact(v: { name: string; email: string; message: string }): ContactErrors {
  const errors: ContactErrors = {};
  if (!v.name.trim()) errors.name = "Add your name so I know who to reply to.";
  if (!EMAIL_RE.test(v.email.trim())) errors.email = "That email doesn't look right.";
  if (v.message.trim().length < 10) errors.message = "Write a little more, at least a sentence.";
  else if (v.message.length > MESSAGE_MAX) errors.message = `Keep it under ${MESSAGE_MAX} characters.`;
  return errors;
}
