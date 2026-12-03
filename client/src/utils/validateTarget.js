export function validateTarget(input, existingTargets = []) {
  if (!input || typeof input !== 'string') {
    return { valid: false, error: 'Target input cannot be empty.' };
  }

  const trimmed = input.trim();
  if (!trimmed) {
    return { valid: false, error: 'Target input cannot be empty.' };
  }

  if (/\s/.test(trimmed)) {
    return { valid: false, error: 'Please enter a valid URL or local file path.' };
  }

  let normalized = trimmed;

  const isHttp = /^https?:\/\//i.test(normalized);
  const isFileUri = /^file:\/\//i.test(normalized);
  const hasOtherProtocol = /^[a-z][a-z0-9+.-]*:\/\//i.test(normalized) && !isHttp && !isFileUri;

  if (hasOtherProtocol) {
    return { valid: false, error: 'Please enter a valid URL or local file path.' };
  }

  // Local file path: Windows drive path, relative/absolute path, or .html/.htm file
  const isLocalPath =
    !isHttp &&
    !isFileUri &&
    (/^[a-zA-Z]:[\\/]/.test(normalized) ||
      /^\.{1,2}[\\/]/.test(normalized) ||
      normalized.startsWith('/') ||
      ((normalized.includes('/') || normalized.includes('\\')) && /\.html?$/i.test(normalized)));

  let isValid = false;

  if (isFileUri || isLocalPath) {
    isValid = true;
  } else {
    if (!isHttp) {
      normalized = `https://${normalized}`;
    }

    try {
      const parsed = new URL(normalized);
      const host = parsed.hostname;
      const isLocalhost = host === 'localhost';
      const isIpv4 = /^(\d{1,3}\.){3}\d{1,3}$/.test(host);
      const hasValidTld = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(host);

      isValid = isLocalhost || isIpv4 || hasValidTld;
    } catch {
      isValid = false;
    }
  }

  if (!isValid) {
    return { valid: false, error: 'Please enter a valid URL or local file path.' };
  }

  if (existingTargets.includes(normalized) || existingTargets.includes(trimmed)) {
    return { valid: false, error: 'This target has already been added.' };
  }

  return { valid: true, normalized };
}