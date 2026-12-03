# WCAG / ADA Remediation Report

**Target URL:** https://deanforantdesigns.com/  
**Audit Timestamp:** 2026-12-03T01:28:19.103Z  
**Test Method:** automated  

## 1. Executive Scorecard & Legal Risk Summary

This report provides an accessibility compliance audit against WCAG 2.1 Level AA standards and ADA requirements using automated testing methodology. Detected barriers present potential legal exposure and restrict access for users relying on assistive technologies.

- **Critical Violations:** 1
- **Serious Violations:** 1
- **Moderate Violations:** 0
- **Minor Violations:** 0
- **Total Issues Detected:** 2

## 2. Prioritized Issue Matrix

| Severity | Rule ID | WCAG Ref | Test Method | Description |
| :--- | :--- | :--- | :--- | :--- |
| **CRITICAL** | `aria-allowed-attr` | WCAG 4.1.2 (Name, Role, Value) | automated | Using unsupported ARIA attributes on elements invalidates accessibility semantics, preventing assistive technologies from interpreting component states. |
| **SERIOUS** | `color-contrast` | WCAG 1.4.3 (Contrast Minimum) | automated | Low contrast text is difficult or impossible for users with visual impairments to read. Text must maintain a minimum 4.5:1 contrast ratio against its background. |

## 3. Engineering Remediation Cards

### 1. [CRITICAL] aria-allowed-attr

- **WCAG Criterion:** WCAG 4.1.2 (Name, Role, Value)
- **Test Method:** automated
- **Assistive Technology Barrier:** Using unsupported ARIA attributes on elements invalidates accessibility semantics, preventing assistive technologies from interpreting component states.
- **Rule URL:** https://dequeuniversity.com/rules/axe/4.13/aria-allowed-attr?application=playwright

#### Current Problematic HTML:

```html
<button class="process-tabs__tab process-tabs__tab--active" data-tab="discover" aria-selected="true">
                                <span class="process-tabs__number">01</span>
                                <span class="process-tabs__label">Discover</span>
                            </button>
```

**Failure Summary:** Fix all of the following:
  ARIA attribute is not allowed: aria-selected="true"

```html
<button class="process-tabs__tab" data-tab="define" aria-selected="false">
                                <span class="process-tabs__number">02</span>
                                <span class="process-tabs__label">Define</span>
                            </button>
```

**Failure Summary:** Fix all of the following:
  ARIA attribute is not allowed: aria-selected="false"

```html
<button class="process-tabs__tab" data-tab="design" aria-selected="false">
                                <span class="process-tabs__number">03</span>
                                <span class="process-tabs__label">Design</span>
                            </button>
```

**Failure Summary:** Fix all of the following:
  ARIA attribute is not allowed: aria-selected="false"

#### Recommended Remediation:

```html
<button role="tab" class="process-tabs__tab process-tabs__tab--active" data-tab="discover" aria-selected="true">
                                <span class="process-tabs__number">01</span>
                                <span class="process-tabs__label">Discover</span>
                            </button>
```

### 2. [SERIOUS] color-contrast

- **WCAG Criterion:** WCAG 1.4.3 (Contrast Minimum)
- **Test Method:** automated
- **Assistive Technology Barrier:** Low contrast text is difficult or impossible for users with visual impairments to read. Text must maintain a minimum 4.5:1 contrast ratio against its background.
- **Rule URL:** https://dequeuniversity.com/rules/axe/4.13/color-contrast?application=playwright

#### Current Problematic HTML:

```html
<span class="process-tabs__number">02</span>
```

**Failure Summary:** Fix any of the following:
  Element has insufficient color contrast of 3.65 (foreground color: #4a6c9b, background color: #cbd6e6, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1

```html
<span class="process-tabs__number">03</span>
```

**Failure Summary:** Fix any of the following:
  Element has insufficient color contrast of 3.65 (foreground color: #4a6c9b, background color: #cbd6e6, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1

```html
<span class="process-tabs__number">04</span>
```

**Failure Summary:** Fix any of the following:
  Element has insufficient color contrast of 3.65 (foreground color: #4a6c9b, background color: #cbd6e6, font size: 9.0pt (12px), font weight: normal). Expected contrast ratio of 4.5:1

#### Recommended Remediation:

```html
/* Update in your stylesheet */
.process-tabs__number {
  color: #1a365d; /* Ensure >= 4.5:1 contrast */
}
```

## 4. Accessibility Statement

This organization is committed to ensuring digital accessibility for people with disabilities. We continually improve the user experience for everyone and apply the relevant accessibility standards, conforming to WCAG 2.1 Level AA guidelines.

### Feedback & Contact
We welcome your feedback on the accessibility of this property. Please let us know if you encounter accessibility barriers by contacting our support team.

