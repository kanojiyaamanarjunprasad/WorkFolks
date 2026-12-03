# WorkFolks

A role-based Employee Management System built using **Java, Spring Boot, MySQL, HTML, CSS and JavaScript**.

WorkFolks is designed to simplify employee management through separate dashboards for Admin, Manager and Developer roles. It provides centralized administration, manager-specific employee management and developer self-service functionality.

---

## 1. Project Overview

WorkFolks is a web-based Employee Management System that provides different levels of access according to user roles.

The application follows a layered architecture using Spring Boot and MySQL for backend development and database management, with HTML, CSS and JavaScript for the frontend.

### Main Objectives

- Centralized employee administration.
- Role-based authentication and authorization.
- Independent employee management for each Manager.
- Developer self-service dashboard.
- Employee information management.
- Login activity monitoring.
- Public website statistics.

---

## 2. Technology Stack

| Category | Technologies |
|---|---|
| Programming Language | Java |
| Backend Framework | Spring Boot |
| Database | MySQL |
| ORM | Spring Data JPA / Hibernate |
| Security | Spring Security |
| Frontend | HTML5, CSS3, JavaScript |
| Build Tool | Maven |
| Version Control | Git and GitHub |
| Development Environment | Visual Studio Code |

---

## 3. System Role Hierarchy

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
     +----+----+            +----+----+
     |    |    |            |    |    |
   Dev  Dev  Dev          Dev  Dev  Dev
     1    2    3            4    5    6
```

### Role Responsibilities

#### 1. Admin

The Admin has centralized administrative control over the application.

Responsibilities:

- Access the Admin Dashboard.
- Create and manage Manager accounts.
- Create and manage Developer accounts.
- Add and manage employees.
- Assign employees to Managers.
- View employee statistics.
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

**Important:** One Manager cannot access or modify another Manager's employees.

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

---

## 4. Application Workflow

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
    F -->|Developer| I[Developer Dashboard]
    G --> J[Manage Users and Employees]
    H --> K[Manage Assigned Employees]
    I --> L[Access Personal Dashboard]
    J --> M[(MySQL Database)]
    K --> M
    L --> M
```

### Admin Workflow

```mermaid
flowchart TD
    A[Admin Login] --> B[Admin Dashboard]
    B --> C[Manage Managers]
    B --> D[Manage Developers]
    B --> E[Manage Employees]
    B --> F[View Statistics]
    B --> G[Login Activity]
    C --> H[Create Manager Account]
    D --> I[Create Developer Account]
    E --> J[Add or Update Employee]
    J --> K[Assign Employee to Manager]
    H --> L[(MySQL Database)]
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
    E --> I[(MySQL Database)]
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

## 5. System Architecture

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
                MYSQL DB
```

### Backend Layers

| Layer | Responsibility |
|---|---|
| Controller | Handles HTTP requests and responses |
| Service | Contains application business logic |
| Repository | Communicates with the database |
| Entity | Represents database tables |
| DTO | Transfers data between application layers |
| Config | Manages security and application configuration |

### Architecture Explanation

1. **Controller Layer:** Receives requests from the frontend and processes API operations.
2. **Service Layer:** Implements business logic and application operations.
3. **Repository Layer:** Uses Spring Data JPA to interact with MySQL.
4. **Entity Layer:** Defines the database entities.
5. **DTO Layer:** Transfers structured data between components.
6. **Configuration Layer:** Handles authentication, security and application initialization.

---

## 6. Project Directory Structure

```text
WorkFolks/
│
├── .mvn/
│   └── wrapper/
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
│   │       │   ├── js/
│   │       │   ├── images/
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
│
├── .gitattributes
├── .gitignore
├── mvnw
├── mvnw.cmd
└── pom.xml
```

---

## 7. Database Configuration

WorkFolks uses MySQL as its relational database.

Database name:

```sql
employee_management_system
```

Create the database:

```sql
CREATE DATABASE employee_management_system;
```

Configure the database credentials using environment variables.

The application uses these properties:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/employee_management_system
spring.datasource.username=root
spring.datasource.password=${DB_PASSWORD}
```

Additional environment variables:

```text
DB_PASSWORD
EMS_ADMIN_USERNAME
EMS_ADMIN_PASSWORD
EMS_ADMIN_RESET_PASSWORD
```

**Security Note:** Never commit actual database passwords or administrator credentials to GitHub.

The application is configured with:

```properties
spring.jpa.hibernate.ddl-auto=none
```

Therefore, ensure the required database tables and schema are available before running the application.

---

## 8. Installation and Setup

### Prerequisites

Install the following:

- Java JDK
- MySQL Server
- Git
- Maven (optional, as the project includes Maven Wrapper)

### Step 1: Clone the Repository

```bash
git clone https://github.com/kanojiyaamanarjunprasad/WorkFolks.git
```

### Step 2: Navigate to the Project

```bash
cd WorkFolks
```

### Step 3: Create the Database

```sql
CREATE DATABASE employee_management_system;
```

### Step 4: Configure Environment Variables

The application requires the MySQL root password through the `DB_PASSWORD` environment variable.

The Admin account configuration uses:

```text
EMS_ADMIN_USERNAME
EMS_ADMIN_PASSWORD
EMS_ADMIN_RESET_PASSWORD
```

### Step 5: Run the Application

Open PowerShell and execute the following commands:

```powershell
cd "C:\Users\Aman\Downloads\employee-management-system\employee-management-system"

$securePassword = Read-Host "Enter MySQL root password" -AsSecureString

$env:DB_PASSWORD = [System.Net.NetworkCredential]::new("", $securePassword).Password

.\mvnw.cmd spring-boot:run
```

### Step 6: Open the Application

Open your browser and visit:

```text
http://localhost:8080
```

---

## 9. Testing

The application has undergone manual functional testing.

### Admin Dashboard

- Admin Login
- Create Manager
- Create Developer
- Assign Employee to Manager
- Update Employee
- Delete Employee
- Login Activity
- Employee Statistics

**Result:** 8/8 tests passed.

### Manager Dashboard

- Manager Login
- Dashboard Statistics
- View Employees
- Add Employee
- Update Employee
- Delete Employee
- My Profile
- Logout
- Manager Isolation

**Result:** 9/9 tests passed.

### Developer Dashboard

Developer dashboard testing is in progress.

---

## 10. Security and Access Control

The application uses Spring Security for authentication and authorization.

Key security considerations:

- Role-based access control.
- Separate dashboards for different user roles.
- Manager-specific employee access.
- Password configuration through environment variables.
- Database credentials kept outside source-controlled configuration.

---

## 11. Future Enhancements

Potential future improvements:

- Employee attendance management.
- Leave management system.
- Email notifications.
- Employee document management.
- Advanced reporting and analytics.
- Payroll management.
- Automated testing.
- Cloud deployment.

---

## 12. Author

**Project:** WorkFolks

**Developer:** Aman Kanojiya

**GitHub:** [kanojiyaamanarjunprasad](https://github.com/kanojiyaamanarjunprasad)

**Repository:** [WorkFolks](https://github.com/kanojiyaamanarjunprasad/WorkFolks)

---

## License

This project is maintained as a software development project. Add a suitable open-source license before permitting others to reuse or redistribute the code.