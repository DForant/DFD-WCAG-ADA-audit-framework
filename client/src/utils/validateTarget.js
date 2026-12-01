export function validateTarget(input, existingTargets = []) {
  if (!input || typeof input !== 'string') {
    return { valid: false, error: 'Target input cannot be empty.' };
  }

  const trimmed = input.trim();
  if (!trimmed) {
    return { valid: false, error: 'Target input cannot be empty.' };
  }

  let normalized = trimmed;

  const isHttp = /^https?:\/\//i.test(normalized);
  const isFile = /^file:\/\//i.test(normalized);

  if (!isHttp && !isFile) {
    if (normalized.includes('.') && !normalized.includes(' ')) {
      normalized = `https://${normalized}`;
    }
  }

  let isValid = false;
  if (/^https?:\/\//i.test(normalized)) {
    try {
      const parsed = new URL(normalized);
      isValid = Boolean(parsed.hostname);
    } catch (e) {
      isValid = false;
    }
  } else if (/^file:\/\//i.test(normalized)) {
    isValid = true;
  } else {
    isValid = normalized.length > 0 && !normalized.includes(' ');
  }

  if (!isValid) {
    return { valid: false, error: 'Please enter a valid URL or local file path.' };
  }

  if (existingTargets.includes(normalized) || existingTargets.includes(trimmed)) {
    return { valid: false, error: 'This target has already been added.' };
  }

  return { valid: true, normalized };
}
