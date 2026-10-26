---
name: ux-auditor
description: >-
  Use this skill when auditing user experiences, evaluating UI workflows, reviewing accessibility
  (WCAG 2.1 AA), assessing usability heuristics, inspecting Figma designs, or identifying friction points in web/mobile applications.
---

# UX Auditor & Workflow Evaluator Skill

This skill provides a systematic framework for conducting UX/UI audits, identifying usability friction, verifying accessibility compliance, and generating actionable design recommendations.

---

## 1. Audit Methodology

Follow a 5-step auditing process:

```
[1. Context & User Goals]
        ↓
[2. Heuristic Evaluation] (Jakob Nielsen's 10 Usability Heuristics)
        ↓
[3. Accessibility & Usability Checks] (WCAG 2.1 AA & Mobile Standards)
        ↓
[4. Workflow Friction Analysis] (Step count, error recovery, cognitive load)
        ↓
[5. Structured Report & Remediation] (Prioritized by Severity)
```

### Step 1: Context & User Goals
- Identify the target persona and primary user objective (e.g., "Complete checkout in under 2 minutes", "Configure API integration smoothly").
- Map the core user journey step-by-step from landing to success state.

### Step 2: Heuristic Evaluation
Evaluate screens and flows against the [Usability Heuristics Checklist](./references/heuristics-checklist.md):
1. Visibility of system status (loading indicators, progress bars, state feedback).
2. Match between system and the real world (familiar mental models, clear vocabulary).
3. User control and freedom (undo, cancel, escape hatches, back navigation).
4. Consistency and standards (component styling, button placement, icon meanings).
5. Error prevention (confirmation dialogues for destructive actions, input validation).
6. Recognition rather than recall (contextual tooltips, visible options).
7. Flexibility and efficiency of use (shortcuts, smart defaults).
8. Aesthetic and minimalist design (visual hierarchy, signal-to-noise ratio).
9. Help users recognize, diagnose, and recover from errors (human-friendly error messages).
10. Help and documentation (contextual hints, searchable help).

### Step 3: Accessibility & Mobile Standards
Review against [WCAG 2.1 AA Checklist](./references/accessibility-wcag.md):
- Contrast ratio: Minimum 4.5:1 for normal text, 3:1 for large text/icons.
- Tap targets: Minimum 44x44 CSS pixels (or 48x48dp) for touch devices.
- Focus visibility: Interactive elements have distinct keyboard focus outlines.
- Screen reader semantic markup (`aria-label`, `<nav>`, `<main>`, `<button>` vs `<div>`).

### Step 4: Friction Analysis
- **Unnecessary Steps**: Could 3 clicks be reduced to 1?
- **Form Fatigue**: Are there optional fields cluttering required inputs?
- **Cognitive Overload**: Are there too many competing calls-to-action (CTAs) per view?
- **Dead Ends**: Are there empty states that leave the user stranded with no next action?

### Step 5: Produce Audit Report
Generate findings using the [UX Audit Report Template](./references/report-template.md).

---

## 2. Severity Classification Matrix

Every issue found must be categorized using this scale:

| Severity Level | Impact | Recommended Action |
| :--- | :--- | :--- |
| 🔴 **Critical** | Prevents task completion; causes user drop-off or data loss. | Fix immediately before release. |
| 🟠 **Major** | Causes serious frustration, hesitation, or high cognitive friction. | Prioritize in the next sprint. |
| 🟡 **Minor** | Causes minor hesitation or mild confusion; workaround exists. | Address during general polish. |
| 🔵 **Cosmetic / Polish** | Visual inconsistency, typographic alignment, subtle animation polish. | Low priority / nice-to-have. |

---

## 3. Integration with Available Tools

- **Live Web Pages**: Use `browser_subagent` to click through the actual flow, take screenshots, and test responsive layouts.
- **Figma Designs**: If connected to the Figma MCP server (`ClaudeTalkToFigma`), use `get_selection`, `get_node_info`, or `scan_text_nodes` to inspect typography scales, contrast, padding, and layout structures directly in the design file.

---

## 4. References

- [Heuristics Checklist & Failure Signals](./references/heuristics-checklist.md)
- [WCAG 2.1 AA Accessibility Standards](./references/accessibility-wcag.md)
- [Audit Report Template](./references/report-template.md)
