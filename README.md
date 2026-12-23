## KristalGuard – Military Asset & Logistics Management System

A full-stack web application designed to manage military assets, inventory, procurement, transfers, assignments and expenditures across multiple military bases through a centralized platform.

 ## Live Application

- Frontend: https://kristal-guard.vercel.app
- Backend API: https://kristalguard.onrender.com


## Project Overview

KristalGuard provides a centralized platform for managing military assets and logistics operations across multiple bases.

The application enables administrators, base commanders and logistics officers to manage inventory, monitor stock availability, record purchases, transfer assets between bases, assign assets to personnel and track expenditures.

It maintains stock movement records to provide better visibility into inventory changes and operational activities.

## Key Features

1. Authentication and Authorization
- Secure user authentication using JWT.
- HTTP-only cookies for authentication token storage.
- Role-based access control.
- Protected API endpoints.
- Administrative user management.

2. Base Management
- Create, view, update and delete military bases.
- Maintain base-specific inventory.
- Associate users with their respective bases.

3. Asset Management
- Register and manage assets.
- Maintain unique asset codes.
- Categorize assets.
- Track asset information.

4. Inventory Management
- Maintain inventory separately for each base.
- Track available and assigned quantities.
- Prevent operations that exceed available stock.

5. Purchase Management
- Record asset purchases.
- Maintain supplier information.
- Track purchase quantities and costs.
- Generate stock movement records for purchases.

6. Transfer Management
- Transfer assets between military bases.
- Validate source inventory availability.
- Automatically update source and destination inventory.
- Maintain transfer reference numbers and transaction records.

7. Assignment Management
- Assign assets to personnel.
- Track assigned quantities.
- Record assignment purposes and dates.
- Support asset returns and partial returns.

8. Expenditure Management
- Record asset expenditures.
- Track expenditure reasons and quantities.
- Update inventory automatically.
- Maintain expenditure history.

9. Dashboard and Reporting
- Display inventory and operational statistics.
- Monitor stock distribution.
- View recent activities.
- Filter dashboard information using available filters.

10. Stock Movement Tracking
- Maintain a centralized record of inventory movements.
- Track purchases, transfers, assignments, returns and expenditures.
- Record transaction references and movement dates.

## Technology Stack

  Technology   Purpose 

  React.js     Frontend user interface  
  Vite         Frontend development and build tooling  
  JavaScript   Application logic  
  Tailwind CSS & CSS   Interface styling  
  Node.js      Backend runtime 
  Express.js   REST API development 
  PostgreSQL   Relational database 
  Prisma ORM   Database access and schema management  
  Zod          Request validation  
  JWT          Authentication  
  bcryptjs     Password hashing  
  Helmet       HTTP security headers  
  Morgan       HTTP request logging  
  Git and GitHub   Version control  
  Vercel       Frontend deployment  
  Render       Backend deployment  
  Aiven        Managed PostgreSQL hosting 


## System Architecture

KristalGuard follows a client-server architecture.

1. The React frontend provides the user interface.
2. The frontend communicates with the Express backend through REST APIs.
3. Authentication is handled using JWT stored in HTTP-only cookies.
4. Express middleware verifies authentication and user permissions.
5. Controllers execute application business logic.
6. Prisma ORM communicates with the PostgreSQL database.
7. Database transactions help maintain consistency during inventory operations.

Architecture Flow

```text
             USER
               |
               v
       React Frontend
          (Vite)
               |
               v
       REST API Requests
               |
               v
       Node.js + Express
               |
       -----------------
       |       |       |
       v       v       v
     Auth    RBAC   Validation
       |       |       |
       -----------------
               |
               v
         Controllers
               |
               v
           Prisma ORM
               |
               v
          PostgreSQL
```

### User Roles

### ADMIN
- Manage military bases.
- Manage assets.
- Manage users.
- Access inventory across bases.
- Manage purchases, transfers, assignments and expenditures.
- View dashboard and stock movement information.

### BASE_COMMANDER
- Access information related to the assigned base.
- Monitor base inventory.
- Initiate transfers from the assigned base.
- Create and manage assignments.
- Record expenditures.

### LOGISTICS_OFFICER
- Access permitted inventory and logistics information.
- Initiate transfers from the assigned base.
- View relevant transfer information.

Permissions are enforced through backend role-based authorization middleware.

## Database Design

The application uses PostgreSQL as its relational database.

Prisma ORM manages database models, relationships and migrations.

Major database entities include:

- User
- Base
- Asset
- Inventory
- Purchase
- Transfer
- Assignment
- Expenditure
- StockMovement

Inventory records are associated with a base and an asset. A unique combination of base and asset ensures that inventory is maintained separately for each base.

StockMovement provides a historical record of inventory-related transactions.

## Security and Validation

The application implements several security and data-integrity measures:

- JWT-based authentication.
- HTTP-only authentication cookies.
- Password hashing using bcryptjs.
- Role-based authorization middleware.
- Input validation using Zod.
- Secure HTTP headers using Helmet.
- CORS configuration.
- Protected API routes.
- Database transactions for inventory operations.
- Server-side validation of stock availability and user permissions.

## Project Structure

```text
KristalGuard/
│
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.js
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── validations/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── .env.example
│
└── README.md
```

## Local Installation and Setup

### Prerequisites

- Node.js
- npm
- PostgreSQL

### 1. Clone the repository

```bash
git clone https://github.com/Mallikarjunharsoor/kristalGuard
cd KristalGuard
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure the required environment variables, including:

```env
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Generate the Prisma client:

```bash
npx prisma generate
```

Apply database migrations:

```bash
npx prisma migrate deploy
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The application should now be accessible through the local Vite development URL.

## Deployment

The application is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** Aiven PostgreSQL

Environment variables are configured separately in the respective deployment platforms.

## Future Enhancements

- Advanced reporting and downloadable reports.
- Audit log filtering and export functionality.
- Enhanced inventory forecasting.
- Transfer approval workflows.
- More granular permission management.

## Author

Developed as a full-stack application project using React.js, Node.js, Express.js, Prisma ORM and PostgreSQL.