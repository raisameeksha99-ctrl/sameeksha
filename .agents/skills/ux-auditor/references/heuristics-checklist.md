# Jakob Nielsen's 10 Usability Heuristics Checklist

Use this detailed checklist during Phase 2 of any UX audit.

---

### 1. Visibility of System Status
*The design should always keep users informed about what is going on, through appropriate feedback within a reasonable time.*
- [ ] Does every action trigger immediate visual feedback (e.g., button press state, spinner)?
- [ ] Are long asynchronous tasks accompanied by progress bars or estimated completion indicators?
- [ ] Are empty states clearly labeled (e.g., "No projects created yet") rather than blank screens?
- [ ] Does the UI indicate current location / active navigation item accurately?

### 2. Match Between System and the Real World
*The design should speak the users' language, using words, phrases, and concepts familiar to the user.*
- [ ] Is the terminology free from internal database column names or developer jargon (e.g., "Invalid schema" vs "Please enter a valid email")?
- [ ] Do icons convey universal metaphors (e.g., a magnifying glass for search, a trash can for delete)?
- [ ] Does the visual reading order follow natural reading habits (left-to-right, top-to-bottom)?

### 3. User Control and Freedom
*Users often perform actions by mistake. They need a clearly marked "emergency exit" to leave the unwanted state.*
- [ ] Can users undo recent actions (e.g., "Undo delete" toast notification)?
- [ ] Can modals, popups, and dropdowns be closed via `Escape` key and backdrop clicks?
- [ ] In multi-step wizards, can users freely step backwards without losing filled-in data?

### 4. Consistency and Standards
*Users should not have to wonder whether different words, situations, or actions mean the same thing.*
- [ ] Are primary action buttons consistently placed across all pages (e.g., bottom-right of forms)?
- [ ] Do primary, secondary, and destructive actions have distinct, uniform color treatments?
- [ ] Is typography hierarchy (H1, H2, H3, Body, Caption) applied consistently across layouts?

### 5. Error Prevention
*Good error messages are important, but the best designs carefully prevent problems from occurring in the first place.*
- [ ] Are destructive actions (deleting an account, dropping a database) gated by explicit confirmation modals?
- [ ] Are inputs constrained to valid options using date pickers, dropdowns, and input masks?
- [ ] Is the submit button disabled or does inline validation guide the user before submission?

### 6. Recognition Rather Than Recall
*Minimize the user's memory load by making elements, actions, and options visible.*
- [ ] Are dropdown options visible without forcing the user to type obscure ID codes?
- [ ] Are input labels permanently visible (avoiding disappearing placeholder-only inputs)?
- [ ] Is previous context (e.g., order summary, selected plan) visible during checkout or final confirmation?

### 7. Flexibility and Efficiency of Use
*Shortcuts — hidden from novice users — may speed up the interaction for the expert user.*
- [ ] Are common actions accessible via keyboard shortcuts (e.g., `Cmd/Ctrl + K` search, `Enter` to submit)?
- [ ] Does the interface offer bulk actions (e.g., select all, batch delete)?
- [ ] Are sensible defaults pre-selected for common form choices?

### 8. Aesthetic and Minimalist Design
*Interfaces should not contain information that is irrelevant or rarely needed.*
- [ ] Is primary content prominent, with secondary details deprioritized or tucked into accordions/drawers?
- [ ] Is there generous white space separating distinct sections to avoid cognitive clutter?
- [ ] Is each screen focused on ONE primary action / objective?

### 9. Help Users Recognize, Diagnose, and Recover from Errors
*Error messages should be expressed in plain language (no error codes), precisely indicate the problem, and constructively suggest a solution.*
- [ ] Are error messages placed adjacent to the offending input field (inline validation)?
- [ ] Does the message explain *why* it failed and *how* to resolve it (e.g., "Password must be at least 8 characters and include a number")?
- [ ] Does the application preserve input data after a submission error, rather than clearing the entire form?

### 10. Help and Documentation
*Even though it is better if the system can be used without documentation, it may be necessary to provide help.*
- [ ] Are complex fields accompanied by helpful inline tooltips (`?` or `ℹ`)?
- [ ] Is search available for knowledge base or help articles?
- [ ] Are onboarding tours or tooltips dismissible and non-intrusive?
