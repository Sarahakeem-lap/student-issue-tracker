# Student Affairs Management System
## Software Requirements Document (Requirements.md)

| Document Information | Details |
|---|---|
| **Project** | Student Affairs Management System |
| **Institution** | Damanhour University |
| **Document Type** | Project Requirements / Product Backlog Summary |
| **Version** | 1.0 – Draft for team review |
| **Last Updated** | 23 December 2026 |
| **Repository Location** | `docs/requirements.md` |

---

# 1. Project Overview

The Student Affairs Management System is a web-based application intended to organize communication between students and the Student Affairs department. It provides a structured way for students to submit requests and complaints, follow up on their tickets, and provide supporting documents. Student Affairs staff can review incoming tickets, filter them, update their status, and record the actions taken. Administrators manage staff accounts and knowledge-base content and can review performance reports.

The system is designed around three main user roles: Student, Staff, and Admin. Each role has access only to the pages and operations needed for its responsibilities.

## 1.1 Project Objectives

- Replace scattered or informal student requests with a centralized ticket-management process.
- Allow students to submit requests and follow their progress using a tracking code.
- Help Student Affairs staff organize tickets by category and status.
- Preserve a history of ticket-status changes and staff comments.
- Allow authorized administrators to manage staff accounts and knowledge-base articles.
- Provide reports that help administrators monitor ticket volume and resolution performance.
- Protect student information through authentication and role-based authorization.

## 1.2 In-Scope System Areas

- Authentication and role-based access.
- Student ticket creation and ticket tracking.
- Staff ticket dashboard, filtering, and status management.
- Ticket comments and status history.
- Supporting-document uploads, subject to the file restrictions in this document.
- Knowledge-base article management by Admin.
- Staff-account management by Admin.
- Email notification when a ticket is resolved.
- Monthly performance reporting and CSV export.

## 1.3 Scope Clarification

The original user-stories document describes AI-based regulation Q&A and automatic ticket classification in US-01 and US-03. A later project decision excluded AI from the approved system scope/diagrams. Therefore:

- The original wording of US-01 and US-03 is retained in the backlog table for traceability.
- Their AI-dependent behavior is not considered part of the currently approved implementation scope.
- The team must agree on replacement, non-AI behavior for these two stories before treating them as active requirements.
- This document does not silently reintroduce an AI component into the approved scope.

The project also has a Knowledge Base feature (US-09). Managing articles is in scope; whether students consume those articles through a searchable page or another non-AI interface requires confirmation if that student-facing behavior is expected.

---

# 2. Stakeholders and User Roles

## 2.1 Student

A student is an authenticated user who interacts with Student Affairs services.

The Student can:

- Sign in to the system.
- Create a new ticket describing a request or problem.
- Provide the required student information and select a ticket category.
- View their own submitted tickets.
- Track a ticket using its tracking code.
- View the ticket status and available resolution comments.
- Upload permitted supporting documents when the feature is enabled.

**Restrictions:**

A Student must not access staff or administrator pages or modify another student's tickets.

## 2.2 Staff (Student Affairs Staff)

A Staff user is an authorized employee responsible for handling student tickets.

The Staff user can:

- Sign in to the system.
- View the tickets available to their account.
- Filter tickets by category.
- Open ticket details.
- Change a ticket's status according to the allowed workflow.
- Add an internal comment or a resolution comment.
- Review submitted supporting documents.
- Perform payment-verification work only where the required financial-system data or verification process is available.

**Restrictions:**

A Staff user must not manage administrator accounts or access Admin-only management pages.

## 2.3 Admin (System Administrator)

The Admin user is responsible for system-level management.

The Admin can:

- Sign in to the system.
- Manage Knowledge Base articles (create, view, update, and delete).
- Create and update Staff accounts.
- Activate or deactivate Staff accounts.
- Assign Staff permissions.
- View performance reports for a selected month.
- Export report data as a CSV file.
- Access administrative pages that are restricted to the Admin role.

---

# 3. Functional Requirements

## 3.1 Authentication and Authorization

### FR-01 – User Login
The system shall allow registered Students, Staff, and Admin users to sign in using their registered email and password.

### FR-02 – Role-Based Redirection
After successful authentication, the system shall direct the user to the dashboard associated with their role.

### FR-03 – Protected Pages
The system shall prevent unauthenticated users from accessing protected application pages and API operations.

### FR-04 – Role Authorization
The system shall enforce role-based permissions on the backend. Hiding a link or page in the frontend alone shall not be considered sufficient authorization.

### FR-05 – Invalid Login
If the supplied credentials are invalid, the system shall reject the login and display an understandable error without revealing whether a particular account exists.

## 3.2 Student Ticket Management

### FR-06 – Create Ticket
The system shall allow a Student to submit a ticket containing the required ticket information, description, and category.

### FR-07 – Validate Ticket Data
The system shall validate required fields and reject incomplete or invalid ticket submissions.

### FR-08 – Generate Tracking Code
After successful ticket creation, the system shall generate a unique tracking code and make it available to the Student.

### FR-09 – View Own Tickets
The system shall allow a Student to view tickets associated with their own account.

### FR-10 – Track Ticket
The system shall allow a user to search for a ticket using its tracking code and display the ticket's available details and current status.

### FR-11 – Invalid Tracking Code
If no ticket matches the supplied tracking code, the system shall display a clear not-found message.

### FR-12 – Ticket History
The system shall preserve the ticket's status-change history, including the status and the corresponding update information.

## 3.3 Staff Ticket Handling

### FR-13 – View Ticket Dashboard
The system shall provide Staff users with a dashboard containing the tickets they are authorized to view.

### FR-14 – Filter Tickets
The system shall allow Staff users to filter tickets by category.

### FR-15 – Empty Filter Result
If no tickets match the selected category, the system shall display an empty-state message instead of a blank or broken page.

### FR-16 – View Ticket Details
The system shall allow authorized Staff users to open a ticket and view its details, status, comments, and available attachments.

### FR-17 – Update Ticket Status
The system shall allow authorized Staff or Admin users to update a ticket's status only through the permitted status workflow.

### FR-18 – Resolution Comment
The system shall require a non-empty resolution comment before a ticket can be marked as Resolved.

### FR-19 – Record Status Change
Whenever a ticket status is changed successfully, the system shall record the change in the ticket history.

### FR-20 – Internal Comment
The system shall allow authorized Staff users to add an internal comment where supported by the ticket workflow.

### FR-21 – Clarification Request
The system shall allow authorized Staff users to request additional information from a Student and record that clarification request.

## 3.4 Ticket Status Workflow

The current project workflow is:

| Current Status | Permitted Next Status |
|---|---|
| OPEN | IN_PROGRESS |
| IN_PROGRESS | RESOLVED |
| IN_PROGRESS | REJECTED |
| RESOLVED | No further transition |
| REJECTED | No further transition |

The system shall reject any status transition that is not listed above. A resolved or rejected ticket shall not be reopened through the current workflow unless the team formally changes this rule.

## 3.5 Supporting Documents

### FR-22 – Upload Attachment
The system shall allow a Student to attach a supporting document to an eligible ticket.

### FR-23 – Validate File Type
The system shall accept only the permitted file formats: JPG, PNG, and PDF.

### FR-24 – Validate File Size
The system shall reject a file larger than 5 MB.

### FR-25 – Upload Feedback
The system shall inform the Student whether the attachment was uploaded successfully or rejected, and explain the reason for rejection.

### FR-26 – View Attachment
Authorized Staff users shall be able to access attachments associated with tickets they are permitted to view.

## 3.6 Payment Verification

### FR-27 – Verify Transaction ID
Where a trusted financial database or payment-verification source is connected, authorized Staff shall be able to verify a submitted transaction ID against that source.

### FR-28 – Valid Transaction
A transaction that exists and is marked as unused shall be eligible to be marked as verified.

### FR-29 – Missing or Reused Transaction
A transaction that does not exist or has already been used shall be reported as invalid, and Staff shall be able to reject the related ticket according to their permissions.

**Integration Dependency:**

The original story assumes access to a financial database or payment provider. The project must not claim automatic external verification unless that integration is actually configured and tested. If no such integration is available, the feature must be described as a manual verification workflow.

## 3.7 Knowledge Base Management

### FR-30 – View Knowledge Base Articles
The Admin shall be able to view the existing Knowledge Base articles.

### FR-31 – Add Article
The Admin shall be able to create a new article containing the required title and content.

### FR-32 – Edit Article
The Admin shall be able to update an existing article.

### FR-33 – Delete Article
The Admin shall be able to delete an article.

### FR-34 – Validate Article Data
The system shall validate required article fields and display an error when the submitted data is invalid.

### FR-35 – Restrict Knowledge Base Management
Only an authorized Admin shall be able to create, edit, or delete Knowledge Base articles.

## 3.8 Staff Account and Permission Management

### FR-36 – Create Staff Account
The Admin shall be able to create a Staff account with the required account information.

### FR-37 – Update Staff Account
The Admin shall be able to update editable Staff information.

### FR-38 – Activate/Deactivate Staff Account
The Admin shall be able to activate or deactivate a Staff account.

### FR-39 – Prevent Deactivated Login
A deactivated Staff account shall not be allowed to sign in.

### FR-40 – Assign Permissions
The Admin shall be able to assign the supported Staff permissions.

### FR-41 – Enforce Staff Permissions
The system shall enforce assigned permissions when Staff users attempt restricted actions. Current permission areas include viewing tickets, filtering tickets, updating ticket status, resolving tickets, and verifying payments.

### FR-42 – Preserve Historical Records
Deactivating a Staff account shall not delete tickets or historical actions previously associated with that Staff account.

## 3.9 Email Notifications

### FR-43 – Resolution Email
When a ticket is successfully resolved, the system shall send an email notification to the Student if a valid email address is available.

### FR-44 – Missing Email Address
If the Student has no email address, the ticket shall still be resolved successfully and the absence of an email address shall not cause the status update to fail.

### FR-45 – Resolution Details
The resolution email should include the relevant ticket reference and the resolution comment.

## 3.10 Performance Reports

### FR-46 – Select Report Month
The Admin shall be able to select a month for the performance report.

### FR-47 – Monthly Ticket Summary
The system shall display ticket totals for the selected month, grouped by status.

### FR-48 – Category Breakdown
The system shall provide a breakdown of ticket information by category where supported by the report.

### FR-49 – CSV Export
The Admin shall be able to export the displayed report data as a CSV file.

### FR-50 – Consistent Month Filter
The selected month shall be used consistently when loading the report data and related dashboard figures.

---

# 4. User Stories and Priorities

The priorities below preserve the original user-stories document's MoSCoW classification.

| ID | User Story | Role | Priority | Current Scope Note |
|---|---|---|---|---|
| US-01 | As a student, I want to ask questions about college regulations and registration steps so that I can get immediate answers without visiting the office. | Student | Must | Original story depends on AI; AI behavior is excluded pending an approved replacement requirement. |
| US-02 | As a student, I want to submit my problem and the required student information so that Student Affairs can handle my request and I can receive a tracking reference. | Student | Must | Ticket submission is in scope; the original story describes AI extraction, which is not part of the approved scope. |
| US-03 | As an affairs staff member, I want incoming tickets to be categorized so that I can organize and handle issues efficiently. | Staff | Must | Original story specifies AI classification; AI behavior is excluded pending an approved replacement requirement. |
| US-04 | As an affairs staff member, I want to view a dashboard of tickets and filter them by category so that I can focus on issues related to my department. | Staff | Must | In scope. |
| US-05 | As an affairs staff member, I want to update a ticket's status and add a resolution comment so that the Student knows their problem is being handled or solved. | Staff | Must | In scope. |
| US-06 | As a student, I want to track my ticket's status using a tracking code so that I can know whether my problem has been solved. | Student | Should | In scope. |
| US-07 | As a student, I want to upload a supporting attachment to my ticket so that Staff can review the documents related to my issue. | Student | Should | In scope; allowed formats and size limit apply. |
| US-08 | As an affairs staff member, I want to verify a payment transaction ID against a trusted financial source so that I can detect invalid or reused receipts. | Staff | Should | Depends on access to a real financial verification source. |
| US-09 | As an Admin, I want to add, update, or delete Knowledge Base articles so that the university information maintained by the system stays accurate and up to date. | Admin | Should | Article management is in scope; AI consumption is excluded. |
| US-10 | As an Admin, I want to manage Staff accounts and permissions so that only authorized personnel can access and handle student tickets. | Admin | Should | In scope. |
| US-11 | As a student, I want to receive an email notification when my ticket is resolved so that I do not have to check the tracking status repeatedly. | Student | Could | In scope where an email address and email service are configured. |
| US-12 | As an Admin, I want to generate a performance report of tickets so that I can monitor how efficiently Student Affairs issues are being handled. | Admin | Could | In scope. |

## 4.1 MoSCoW Priority Definition

- **Must:** Essential functionality required for the agreed minimum product.
- **Should:** Important functionality that should be delivered, but the system can operate without it temporarily.
- **Could:** Useful additional functionality delivered if time and resources allow.
- **Won't (for this release):** Functionality explicitly excluded from the current release.

## 4.2 Original Priority Distribution

- **Must:** US-01, US-02, US-03, US-04, US-05.
- **Should:** US-06, US-07, US-08, US-09, US-10.
- **Could:** US-11, US-12.

The priority labels above are preserved from the original user-stories source. The scope notes identify decisions that must be reconciled before the final submission.

---

# 5. Acceptance Criteria (Gherkin)

The following scenarios make the key ticket-management requirements testable. They include successful and failure cases.

## US-02 – Submit a Student Ticket

**Feature:** Submit a student ticket

### Scenario: Student submits a valid ticket

```gherkin
Given a student is signed in
And the student has entered the required information
And the student has selected the category "Financial"
When the student submits the ticket
Then the system creates the ticket successfully
And the ticket is associated with the signed-in student
And the system generates a unique tracking code
```

### Scenario: Student submits a ticket with missing required information

```gherkin
Given a student is signed in
And the ticket form is missing a required field
When the student submits the ticket
Then the system rejects the submission
And the system identifies the missing required field
```

### Scenario: Student enters an invalid national ID

```gherkin
Given a student is submitting a ticket
When the student enters a national ID that does not contain exactly 14 digits
Then the system rejects the invalid value
And the ticket is not created
```

## US-04 – View and Filter Tickets

**Feature:** View and filter tickets

### Scenario: Staff views available tickets

```gherkin
Given there are 5 tickets available to the Staff user
When the Staff user opens the ticket dashboard
Then the system displays the 5 tickets
And each ticket displays its status and category
```

### Scenario: Staff filters tickets by category

```gherkin
Given there are 2 "Financial" tickets
And there are 3 "Academic Registration" tickets
When the Staff user selects the "Financial" category
Then only the 2 "Financial" tickets are displayed
```

### Scenario: Staff selects a category with no tickets

```gherkin
Given there are no tickets in the "Technical Support" category
When the Staff user selects "Technical Support"
Then the system displays "No tickets found in this category"
```

## US-05 – Update Ticket Status and Resolve an Issue

**Feature:** Update ticket status

### Scenario: Staff changes an open ticket to in progress

```gherkin
Given a ticket has the status "OPEN"
When the Staff user changes the status to "IN_PROGRESS"
Then the ticket status is updated
And the change is recorded in the ticket history
```

### Scenario: Staff resolves a ticket with a comment

```gherkin
Given a ticket has the status "IN_PROGRESS"
When the Staff user changes the status to "RESOLVED"
And enters the comment "Course added to schedule"
Then the ticket status becomes "RESOLVED"
And the resolution comment is saved
And the status change is recorded in the ticket history
```

### Scenario: Staff tries to resolve a ticket without a comment

```gherkin
Given a ticket has the status "IN_PROGRESS"
When the Staff user tries to change the status to "RESOLVED"
And the resolution comment is empty
Then the system rejects the update
And the ticket remains "IN_PROGRESS"
```

### Scenario: Staff attempts an invalid status transition

```gherkin
Given a ticket has the status "OPEN"
When the Staff user tries to change the status directly to "RESOLVED"
Then the system rejects the transition
And the ticket remains "OPEN"
```

## US-06 – Track Ticket Status

**Feature:** Track ticket status

### Scenario: Student tracks an existing ticket

```gherkin
Given a ticket with tracking code "TKT-123" exists
And its status is "IN_PROGRESS"
When the user searches for "TKT-123"
Then the system displays the ticket details
And the system displays the status "IN_PROGRESS"
```

### Scenario: Student tracks a resolved ticket

```gherkin
Given a ticket with tracking code "TKT-456" exists
And its status is "RESOLVED"
And its resolution comment is "Course added"
When the user searches for "TKT-456"
Then the system displays the status "RESOLVED"
And the system displays the resolution comment "Course added"
```

### Scenario: User enters an unknown tracking code

```gherkin
Given no ticket exists with tracking code "TKT-999"
When the user searches for "TKT-999"
Then the system displays a clear invalid tracking-code message
```

## US-07 – Upload a Supporting Attachment

**Feature:** Upload a supporting attachment

### Scenario: Student uploads an allowed PDF

```gherkin
Given a student is viewing an eligible ticket
When the student uploads "receipt.pdf" with a size of 1 MB
Then the system attaches the file to the ticket
And the system displays a success message
```

### Scenario: Student uploads a file larger than 5 MB

```gherkin
Given a student is viewing an eligible ticket
When the student uploads "scan.pdf" with a size of 10 MB
Then the system rejects the file
And the system displays "File size exceeds the 5MB limit"
```

### Scenario: Student uploads an unsupported file type

```gherkin
Given a student is viewing an eligible ticket
When the student uploads "program.exe"
Then the system rejects the file
And the system displays "Only JPG, PNG, and PDF formats are allowed"
```

---

# 6. Non-Functional Requirements

**Important:** The original user-stories material explicitly defines the attachment restriction (NFR-03). The other measurable targets below are proposed project targets to satisfy the requirements-document format. The team should validate these targets and adjust them to match what can be demonstrated and tested.

| ID | Quality Attribute | Requirement | Verification | Priority |
|---|---|---|---|---|
| NFR-01 | Performance | Under a test load of 50 concurrent authenticated users, at least 95% of normal ticket-list, ticket-detail, and tracking API requests should complete in less than 2 seconds, excluding external email-provider delays. | Load/API response-time test using a documented test dataset. | Should |
| NFR-02 | Security | All protected API operations must enforce authentication and the user's role/permission on the server. 100% of tested unauthorized role-access attempts must be rejected. | Automated authorization tests for Student, Staff, and Admin roles. | Must |
| NFR-03 | File Upload Safety | Uploaded attachments must be restricted to JPG, PNG, or PDF and must not exceed 5 MB per file. | Tests for each allowed type, a disallowed type, and files below/above the size limit. | Should |
| NFR-04 | Reliability and Data Integrity | A successful ticket creation or status update must persist its corresponding ticket data and history record together; if the database operation fails, the operation must not leave a partially updated ticket. | Integration tests that verify successful persistence and transaction-failure behavior. | Must |

## 6.1 Additional Quality Expectations

- **Usability:** Forms should show clear validation messages next to or near the relevant input.
- **Accessibility:** Interactive controls should have meaningful labels, and images should have appropriate alternative text where relevant.
- **Maintainability:** Backend features should remain separated into modules, controllers, services, DTOs, and database models where appropriate.
- **Compatibility:** The web interface should remain usable on common desktop and mobile screen widths.
- **Localization:** Where Arabic and English interfaces are provided, text direction should be correct for each language (RTL for Arabic and LTR for English).
- **Privacy:** A Student must only be able to access their own private ticket information through authenticated endpoints.

---

# 7. MVP Scope

The MVP should demonstrate a complete, reliable ticket-handling workflow rather than attempting to deliver every optional feature at once.

## 7.1 Proposed MVP Demonstration

1. A user signs in and is directed to the correct role-based area.
2. A Student submits a ticket with valid required information.
3. The system creates the ticket, stores it, and returns a unique tracking code.
4. Staff opens the dashboard and finds the ticket.
5. Staff filters tickets by category and opens the ticket details.
6. Staff changes the ticket from OPEN to IN_PROGRESS.
7. Staff resolves the ticket from IN_PROGRESS with a non-empty resolution comment.
8. The system records the status history.
9. The Student tracks the ticket and sees its latest status and resolution comment.
10. Unauthorized users are prevented from accessing restricted pages and API operations.

## 7.2 MVP Story Selection

The original backlog marks US-01 through US-05 as Must. However, US-01 and US-03 contain AI-dependent behavior that has been excluded from the approved scope. The proposed demonstrable ticket-management MVP therefore focuses on:

- **US-02:** Submit a ticket (using a normal validated form rather than AI extraction).
- **US-04:** Staff dashboard and category filtering.
- **US-05:** Ticket status updates and resolution comments.
- **NFR-02:** Server-side authentication and authorization.
- **NFR-04:** Consistent persistence of ticket data and history.

US-01 and US-03 require revised, approved non-AI acceptance criteria before they can be counted as completed Must stories. US-06 to US-12 remain valuable follow-up features according to their original priorities; some are already implemented in the current project.

---

# 8. Business Rules and Constraints

## 8.1 Ticket Rules

- Every successfully created ticket must have a unique tracking code.
- A ticket belongs to the Student who created it.
- Students must not view or modify another Student's private tickets.
- A ticket's status must follow the defined transition workflow.
- A ticket cannot be resolved without a non-empty resolution comment.
- Status changes must be recorded in the ticket history.
- Resolved and rejected tickets cannot be moved to another status under the current workflow.

## 8.2 Staff and Admin Rules

- Only authenticated users may access protected application functions.
- Only Admin users may manage Staff accounts and Knowledge Base articles.
- Staff actions must be checked against the permissions assigned to that Staff account.
- Deactivating a Staff account must prevent future login without deleting historical ticket records.

## 8.3 Attachment Rules

- **Allowed formats:** JPG, PNG, PDF.
- **Maximum file size:** 5 MB per file.
- Unsupported formats and oversized files must be rejected.

## 8.4 Payment Verification Constraint

The original payment-verification story assumes a trusted financial database or payment-provider integration. The system must not mark a transaction as externally verified unless the verification source actually confirms it. If the external integration is unavailable, the user interface and documentation must describe the process as manual review.

---

# 9. Assumptions, Dependencies, and Open Questions

The following points must be confirmed by the project team or stakeholder. They are intentionally listed rather than silently treated as settled facts.

1. **US-01 and US-03:** What non-AI behavior replaces regulation Q&A and automatic ticket classification in the approved scope?
2. **Student-facing Knowledge Base:** Should Students browse/search Knowledge Base articles directly, or is article management for administrators only in this release?
3. **US-08 payment verification:** Is there an available university financial database or payment-provider API? If not, should verification remain manual?
4. **Attachment storage:** Should uploaded files be stored on the application server or in an approved external storage service?
5. **Tracking-code retention:** Should resolved tickets remain trackable indefinitely, or should an expiry period be applied?
6. **Staff login:** Will Staff use manually generated credentials or official university Single Sign-On (SSO)?
7. **Staff permissions:** Are the current permission areas (view tickets, filter tickets, update status, resolve tickets, verify payments) the final permission set?
8. **Email delivery:** Which SMTP/email provider and sender address will be used in the deployed environment?
9. **Performance targets:** Are the proposed load and response-time targets in NFR-01 suitable for the expected deployment environment?
10. **Availability target:** What uptime target and support hours are expected after deployment?

---

# 10. Out of Scope for the Current Approved Release

Unless the team formally approves a change, the following are not included in the current approved scope:

- AI-based regulation answering.
- AI-based ticket classification.
- Automatic verification against an external financial system when no real integration is available.
- Automatic suspension of a Student account after a suspected forged or reused payment receipt.
- Single Sign-On unless an identity provider and integration are provided.
- Any unapproved status transition such as reopening a resolved or rejected ticket.

---

# 11. Definition of Done

A user story is considered complete when:

- Its acceptance criteria have been implemented.
- Relevant positive and negative test cases pass.
- Input validation and error handling are implemented.
- Authentication and authorization rules are enforced where required.
- The feature has been reviewed by at least one teammate.
- The change has been merged through the team's agreed pull-request workflow.
- The corresponding user-story ID and priority are recorded consistently in this document and the GitHub backlog.
- Any external dependency or limitation is documented honestly.

---

# 12. Document and Backlog Consistency Checklist

Before submitting this document, the team should verify:

- [ ] All 12 user-story IDs match the GitHub Issues exactly.
- [ ] User-story titles, role names, descriptions, and MoSCoW priorities match the agreed backlog.
- [ ] Every user story includes a user benefit ("so that").
- [ ] The top-priority stories have concrete, testable Gherkin scenarios.
- [ ] Failure and validation scenarios are included.
- [ ] At least four measurable NFRs have been reviewed and accepted by the team.
- [ ] MVP scope is realistic and does not silently include excluded functionality.
- [ ] US-01 and US-03 have an agreed scope decision and replacement criteria if AI remains excluded.
- [ ] The payment-verification dependency is clear.
- [ ] The project board and this file use the same IDs and priorities.
- [ ] The file is saved as `docs/requirements.md`.
- [ ] The document is committed on a feature branch and merged through a reviewed pull request.

---

# 13. Technology Context (Implementation Reference)

The current project implementation uses the following technologies:

| Component | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | NestJS and TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT-based authentication with role/permission guards |
| API Style | REST API under the `/api` prefix |
| Testing | Vitest for automated tests |

This section records the current implementation context. It is not a substitute for the functional and non-functional requirements above.

---

**Student Affairs Management System | Requirements Document**