const BLOCKED_TERMS = ["scam", "hate", "kill", "idiot", "stupid"];

export function validateCaption(caption: string) {
  const normalized = caption.trim().toLowerCase();

  if (normalized.length < 4) {
    return "Add a slightly fuller caption for this act of kindness.";
  }

  if (normalized.length > 500) {
    return "Captions must be 500 characters or fewer.";
  }

  if (/(.)\1{12,}/.test(normalized)) {
    return "Please avoid spammy repeated characters.";
  }

  if (BLOCKED_TERMS.some((term) => normalized.includes(term))) {
    return "This caption needs a kinder tone before posting.";
  }

  return null;
}
