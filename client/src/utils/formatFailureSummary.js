export function formatFailureSummary(rawSummary = '') {
  if (!rawSummary || typeof rawSummary !== 'string') {
    return '';
  }

  let cleaned = rawSummary
    .replace(/^Fix\s+(any|all)\s+of\s+the\s+following:\s*/i, '')
    .replace(/^[-*•]\s*/gm, '')
    .trim();

  // aria-roles: Role must be one of the valid ARIA roles: ...
  if (/Role must be one of the valid ARIA roles/i.test(cleaned)) {
    const match = cleaned.match(/roles?:\s*([a-zA-Z0-9\-_\s,]+)/i);
    const roleVal = match ? match[1].trim() : 'invalid';
    return `This element uses an unrecognized role ('${roleVal}').`;
  }

  // color-contrast: Element has insufficient color contrast ...
  if (/insufficient color contrast/i.test(cleaned)) {
    return 'This text does not meet the minimum WCAG 2.1 AA contrast ratio (4.5:1 for normal text).';
  }

  // image-alt: Element does not have an alt attribute
  if (/does not have an alt attribute/i.test(cleaned)) {
    return 'This image is missing a descriptive alt text attribute.';
  }

  // label: Form element does not have an explicit label
  if (/does not have an explicit label/i.test(cleaned)) {
    return 'This form control is missing an associated <label> or programmatic label.';
  }

  // duplicate-id: Document has multiple elements with duplicate id
  if (/duplicate id/i.test(cleaned)) {
    return 'This element ID is duplicated elsewhere in the document.';
  }

  // html-has-lang: The html element does not have a lang attribute
  if (/does not have a lang attribute/i.test(cleaned)) {
    return 'The root <html> element is missing a valid lang attribute.';
  }

  // default fallback: clean boilerplate lines
  return cleaned;
}

export default { formatFailureSummary };
