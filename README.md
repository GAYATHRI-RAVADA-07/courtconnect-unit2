![CourtConnect Banner](assets/courtconnect-banner.png)


![Java](https://img.shields.io/badge/Java-21-orange)
![Spring_Boot](https://img.shields.io/badge/Spring_Boot-4.2.0-6DB33F)
![React](https://img.shields.io/badge/React-19-61DAFB)
![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E)

## About the Project

CourtConnect is a full-stack recreational sports application designed to make it easier for people to find players, discover sports facilities, and organize games in their communities. The idea originated from the challenge of finding people to play sports with and locating available courts after moving to a new place. CourtConnect addresses this problem by providing a centralized platform where players can explore courts, create and join matches, and manage their profiles. It also provides Facility Managers with tools to manage sports courts and their availability. Built with React, Java, Spring Boot, and MySQL, this project demonstrates full-stack development skills through a practical, community-focused application.

## Technology Stack

CourtConnect is built using a full-stack architecture with the following technologies:

| Layer | Technologies |
|---|---|
| Frontend | React 19, JavaScript, React Router |
| Frontend Tooling | Vite, ESLint |
| Backend | Java 21, Spring Boot 4.2 |
| API Development | Spring WebMVC |
| Data Persistence | Spring Data JPA, Hibernate |
| Database | MySQL |
| Validation | Spring Boot Validation |
| Build Tool | Maven |

## Application Architecture

CourtConnect follows a layered backend architecture that separates responsibilities and makes the application easier to maintain and extend.

### Backend Architecture

| Layer | Responsibility |
|---|---|
| Controllers | Handle incoming HTTP requests and REST API endpoints. |
| Services | Implement business logic and application workflows. |
| Repositories | Manage database operations using Spring Data JPA. |
| Models | Represent application entities and domain data. |
| Exceptions | Handle application errors and provide consistent error responses. |

### Frontend Architecture

The React frontend uses reusable components and React Router for application navigation. It communicates with the Spring Boot backend through REST APIs.

### Application Flow

```text
React Frontend
      |
      | HTTP Requests (REST API)
      v
Spring Boot Controllers
      |
      v
Service Layer
      |
      v
Repository Layer
      |
      v
MySQL Database
```

## Key Features

### Player Features

- **Browse Courts:** Explore available sports courts and view facility information.
- **Create Matches:** Organize recreational games by selecting a court, sport, date, and time.
- **Join Matches:** Find upcoming games and join matches that have available participation.
- **Manage Participation:** Join or leave matches and view participation information.
- **Manage Profile:** Update personal information, skill level, contact details, and profile description.

### Facility Manager Features

- **Court Management:** Add and manage sports courts and their information.
- **Operating Hours:** Configure operating hours for managed courts.
- **Availability Management:** Manage court availability for specific dates and time slots.
- **Dashboard:** Access court management functionality through a dedicated Facility Manager dashboard.

### Match Management

- **Automatic Organizer Participation:** Match creators are automatically added as participants and designated as organizers.
- **Sport Compatibility:** Players can only join matches that match the sport associated with their player profile.
- **Match Cancellation:** Matches can be cancelled by updating their status rather than permanently deleting them.
- **Match Validation:** Backend validation helps prevent duplicate participation, invalid participation status changes, and conflicting match schedules.

## Application Screenshots

### Home Page
![CourtConnect Home Page](screenshots/Home.png)

### Matches
![Matches](screenshots/Matches.png)

### Courts
![Courts](screenshots/Courts.png)

### Player Profile
![Player Profile](screenshots/Playerprofile.png)

### Facility Manager Dashboard
![Facility Manager Dashboard](screenshots/DashboardFM.png)

### Facility Manager Matches
![Facility Manager Matches](screenshots/MatchesFacilityManager.png)

### Facility Manager Profile
![Facility Manager Profile](screenshots/FacilityManagerProfile.png)

### About Page
![About CourtConnect](screenshots/About.png)

## Installation and Setup

Follow these steps to run CourtConnect locally.

### Prerequisites

Make sure the following tools are installed:

- Java 21
- Node.js and npm
- MySQL
- Git


### 1. Clone the Repository

```bash
git clone https://github.com/GAYATHRI-RAVADA-07/courtconnect-unit2.git
cd courtconnect-unit2
```


### 2. Backend Setup

**Step 1: Create the MySQL Database**

Start MySQL and create a database named `courtconnect`:

```sql
CREATE DATABASE courtconnect;
```

**Step 2: Configure Environment Variables**

Inside the `backend` directory, create a file named `.env` with the following configuration:

```properties
DB_URL=jdbc:mysql://localhost:3306/courtconnect
DB_USERNAME=your_mysql_username
DB_PASSWORD=your_mysql_password
```

Replace the username and password with your local MySQL credentials.

**Note:** The `.env` file contains database credentials and should never be committed to Git.

**Step 3: Run the Spring Boot Application**

Navigate to the backend directory:

```bash
cd backend
```

Run the application using the Maven Wrapper:

```bash
./mvnw spring-boot:run
```

The backend will start at:

`http://localhost:8080`

### 3. Frontend Setup

**Step 1: Navigate to the Frontend Directory**

Open a new terminal window (keep the backend running in the first terminal) and navigate to the frontend directory:

```bash
cd frontend
```

**Step 2: Install Dependencies**

```bash
npm install
```

**Step 3: Start the React Development Server**

```bash
npm run dev
```

The frontend will be available at:

`http://localhost:5173`

Open the URL in your browser to access CourtConnect.

## API Endpoints

CourtConnect provides RESTful APIs through its Spring Boot backend. The following endpoints support the application's core functionality.

**Base URL:** `http://localhost:8080`

### User Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/users` | Create a user |
| GET | `/api/users` | Retrieve all users |
| GET | `/api/users/{id}` | Retrieve a user by ID |
| PUT | `/api/users/{id}` | Update a user |
| DELETE | `/api/users/{id}` | Delete a user |

### Player Profile Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/player-profiles` | Create a player profile |
| GET | `/api/player-profiles` | Retrieve all player profiles |
| GET | `/api/player-profiles/{id}` | Retrieve a profile by ID |
| GET | `/api/player-profiles/user/{userId}` | Retrieve a profile by user ID |
| PUT | `/api/player-profiles/{id}` | Update a player profile |
| DELETE | `/api/player-profiles/{id}` | Delete a player profile |

### Facility Manager Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/facility-manager-profiles` | Create a facility manager profile |
| GET | `/api/facility-manager-profiles` | Retrieve all facility manager profiles |
| GET | `/api/facility-manager-profiles/user/{userId}` | Retrieve a profile by user ID |
| PUT | `/api/facility-manager-profiles/{id}` | Update a facility manager profile |
| DELETE | `/api/facility-manager-profiles/{id}` | Delete a facility manager profile |

### Court Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/courts` | Create a court |
| GET | `/api/courts` | Retrieve all courts |
| GET | `/api/courts/{id}` | Retrieve a court by ID |
| GET | `/api/courts/manager/{managerId}` | Retrieve courts by manager |
| PUT | `/api/courts/{id}` | Update a court |
| DELETE | `/api/courts/{id}` | Delete a court |

### Court Operating Hours

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/court-operating-hours` | Create operating hours |
| GET | `/api/court-operating-hours` | Retrieve all operating hours |
| GET | `/api/court-operating-hours/{id}` | Retrieve operating hours by ID |
| GET | `/api/court-operating-hours/court/{courtId}` | Retrieve operating hours for a court |
| PUT | `/api/court-operating-hours/{id}` | Update operating hours |
| DELETE | `/api/court-operating-hours/{id}` | Delete operating hours |

### Court Availability

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/court-availabilities` | Create an availability slot |
| GET | `/api/court-availabilities` | Retrieve availability slots |
| GET | `/api/court-availabilities/{id}` | Retrieve an availability slot by ID |
| PUT | `/api/court-availabilities/{id}` | Update an availability slot |
| DELETE | `/api/court-availabilities/{id}` | Delete an availability slot |

### Match Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/matches` | Create a match |
| GET | `/api/matches` | Retrieve matches |
| GET | `/api/matches/search` | Search matches |
| GET | `/api/matches/{id}` | Retrieve a match by ID |
| PUT | `/api/matches/{id}` | Update a match |
| DELETE | `/api/matches/{id}` | Delete a match |

### Match Participation

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/match-participations/join` | Join a match |
| DELETE | `/api/match-participations/leave` | Leave a match |
| GET | `/api/match-participations` | Retrieve match participations |
| GET | `/api/match-participations/{id}` | Retrieve a participation by ID |

## Project Structure

CourtConnect is organized into separate frontend and backend applications to maintain a clear separation of responsibilities.

```text
courtconnect-unit2/
│
├── backend/
│   ├── src/main/java/com/courtconnect/backend/
│   │   ├── controller/       # REST API controllers
│   │   ├── service/          # Business logic
│   │   ├── repository/       # Database operations
│   │   ├── model/            # Domain entities and models
│   │   └── exception/        # Exception handling
│   ├── src/main/resources/
│   ├── .gitignore   
│   ├── pom.xml
│   └── mvnw
│
├── frontend/
│   ├── src/
│   │   ├── assets/           # Static assets
│   │   ├── components/       # Reusable React components
│   │   └── pages/            # Application pages
│   │       └── facility-manager/
│   ├── public/
│   └── package.json
│
├── screenshots/              # Application screenshots
└── README.md
```

## Testing

The backend includes a basic Spring Boot context-loading test using JUnit 5.

The test verifies that the application context starts successfully.

To run the backend tests:

```bash
cd backend
./mvnw test
```

Additional controller, service-layer, and frontend tests can be added as the application evolves.

## Future Enhancements

The following enhancements could further improve CourtConnect's functionality and user experience:

- **User Authentication and Authorization:** Implement secure login, registration, and role-based access control for Players and Facility Managers.
- **Advanced Match Discovery:** Add filters for sport, skill level, location, date, and availability.
- **Interactive Maps:** Integrate map services to help users discover nearby sports facilities.
- **Notifications:** Notify players about match updates, participation changes, and upcoming games.
- **Enhanced Availability Management:** Improve court scheduling with more advanced booking and conflict-detection capabilities.
- **Automated Testing:** Expand backend test coverage and introduce frontend component and integration tests.
- **Deployment:** Deploy the frontend, backend, and database to cloud hosting platforms to make CourtConnect accessible online.

