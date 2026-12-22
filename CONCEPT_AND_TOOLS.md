# 1. Project Concept

**Project Name: College Student Affairs Management System**

## Problem

College students often face difficulties when contacting the Student Affairs department, submitting service requests, following up on their status, and understanding the requirements of different university services.

Managing these requests manually can also create challenges for Student Affairs staff, such as organizing student tickets, tracking their progress, verifying payment receipts, and managing workloads efficiently.

## Solution

The College Student Affairs Management System is a web-based platform designed to centralize communication and service management between students, Student Affairs staff, and administrators.

The system provides an organized ticket-management process, allowing students to submit requests, attach supporting documents, and track their progress. It also helps staff manage incoming tickets, verify payment information, and resolve student issues efficiently.

The system includes an AI Agent to support intelligent operations, such as processing university information and assisting with the extraction of relevant details from payment receipts.

### The system allows students to:

- Create service tickets and submit their requests.
- Receive a unique tracking code for each submitted ticket.
- Track their tickets and monitor their current status.
- View ticket details, comments, and resolution information.
- Upload supporting documents and payment receipts.
- Receive email notifications when their tickets are resolved.
- Access relevant knowledge base articles and university regulations.

### The system allows Student Affairs staff to:

- View submitted tickets through a dedicated dashboard.
- Filter tickets by category.
- Access ticket details and uploaded attachments.
- Update ticket statuses according to the defined workflow.
- Add comments and resolution information.
- Review payment receipts and verify transaction information.
- Request additional clarification from students when needed.

### The AI Agent supports the system by:

- Processing university-related information to support accurate responses.
- Helping extract transaction IDs and other relevant information from payment receipts.
- Supporting intelligent processing tasks where AI capabilities are required.

### Administrators can:

- Manage Knowledge Base articles and university regulations.
- Create, update, activate, and deactivate Staff accounts.
- Assign and manage Staff permissions.
- Monitor ticket statistics and system performance.
- Generate monthly performance reports.
- Export report data as CSV files.

## Target Audience

The main target users of the system are:

1. **Students:** To submit service requests, upload supporting documents, track tickets, and receive updates.
2. **Student Affairs Staff:** To organize incoming requests, manage ticket statuses, verify payment information, and resolve student issues.
3. **Administrators:** To manage staff accounts, permissions, knowledge base content, and system performance reports.

---

# 2. Main System Features

The system provides the following main features:

- User authentication and role-based access control.
- Student, Staff, and Admin dashboards.
- Student ticket creation and submission.
- Unique ticket tracking code generation.
- Ticket tracking and status monitoring.
- Ticket categorization and filtering.
- Ticket status management and resolution.
- Ticket comments and status history tracking.
- Supporting document and payment receipt uploads.
- AI-assisted processing and information extraction.
- Payment transaction verification.
- Email notifications for ticket resolution.
- Knowledge Base and university regulations management.
- Staff account and permission management.
- Monthly performance reports.
- CSV report export.

---

# 3. Tools and Technologies

## 3.1 Design and Documentation Tools

- **Figma:** Used to design the user interfaces, create UI/UX prototypes, and prepare the system's visual layouts.
- **PlantUML:** Used to create UML diagrams, including the Class Diagram, to represent the system's structure and relationships.
- **GitHub:** Used for source-code management, version control, project documentation, issue tracking, and team collaboration.
- **PyCharm:** Used as the primary development environment for working with project code.

## 3.2 Technology Stack

### Frontend Technologies

- **HTML5:** Used to structure the system's web pages and user interfaces.
- **CSS3:** Used to style the application, create layouts, and provide a responsive user experience.
- **JavaScript (Vanilla JS):** Used to implement frontend interactions, handle user events, communicate with backend APIs, and dynamically update page content.

### Backend Technologies

- **Node.js:** Provides the JavaScript runtime environment for the backend application.
- **NestJS:** Used with TypeScript to build the backend architecture, REST APIs, controllers, services, and application modules.
- **TypeScript:** Used to develop structured and maintainable backend code with static typing.
- **Prisma ORM:** Used to communicate with the database, define data models, and perform database operations.

### Database

- **PostgreSQL:** Used as the relational database management system to store and manage users, student profiles, tickets, ticket history, comments, notifications, staff permissions, and other system data.

### AI Agent Technologies

- **Python:** Used to develop the AI Agent and its intelligent processing capabilities.
- **FastAPI:** Used to expose the AI Agent functionality through HTTP endpoints.
- **ChromaDB:** Used as a vector database to store and retrieve relevant knowledge base information for AI-powered retrieval tasks.

### Authentication and Security

- **JSON Web Tokens (JWT):** Used to authenticate users and maintain secure sessions.
- **Role-Based Access Control (RBAC):** Used to restrict system functionality according to user roles and assigned permissions.
- **NestJS Guards:** Used to protect backend routes and enforce authentication and authorization rules.

### Testing Tools

- **Vitest:** Used to execute automated tests and verify backend business logic.
- **Supertest:** Used to test HTTP endpoints and API behavior where applicable.

---

## 4. System Architecture Overview

The system consists of three main layers:

1. **Frontend Layer:** Provides the user interface through HTML, CSS, and JavaScript.
2. **Backend Layer:** Handles authentication, business logic, ticket management, permissions, and communication with the database through NestJS.
3. **AI Agent Layer:** Provides AI-related processing capabilities through a separate Python and FastAPI application.

The backend communicates with PostgreSQL through Prisma ORM. The AI Agent operates as a separate service and communicates with the main application through API requests when its functionality is needed.