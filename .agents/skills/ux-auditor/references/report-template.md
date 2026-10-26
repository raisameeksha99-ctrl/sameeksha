# UX Audit Report Template

Use this markdown template when producing the final report for the user.

---

```markdown
# UX / UI Audit Report: [App or Flow Name]
**Date**: [YYYY-MM-DD]
**Auditor**: Antigravity UX Auditor
**Scope**: [List pages, components, or user flows evaluated]

---

## 1. Executive Summary
- **Overall Usability Health**: [Excellent / Good / Needs Improvement / Critical Attention Needed]
- **Key Wins**: [1-2 sentences highlighting what is working well]
- **Primary Blockers**: [1-2 sentences summarizing the most critical friction points]

### Issues Breakdown
| Severity | Count | Primary Impact Areas |
| :--- | :--- | :--- |
| 🔴 **Critical** | 0 | [e.g., Checkout checkout loop, broken submit button] |
| 🟠 **Major** | 0 | [e.g., Hidden navigation, low text contrast] |
| 🟡 **Minor** | 0 | [e.g., Missing hover state, slight misalignment] |
| 🔵 **Polish** | 0 | [e.g., Micro-interaction timing, subtle spacing] |

---

## 2. Key Findings & Remediation

### Finding 1: [Short Title of Issue]
- **Severity**: 🔴 Critical / 🟠 Major / 🟡 Minor / 🔵 Polish
- **Heuristic Violated**: [e.g., Heuristic #5: Error Prevention]
- **Location**: [Component, URL, or Screen name]
- **Observation**:
  > Detailed description of the current behavior, why it creates friction, and who is impacted.
- **Evidence / Screenshot**: [Path or description]
- **Actionable Recommendation**:
  - Step 1: [Exact fix]
  - Step 2: [Alternative or enhancement]

---

## 3. Workflow Friction Analysis (Journey Mapping)

| Step # | User Action | System Response | Friction Score (1-5) | Notes |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Lands on page | Hero loads in 1.2s | 1 (Smooth) | Clean call to action |
| 2 | Clicks Signup | Modal opens with 8 fields | 4 (High friction) | Optional phone/fax fields clutter view |
| 3 | Submits form | Full page reloads | 5 (Critical) | Input resets on validation failure |

---

## 4. Prioritized Action Plan

1. **Immediate Fixes (Sprint 1)**:
   - [ ] Fix Critical issue #1
   - [ ] Fix Major issue #2
2. **Quality of Life Enhancements (Sprint 2)**:
   - [ ] Address Minor issues
3. **Visual Polish & Delight (Backlog)**:
   - [ ] Polish micro-interactions and transitions
```
