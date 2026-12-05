# WorkFolks

A role-based Employee Management System built using **Java 21, Spring Boot, MySQL, Spring Security, HTML, CSS and JavaScript**.

WorkFolks is designed to simplify employee management through separate dashboards for Admin, Manager and Developer roles. It provides centralized administration, manager-specific employee management, developer self-service functionality, login activity monitoring and public website statistics.

**Live Website:** https://workfolks.onrender.com

**GitHub Repository:** https://github.com/kanojiyaamanarjunprasad/WorkFolks

---

## 1. Project Overview

WorkFolks is a web-based Employee Management System that provides different levels of access according to user roles.

The application follows a layered architecture using Spring Boot and a MySQL-compatible relational database for backend development and database management, with HTML, CSS and JavaScript for the frontend.

### Main Objectives

- Centralized employee administration.
- Role-based authentication and authorization.
- Independent employee management for each Manager.
- Developer self-service dashboard.
- Employee information management.
- Login activity monitoring.
- Public website statistics.
- Secure management of user accounts.

---

## 2. Key Features

### Admin Dashboard
- Create and manage Manager accounts.
- Create and manage Developer accounts.
- Manage login accounts.
- Add and manage employee records.
- Assign employees to Managers.
- View employee and user statistics.
- Monitor login activities.
- View application statistics.

### Manager Dashboard
- Independent Manager dashboard.
- View assigned employees.
- Add new employees.
- Update employee information.
- Delete employee records.
- View employee statistics.
- View and manage profile information.
- Access only employees assigned to the logged-in Manager.

### Developer Dashboard
- Dashboard overview.
- My Profile.
- My Salary.
- My Performance.
- My Team (Developers).
- Company Info.
- Logout.

### Public Website
- WorkFolks homepage.
- Public organization statistics.
- Total employee count.
- Total developer count.
- Total manager count.
- Website visit tracking.
- Visitor statistics.

---

## 3. Technology Stack

| Category | Technologies |
|---|---|
| Programming Language | Java 21 |
| Backend Framework | Spring Boot 4.1.2 |
| Database | MySQL (Local Development), TiDB Cloud Starter (Production) |
| ORM | Spring Data JPA / Hibernate |
| Security | Spring Security |
| Backend API | Spring MVC / REST |
| Frontend | HTML5, CSS3, JavaScript |
| Template Engine | Thymeleaf |
| Build Tool | Maven |
| Version Control | Git and GitHub |
| Application Hosting | Render |
| Cloud Database Hosting | TiDB Cloud Starter |
| Development Environment | Visual Studio Code |

---

## 4. System Role Hierarchy

WorkFolks follows a three-level role-based access hierarchy.

```text
                    WORKFOLKS
                        |
                 ADMINISTRATOR
                        |
             +----------+----------+
             |                     |
          MANAGER 1             MANAGER 2
             |                     |
       +-----+-----+         +-----+-----+
       |     |     |         |     |     |
      Dev   Dev   Dev       Dev   Dev   Dev
       1     2     3         4     5     6
```

### Role Responsibilities

#### 1. Admin

The Admin has centralized administrative control over the application.

Responsibilities:

- Access the Admin Dashboard.
- Create and manage Manager accounts.
- Create and manage Developer accounts.
- Manage login accounts.
- Add and manage employees.
- Assign employees to Managers.
- View employee and user statistics.
- Monitor login activity.
- View application statistics.

#### 2. Manager

Each Manager has an independent dashboard and access to their assigned employees.

Responsibilities:

- Access the Manager Dashboard.
- View assigned employees.
- Add new employees.
- Update employee information.
- Delete employees.
- View dashboard statistics.
- Manage their own profile.

**Manager Isolation:** One Manager cannot access or modify another Manager's employees.

#### 3. Developer

Developers have access to their own dashboard and employee-related information.

Dashboard sections:

- Dashboard
- My Profile
- My Salary
- My Performance
- My Team (Developers)
- Company Info
- Logout

Developer accounts are linked to employee records. The application also supports existing Developer accounts alongside Employee login accounts for the developer-facing team functionality.

---

## 5. Application Workflow

### Overall Application Workflow

```mermaid
flowchart TD
    A([Start]) --> B[Open WorkFolks]
    B --> C[Login Page]
    C --> D{Authenticate User}
    D -->|Invalid| E[Show Login Error]
    E --> C
    D -->|Valid| F{Identify User Role}
    F -->|Admin| G[Admin Dashboard]
    F -->|Manager| H[Manager Dashboard]
    F -->|Developer / Employee| I[Developer Dashboard]
    G --> J[Manage Users and Employees]
    H --> K[Manage Assigned Employees]
    I --> L[Access Personal Dashboard]
    J --> M[(Database)]
    K --> M
    L --> M
```

### Admin Workflow

```mermaid
flowchart TD
    A[Admin Login] --> B[Admin Dashboard]
    B --> C[Manage Managers]
    B --> D[Manage Developer Accounts]
    B --> E[Manage Employees]
    B --> F[View Statistics]
    B --> G[Login Activity]
    C --> H[Create Manager Account]
    D --> I[Create Developer Account]
    E --> J[Add or Update Employee]
    J --> K[Assign Employee to Manager]
    H --> L[(Database)]
    I --> L
    K --> L
```

### Manager Workflow

```mermaid
flowchart TD
    A[Manager Login] --> B[Manager Dashboard]
    B --> C[View Statistics]
    B --> D[View Employees]
    B --> E[Add Employee]
    B --> F[Update Employee]
    B --> G[Delete Employee]
    B --> H[My Profile]
    E --> I[(Database)]
    F --> I
    G --> I
    D --> J[Show Only Assigned Employees]
```

### Developer Workflow

```mermaid
flowchart TD
    A[Developer Login] --> B[Developer Dashboard]
    B --> C[Dashboard Overview]
    B --> D[My Profile]
    B --> E[My Salary]
    B --> F[My Performance]
    B --> G[My Team]
    B --> H[Company Information]
```

---

## 6. System Architecture

WorkFolks uses a layered backend architecture.

```text
                 USER INTERFACE
                       |
             HTML + CSS + JavaScript
                       |
                  CONTROLLER
                       |
                    SERVICE
                       |
                  REPOSITORY
                       |
                    ENTITY
                       |
                 MYSQL-COMPATIBLE DB
```

### Backend Layers

| Layer | Responsibility |
|---|---|
| Controller | Handles HTTP requests and responses |
| Service | Contains application business logic |
| Repository | Communicates with the database |
| Entity | Represents database tables |
| DTO | Transfers structured data between application layers |
| Config | Manages security and application configuration |

### Architecture Explanation

1. **Controller Layer:** Receives requests from the frontend and processes API operations.
2. **Service Layer:** Implements business logic and application operations.
3. **Repository Layer:** Uses Spring Data JPA to interact with the database.
4. **Entity Layer:** Defines the database entities.
5. **DTO Layer:** Transfers structured data between components.
6. **Configuration Layer:** Handles authentication, security and application initialization.

---

## 7. Project Directory Structure

The following structure reflects the actual project files.

```text
WorkFolks/
│
├── .mvn/
│   └── wrapper/
│       └── maven-wrapper.properties
│
├── src/
│   │
│   ├── main/
│   │   │
│   │   ├── java/
│   │   │   └── com/aman/employeemanagementsystem/
│   │   │       │
│   │   │       ├── config/
│   │   │       │   ├── AdminAccountInitializer.java
│   │   │       │   ├── AdminPasswordReset.java
│   │   │       │   ├── AuthenticationConfig.java
│   │   │       │   ├── CustomAuthenticationFailureHandler.java
│   │   │       │   ├── CustomAuthenticationSuccessHandler.java
│   │   │       │   ├── PasswordConfig.java
│   │   │       │   └── SecurityConfig.java
│   │   │       │
│   │   │       ├── controller/
│   │   │       │   ├── AdminController.java
│   │   │       │   ├── DeveloperTeamController.java
│   │   │       │   ├── EmployeeController.java
│   │   │       │   ├── LoginActivityController.java
│   │   │       │   ├── LoginController.java
│   │   │       │   ├── PublicStatisticsController.java
│   │   │       │   └── WebsiteVisitController.java
│   │   │       │
│   │   │       ├── dto/
│   │   │       │   ├── EmployeeRequest.java
│   │   │       │   └── VisitorStatisticsDTO.java
│   │   │       │
│   │   │       ├── entity/
│   │   │       │   ├── AppUser.java
│   │   │       │   ├── Employee.java
│   │   │       │   ├── LoginActivity.java
│   │   │       │   └── WebsiteVisit.java
│   │   │       │
│   │   │       ├── repository/
│   │   │       │   ├── AppUserRepository.java
│   │   │       │   ├── EmployeeRepository.java
│   │   │       │   ├── LoginActivityRepository.java
│   │   │       │   └── WebsiteVisitRepository.java
│   │   │       │
│   │   │       ├── service/
│   │   │       │   ├── CustomUserDetailsService.java
│   │   │       │   ├── EmployeeService.java
│   │   │       │   ├── LoginActivityService.java
│   │   │       │   └── WebsiteVisitService.java
│   │   │       │
│   │   │       └── EmployeeManagementSystemApplication.java
│   │   │
│   │   └── resources/
│   │       │
│   │       ├── static/
│   │       │   ├── css/
│   │       │   │   ├── admin.css
│   │       │   │   ├── developer-dashboard.css
│   │       │   │   ├── public.css
│   │       │   │   └── style.css
│   │       │   │
│   │       │   ├── js/
│   │       │   │   ├── admin.js
│   │       │   │   ├── app.js
│   │       │   │   ├── developer.js
│   │       │   │   └── public.js
│   │       │   │
│   │       │   ├── images/
│   │       │   │   └── ems-logo.jpg
│   │       │   │
│   │       │   ├── admin.html
│   │       │   ├── developer.html
│   │       │   ├── index.html
│   │       │   └── manager.html
│   │       │
│   │       ├── templates/
│   │       │   └── login.html
│   │       │
│   │       └── application.properties
│   │
│   └── test/
│       └── java/
│           └── com/aman/employeemanagementsystem/
│               └── EmployeeManagementSystemApplicationTests.java
│
├── .gitattributes
├── .gitignore
├── Dockerfile
├── .dockerignore
├── README.md
├── HELP.md
├── mvnw
├── mvnw.cmd
└── pom.xml
```

### Important Project Files

| File | Purpose |
|---|---|
| EmployeeManagementSystemApplication.java | Main Spring Boot application entry point |
| SecurityConfig.java | Application security configuration |
| EmployeeController.java | Employee management APIs |
| AdminController.java | Admin management APIs |
| EmployeeService.java | Employee business logic |
| AppUser.java | Login account entity |
| Employee.java | Employee entity |
| application.properties | Database and application configuration |
| pom.xml | Maven dependencies and build configuration |
| README.md | Project documentation |

---

## 8. Database Configuration

WorkFolks uses a MySQL-compatible relational database.

- **Local Development:** MySQL Server
- **Production:** TiDB Cloud Starter

### Database Name

```sql
employee_management_system
```

### Create Database

For local MySQL development:

```sql
CREATE DATABASE employee_management_system;
```

### Database Configuration

The application uses environment variables for database connectivity.

```properties
spring.datasource.url=${DB_URL:jdbc:mysql://localhost:3306/employee_management_system}
spring.datasource.username=${DB_USERNAME:root}
spring.datasource.password=${DB_PASSWORD}
```

### Environment Variables

The application uses the following environment variables:

```text
DB_URL
DB_USERNAME
DB_PASSWORD
EMS_ADMIN_USERNAME
EMS_ADMIN_PASSWORD
EMS_ADMIN_RESET_PASSWORD
```

- `DB_URL`: Database JDBC connection URL.
- `DB_USERNAME`: Database username.
- `DB_PASSWORD`: Database password.
- `EMS_ADMIN_USERNAME`: Optional initial Admin username configuration.
- `EMS_ADMIN_PASSWORD`: Optional initial Admin password configuration.
- `EMS_ADMIN_RESET_PASSWORD`: Optional temporary Admin password reset configuration.

**Security Note:** Never commit actual database passwords or administrator credentials to GitHub. Configure production credentials through Render environment variables.

### Hibernate Configuration

```properties
spring.jpa.hibernate.ddl-auto=none
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
```

Since `ddl-auto=none` is configured, Hibernate does not automatically create or update database tables.

Ensure the required database schema and tables are available before running the application.

The main entity classes represent:

- `app_users`
- `employees`
- `login_activity`
- `website_visits`

---

## 9. Installation and Setup

### Prerequisites

Install the following software:

- Java JDK 21
- MySQL Server
- Git
- Maven (optional, because the project includes Maven Wrapper)
- Visual Studio Code (recommended)

### Step 1: Clone the Repository

```bash
git clone https://github.com/kanojiyaamanarjunprasad/WorkFolks.git
```

### Step 2: Navigate to the Project

```bash
cd WorkFolks
```

### Step 3: Create the Database

Open MySQL and execute:

```sql
CREATE DATABASE employee_management_system;
```

Make sure the required tables and schema are also available.

### Step 4: Configure Environment Variables

Set the required environment variables for database configuration.

For local MySQL development, configure:

- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`

The Admin-related environment variables are optional and depend on the application's Admin initialization configuration.

Never share or upload actual passwords.

### Step 5: Run the Application

Open PowerShell inside the cloned project directory and execute:

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/employee_management_system"
$env:DB_USERNAME = "root"

$securePassword = Read-Host "Enter MySQL root password" -AsSecureString

$env:DB_PASSWORD = [System.Net.NetworkCredential]::new("", $securePassword).Password

.\mvnw.cmd spring-boot:run
```

**Note:** Replace the database URL and username if your local MySQL configuration is different. Enter your actual database password when prompted.

### Step 6: Open the Application

Open your browser and visit:

```text
http://localhost:8080
```

---

## 10. Testing

The application has undergone manual functional testing.

### Admin Dashboard

| Test Case | Result |
|---|---|
| Admin Login | Pass |
| Create Manager | Pass |
| Create Developer | Pass |
| Assign Employee to Manager | Pass |
| Update Employee | Pass |
| Delete Employee | Pass |
| Login Activity | Pass |
| Employee Statistics | Pass |

**Result: 8/8 tests passed.**

### Manager Dashboard

| Test Case | Result |
|---|---|
| Manager Login | Pass |
| Dashboard Statistics | Pass |
| View Employees | Pass |
| Add Employee | Pass |
| Update Employee | Pass |
| Delete Employee | Pass |
| My Profile | Pass |
| Logout | Pass |
| Manager Isolation | Pass |

**Result: 9/9 tests passed.**

### Developer Dashboard

Developer login testing has passed. Remaining Developer Dashboard testing is in progress.

---

## 11. Security and Access Control

The application uses Spring Security for authentication and authorization.

Key security features:

- Role-based access control.
- Separate dashboards for different user roles.
- Manager-specific employee access.
- Password hashing and password encoding.
- Secure database credential configuration through environment variables.
- Protection of employee records according to Manager ownership.
- Login activity monitoring.

---

## 12. Future Enhancements

Potential future improvements:

- Employee attendance management.
- Leave management system.
- Email notifications.
- Employee document management.
- Advanced reporting and analytics.
- Payroll management.
- Automated testing.
- Performance optimization.

---

## 13. Author

**Project:** WorkFolks

**Developer:** Aman Kanojiya

**GitHub:** [kanojiyaamanarjunprasad](https://github.com/kanojiyaamanarjunprasad)

**Repository:** [WorkFolks](https://github.com/kanojiyaamanarjunprasad/WorkFolks)

**Live Website:** [https://workfolks.onrender.com](https://workfolks.onrender.com)

---

## License

This project is maintained as a software development project. Add a suitable open-source license before permitting others to reuse or redistribute the code.
