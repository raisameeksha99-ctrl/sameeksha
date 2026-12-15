# AI Career Assistant — Product Requirements Document

**Product type:** AI-powered career management SaaS  
**Primary interface:** Web application  
**Automation interface:** Chrome extension  
**Target market:** Indian and international job seekers  
**Submission model:** Human-in-the-loop  
**Resume model:** JD-specific tailored resumes

## 1. Product vision

Build a centralized AI-powered career platform that helps job seekers discover relevant opportunities, prepare customized applications, manage recruiter communications and grow their professional network.

The platform should reduce repetitive job-search work while keeping candidates in control of their professional identity and every final application submission.

## 2. Core problems

- Job seekers search multiple portals independently.
- Recently posted vacancies are difficult to track consistently.
- The same resume is used for unrelated job descriptions.
- Application forms repeatedly request the same information.
- Custom screening questions require repetitive writing.
- Application confirmations and recruiter emails are scattered.
- Job application progress is difficult to monitor.
- Professional networking requires consistent manual effort.

## 3. Target users

Primary:
- Active job seekers.
- Professionals switching companies.
- Early-career professionals.
- Experienced professionals seeking better opportunities.

Secondary:
- Career coaches.
- Placement consultants.
- Recruitment support organizations.

## 4. Product modules

### Module A — Candidate Profile
- Personal information.
- Education and employment history.
- Skills and certifications.
- Achievements and projects.
- Current and expected salary.
- Notice period and availability.
- Work authorization.
- Location and employment preferences.
- Multiple master resume versions.

### Module B — Job Discovery
- Search across supported job portals and company career pages.
- Filter vacancies posted within the last 48 hours.
- Search by designation, skills, location and experience.
- Identify remote, hybrid and onsite positions.
- Detect duplicate vacancies.
- Identify expired or inaccessible listings.
- Calculate candidate-to-job relevance.
- Save interesting vacancies.
- Schedule recurring discovery.

### Module C — AI Resume Studio
- Parse uploaded resumes.
- Analyze individual job descriptions.
- Compare job requirements against candidate experience.
- Generate a separate tailored resume for each job.
- Optimize relevant keywords without inventing qualifications.
- Generate a tailored professional summary.
- Reorder relevant skills and experience.
- Generate a cover letter.
- Maintain version history.
- Allow manual editing and approval.
- Export final resume as PDF.

### Module D — Application Copilot
- Detect supported application forms.
- Identify fields using labels, semantic information and input types.
- Retrieve candidate profile information.
- Autofill standard fields.
- Handle dropdowns, radio buttons and checkboxes.
- Generate contextual screening answers.
- Attach the approved tailored resume through a permitted upload interaction.
- Highlight uncertain fields.
- Display an application review screen.
- Require candidate confirmation before submission.
- Record submission confirmation.

### Module E — Centralized Application Inbox
- Connect Gmail using authorized OAuth.
- Detect application confirmation emails.
- Identify interview invitations and assessment requests.
- Identify rejection notifications.
- Match messages to existing applications.
- Update application statuses.
- Show recruiter communications.
- Maintain a unified application timeline.

### Module F — Career Networking
- Connect supported professional accounts.
- Generate professional posts.
- Maintain a content calendar.
- Draft connection requests.
- Draft recruiter outreach messages.
- Maintain recruiter and contact records.
- Track networking activities.
- Publish through authorized integrations where available.

### Module G — Analytics
- Applications prepared.
- Applications submitted.
- Jobs discovered.
- Match-score distribution.
- Interview conversion.
- Response rate.
- Resume version performance.
- Networking activity.

## 5. Core user journey

1. Register and create a candidate profile.
2. Upload a master resume.
3. Verify extracted information.
4. Set target roles, locations and salary preferences.
5. Connect permitted job discovery sources.
6. Discover relevant recent vacancies.
7. Review job relevance and eligibility.
8. Generate a JD-specific resume.
9. Generate answers to screening questions.
10. Open the application through the supported portal.
11. Autofill the application.
12. Review all fields and documents.
13. Manually submit the application.
14. Record the application.
15. Monitor emails and update the application timeline.

## 6. Functional requirements

- All candidate data must be reusable across supported portals.
- Every tailored resume must reference its original master profile and job description.
- Every generated answer must be traceable to candidate-provided information.
- The system must distinguish verified data from AI-generated suggestions.
- The user must approve generated resumes before use.
- The user must approve each final application before submission.
- Duplicate applications must be detected.
- Application status must be auditable.
- Portal integrations must be independently maintainable.

## 7. Non-functional requirements

- Secure authentication and authorization.
- Per-user database isolation.
- Encrypted document storage.
- Secure OAuth token management.
- Reliable background processing.
- Retry and error-handling mechanisms.
- Accessible and responsive UI.
- Clear automation logs.
- Data deletion and export capabilities.
- Rate limiting and provider-compliant integrations.

## 8. Explicit exclusions from the initial release

- Unattended mass applications.
- CAPTCHA bypass.
- Credential collection for job portals.
- Fabricated resume achievements.
- Automatic answers to sensitive eligibility questions without confirmation.
- Unauthorized LinkedIn automation.
- Guaranteed access to every job portal.

## 9. Success metrics

- Relevant jobs discovered per user.
- Percentage of job listings successfully enriched.
- Percentage of generated resumes approved without major corrections.
- Application form autofill completion rate.
- Application preparation time saved.
- Duplicate application rate.
- Successful application confirmation detection.
- Interview conversion rate.
