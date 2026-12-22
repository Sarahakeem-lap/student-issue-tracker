# Student Affairs Management System
# Frontend Documentation

## 1. Overview

The **Student Affairs Management System – Frontend** is a web-based user interface developed to provide students, staff members, and administrators with an organized platform for managing university services and student requests.

The frontend is divided into three main portals:

- **Admin Portal**
- **Staff Portal**
- **Student Portal**

Each portal provides a different set of pages and functionalities based on the user's role.

The application is developed using HTML5, CSS3, and Vanilla JavaScript. It communicates with the backend through REST APIs to retrieve, display, and manage application data.

---

# 2. Technologies and Tools

| Technology | Usage |
|---|---|
| HTML5 | Building the structure of web pages |
| CSS3 | Styling, layouts, and responsive interfaces |
| Vanilla JavaScript | Handling application logic and dynamic interactions |
| Fetch API | Sending HTTP requests to backend endpoints |
| Local Storage | Storing authentication tokens and client-side preferences |
| Font Awesome | Providing icons throughout the interfaces |
| Google Fonts | Loading fonts for English and Arabic interfaces |

### Frontend Development Approach

- The frontend uses plain HTML, CSS, and JavaScript.
- No React, Angular, or Vue framework is used.
- No Bootstrap or jQuery dependency is required.
- JavaScript files are separated according to application modules and responsibilities.
- CSS files are organized by interface to make styling easier to maintain.

---

# 3. Frontend Project Structure

```text
frontend/
│
├── index.html
├── login.html
├── ReadME
│
├── admin/
│   ├── dashboard.html
│   ├── knowledge-base.html
│   ├── article-form.html
│   ├── staff-management.html
│   ├── staff-form.html
│   ├── reports.html
│   └── settings.html
│
├── staff/
│   ├── dashboard.html
│   ├── allTickets.html
│   ├── myAssignedTickets.html
│   ├── ticketDetails.html
│   ├── needsClarification.html
│   ├── FinancialVerification.html
│   ├── studentRecords.html
│   ├── knowledgeBase.html
│   ├── notifications.html
│   └── settings.html
│
├── student/
│   ├── Dashboard.html
│   ├── createTicket.html
│   ├── myTicket.html
│   ├── ticketDetails.html
│   ├── trackTicket.html
│   ├── aiAssistant.html
│   ├── help.html
│   ├── contactSupport.html
│   ├── notification.html
│   └── profile.html
│
├── css/
│   ├── style.css
│   ├── login.css
│   ├── admin.css
│   ├── staff.css
│   └── student.css
│
├── js/
│   ├── main.js
│   ├── auth.js
│   │
│   ├── admin/
│   │   └── admin.js
│   │
│   ├── staff/
│   │   ├── api.js
│   │   ├── session.js
│   │   ├── tickets.js
│   │   ├── dashboard.js
│   │   ├── allTickets.js
│   │   ├── ticketDetails.js
│   │   ├── needsClarification.js
│   │   ├── financialVerification.js
│   │   ├── knowledgeBase.js
│   │   ├── studentRecords.js
│   │   ├── notifications.js
│   │   ├── settings.js
│   │   ├── lang.js
│   │   └── responsive.js
│   │
│   └── student/
│       ├── student.js
│       ├── studentApi.js
│       └── responsive.js
│
└── images/
    ├── index.jpg
    ├── AI Student.jpeg
    └── Student Affairs.png
```

---

# 4. Landing Page

### Files

- `index.html`
- `css/style.css`
- `js/main.js`

The landing page is the public entry point of the application.

### Main Sections

**1. Navigation Bar**
- Displays the application name and navigation links.
- Provides access to the Services and About sections.
- Includes a language-switching button.
- Provides a login button.

**2. Hero Section**
- Introduces the Student Affairs platform.
- Displays the main description of the system.
- Provides Get Started and Explore Services buttons.
- Includes a visual representation of the platform.

**3. Services Section**

Introduces the main services:

- Submitting student requests.
- Tracking request updates.
- Getting assistance through the AI Assistant.

**4. Footer**
- Displays application information and copyright text.

### Language Support

The landing page uses English and Arabic text stored in HTML `data-en` and `data-ar` attributes.

The JavaScript file `main.js` handles language switching and updates the displayed text.

---

# 5. Authentication and Login

### Files

- `login.html`
- `css/login.css`
- `js/auth.js`

The login page provides a shared authentication interface for Admin, Staff, and Student users.

### Main Features

- Email input.
- Password input.
- HTML form validation using input types and required attributes.
- Password autocomplete support.
- Login button.
- Error message display.
- English and Arabic language switching.

### Authentication Workflow

1. The user enters an email address and password.
2. JavaScript handles the form submission.
3. The frontend sends a login request to the backend.
4. The backend validates the credentials.
5. The frontend receives the authentication response.
6. The access token and relevant user information are stored in Local Storage.
7. The user is redirected to the appropriate dashboard according to their role.

### Role-Based Redirection

The login process supports three user roles:

- ADMIN
- STAFF
- STUDENT

Each role is redirected to its corresponding portal.

---

# 6. Admin Portal

The Admin Portal provides the interface for managing the system and monitoring its performance.

### Files

The Admin pages are located inside:

`admin/`

The styling is handled by:

`css/admin.css`

The JavaScript functionality is handled by:

`js/admin/admin.js`

### 6.1 Dashboard

**File:** `admin/dashboard.html`

The Admin Dashboard provides an overview of the system.

It includes:

- Welcome section.
- Administration tools.
- Knowledge Base shortcut.
- Staff Accounts shortcut.
- Performance Reports shortcut.
- Dashboard information and ticket summaries.

### 6.2 Knowledge Base Management

**File:** `admin/knowledge-base.html`

Allows administrators to manage knowledge base articles and university regulations.

Main operations:

- View existing articles.
- Add new articles.
- Edit existing articles.
- Delete articles.

### 6.3 Article Form

**File:** `admin/article-form.html`

Provides the form interface for creating and editing knowledge base articles.

It includes article information fields and form submission functionality.

### 6.4 Staff Management

**File:** `admin/staff-management.html`

Provides an interface for managing staff accounts.

Main operations:

- View staff accounts.
- Create staff accounts.
- Edit staff information.
- Activate and deactivate accounts.
- Manage staff permissions.

### 6.5 Staff Form

**File:** `admin/staff-form.html`

Provides the interface for creating and editing staff accounts.

It includes:

- Account information.
- Staff details.
- Staff permissions.

### 6.6 Performance Reports

**File:** `admin/reports.html`

Displays ticket performance reports.

Main features:

- Select a reporting month.
- Retrieve performance information.
- Display ticket statistics.
- Display ticket distribution by status.
- Export report data.

### 6.7 Settings

**File:** `admin/settings.html`

Provides the Admin settings interface.

### Admin JavaScript Responsibilities

`js/admin/admin.js` handles the Admin frontend functionality, including:

- API communication.
- Loading and displaying data.
- Knowledge Base operations.
- Staff account management.
- Performance report handling.
- Dashboard interactions.
- Form handling.
- Interface updates and notifications.

---

# 7. Staff Portal

The Staff Portal provides the interface for managing student tickets and handling student support operations.

### Files

Staff HTML pages are located inside:

`staff/`

The main stylesheet is:

`css/staff.css`

Staff JavaScript files are located inside:

`js/staff/`

## 7.1 Staff Pages

### Dashboard

**File:** `staff/dashboard.html`

Displays the Staff Dashboard and recent ticket information.

JavaScript:

`js/staff/dashboard.js`

### All Tickets

**File:** `staff/allTickets.html`

Displays available tickets and provides ticket-list functionality.

JavaScript:

`js/staff/allTickets.js`

### My Assigned Tickets

**File:** `staff/myAssignedTickets.html`

Provides access to tickets assigned to the current staff member.

### Ticket Details

**File:** `staff/ticketDetails.html`

Displays detailed information about a student ticket.

It includes:

- Student information.
- Complaint details.
- AI classification.
- Ticket activity.
- Status update interface.

JavaScript:

`js/staff/ticketDetails.js`

### Needs Clarification

**File:** `staff/needsClarification.html`

Displays tickets that require additional information or clarification.

JavaScript:

`js/staff/needsClarification.js`

### Financial Verification

**File:** `staff/FinancialVerification.html`

Provides an interface for reviewing financial transactions and verification information.

JavaScript:

`js/staff/financialVerification.js`

### Student Records

**File:** `staff/studentRecords.html`

Displays student-related records and previous tickets.

JavaScript:

`js/staff/studentRecords.js`

### Knowledge Base

**File:** `staff/knowledgeBase.html`

Provides access to knowledge base articles and university regulations.

JavaScript:

`js/staff/knowledgeBase.js`

### Notifications

**File:** `staff/notifications.html`

Displays notifications for staff users.

JavaScript:

`js/staff/notifications.js`

### Settings

**File:** `staff/settings.html`

Provides staff account settings and language preferences.

JavaScript:

`js/staff/settings.js`

## 7.2 Staff JavaScript Architecture

The Staff module separates functionality into multiple JavaScript files.

| File | Responsibility |
|---|---|
| `api.js` | Shared API communication |
| `session.js` | Staff session and authentication handling |
| `tickets.js` | Shared ticket-related functionality |
| `dashboard.js` | Dashboard functionality |
| `allTickets.js` | All tickets page |
| `ticketDetails.js` | Ticket details and actions |
| `needsClarification.js` | Clarification requests |
| `financialVerification.js` | Financial verification |
| `knowledgeBase.js` | Knowledge Base interface |
| `studentRecords.js` | Student records |
| `notifications.js` | Notifications |
| `settings.js` | Settings functionality |
| `lang.js` | Language-related functionality |
| `responsive.js` | Responsive navigation behavior |

This structure separates page-specific functionality from shared services.

---

# 8. Student Portal

The Student Portal allows students to submit requests, track tickets, access support information, and communicate with the AI Assistant.

### Files

Student HTML pages are located inside:

`student/`

The main stylesheet is:

`css/student.css`

Student JavaScript files are located inside:

`js/student/`

## 8.1 Student Pages

### Dashboard

**File:** `student/Dashboard.html`

The main student dashboard provides:

- Welcome section.
- Student Affairs AI Assistant shortcut.
- Quick actions.
- Ticket overview.
- Recent tickets.
- Latest updates.

### Create Ticket

**File:** `student/createTicket.html`

Allows students to submit new support requests.

The page includes:

- Request information.
- Supporting file upload interface.
- Submission functionality.
- Submission success interface.
- Guidance and tips for submitting requests.

### My Tickets

**File:** `student/myTicket.html`

Displays the student's submitted tickets.

### Ticket Details

**File:** `student/ticketDetails.html`

Displays detailed information about a selected ticket.

It includes:

- Request details.
- Staff response.
- Ticket progress.

### Track Ticket

**File:** `student/trackTicket.html`

Provides an interface for tracking ticket progress and status.

### AI Assistant

**File:** `student/aiAssistant.html`

Provides the Student Affairs AI Assistant interface.

Students can use the interface to ask questions and access assistance related to student affairs information and regulations.

### Help and Support

**File:** `student/help.html`

Provides help information and frequently asked questions.

It also provides access to the AI Assistant and support information.

### Contact Support

**File:** `student/contactSupport.html`

Displays support contact information, including:

- Email.
- Office hours.
- Expected response time.

### Notifications

**File:** `student/notification.html`

Displays student notifications.

### Profile

**File:** `student/profile.html`

Displays student profile information and notification preferences.

## 8.2 Student JavaScript Architecture

| File | Responsibility |
|---|---|
| `student.js` | Main Student Portal interactions and page functionality |
| `studentApi.js` | API communication and data operations |
| `responsive.js` | Responsive navigation behavior |

The Student module separates API-related operations from the main interface functionality.

---

# 9. API Integration

The frontend communicates with the backend through HTTP requests using the native JavaScript Fetch API.

### Backend API Base URL

```javascript
//http://localhost:3000/api
```

The frontend uses API integration to retrieve and update application data.

### Main Integration Areas

- User authentication.
- Dashboard information.
- Student tickets.
- Ticket details and statuses.
- Staff ticket management.
- Knowledge Base articles.
- Staff accounts and permissions.
- Performance reports.
- Notifications.
- User profile information.

### HTTP Methods

The frontend uses HTTP methods according to the operation being performed:

| Method | Purpose |
|---|---|
| GET | Retrieve data |
| POST | Submit or create data |
| PATCH / PUT | Update data |
| DELETE | Delete data |

### Example: Performance Reports

The Admin reports page retrieves performance information using a selected month.

Example endpoint:

```text
GET /api/reports/performance?month=2026-12
```

The selected month is passed as a query parameter.

The returned information is processed by JavaScript and displayed in the reports interface.

### Authentication

Protected API requests use the authentication token received during login.

The token is stored in Local Storage and included in the authorization header when required by the backend.

---

# 10. Responsive Web Design

The frontend includes responsive layouts to support desktop, tablet, and mobile screen sizes.

Responsive styling is implemented using CSS media queries.

### Admin Responsive Design

File:

`css/admin.css`

Main breakpoints:

| Breakpoint | Target |
|---|---|
| 1120px | Medium screens |
| 860px | Tablet layouts |
| 620px | Small mobile screens |

### Staff Responsive Design

File:

`css/staff.css`

Main breakpoints:

| Breakpoint | Target |
|---|---|
| 1120px | Medium screens |
| 860px | Tablet layouts |
| 620px | Mobile layouts |
| 400px | Very small mobile screens |

The Staff stylesheet also contains additional responsive sections for different page layouts.

### Student Responsive Design

File:

`css/student.css`

Main breakpoints:

| Breakpoint | Target |
|---|---|
| 1120px | Medium screens |
| 860px | Tablet layouts |
| 620px | Mobile layouts |

### Responsive Navigation

The Staff and Student portals use separate responsive JavaScript files:

- `js/staff/responsive.js`
- `js/student/responsive.js`

These files handle responsive navigation drawer behavior.

The responsive design aims to maintain:

- Usable navigation on small screens.
- Readable content.
- Adaptable layouts.
- Proper spacing.
- Accessible page controls.

---

# 11. Localization and Language Support

The frontend includes language-related functionality for English and Arabic interfaces.

### Landing Page

The landing page uses:

- `data-en`
- `data-ar`

These attributes store the English and Arabic text for supported elements.

The `main.js` file handles switching between the two languages.

### Staff Portal

The Staff Portal uses:

`js/staff/lang.js`

This file handles language-related functionality for Staff pages.

### Login Page

The login interface includes a language switcher and uses `auth.js` to handle the login-related interface behavior and translations.

### Right-to-Left Layout

Arabic interfaces require Right-to-Left (RTL) text direction.

The frontend supports Arabic text direction in the relevant interfaces.

---

# 12. Styling and User Interface

The frontend uses separate CSS files to organize the styling of different application areas.

| CSS File | Description |
|---|---|
| `style.css` | Landing page styling |
| `login.css` | Login page styling |
| `admin.css` | Admin Portal styling |
| `staff.css` | Staff Portal styling |
| `student.css` | Student Portal styling |

### UI Components and Styling

The stylesheets organize the appearance of:

- Navigation bars.
- Sidebars.
- Dashboard cards.
- Forms and input fields.
- Tables and ticket lists.
- Buttons.
- Status indicators.
- Notifications.
- Responsive navigation elements.

The application uses CSS transitions and visual interaction states where implemented.

---

# 13. External Resources

The frontend uses external resources for fonts and icons.

### Google Fonts

Used fonts include:

- Inter
- Cairo
- IBM Plex Sans Arabic

### Font Awesome

Font Awesome provides icons used in the different application interfaces.

The Staff and Student pages include Font Awesome CSS resources, while the login and Admin interfaces use their configured Font Awesome resources.

An internet connection may be required to load these external resources.

---

# 14. Running the Frontend

### Requirements

- A modern web browser.
- A local development server.
- The Student Affairs backend running locally for API-dependent functionality.

### Steps

**Step 1: Open the project**

Open the project folder in your preferred development environment.

**Step 2: Start the Backend**

Make sure the NestJS backend is running on:

```text
http://localhost:3000
```

**Step 3: Run the Frontend**

Open the `frontend` folder using a local development server.

For example, you can use the Live Server extension.

Open:

```text
frontend/index.html
```

**Step 4: Access the Application**

The landing page provides access to the login interface.

After successful authentication, users are redirected to the portal corresponding to their account role.

### Important Note

The frontend alone does not provide the complete application functionality.

The backend must be running and accessible for authentication, data retrieval, and other API-dependent operations.

---

# 15. Frontend Maintenance and Organization

The frontend follows a modular file organization approach.

- HTML files define the structure of each page.
- CSS files control page appearance and responsive behavior.
- JavaScript files handle interactions and application logic.
- API-related files handle communication with backend endpoints.
- Shared functionality is separated where appropriate.

When adding a new page:

1. Create the HTML file inside the correct user-role folder.
2. Link the appropriate CSS stylesheet.
3. Add the required JavaScript file.
4. Reuse existing shared functionality when appropriate.
5. Add responsive rules to the corresponding stylesheet.
6. Connect the page to the required backend endpoints if API data is needed.
7. Test the page on desktop, tablet, and mobile screens.

---

# 16. Frontend Summary

The Student Affairs Management System frontend provides three role-based interfaces:

| Portal | Main Responsibility |
|---|---|
| Admin | System management and performance monitoring |
| Staff | Student ticket handling and support operations |
| Student | Submitting and tracking requests and accessing student services |

The frontend is developed using HTML5, CSS3, and Vanilla JavaScript, with REST API integration, responsive layouts, and language-related functionality.

**Frontend Technologies:** HTML5, CSS3, Vanilla JavaScript

**Backend Communication:** Fetch API and REST APIs

**Design Approach:** Responsive and role-based interfaces