# ☁️ MyExpense — Cloud-Based Personal Expense Tracker

A cloud-enabled personal finance management application that helps users track expenses, manage transactions, store receipts securely and understand their spending patterns through interactive dashboards and AWS-powered analytics.

![Project](https://img.shields.io/badge/Project-MyExpense-8B5CF6)
![Frontend](https://img.shields.io/badge/Frontend-HTML%20%7C%20CSS%20%7C%20JavaScript-orange)
![Backend](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-green)
![Cloud](https://img.shields.io/badge/Cloud-AWS-FF9900)
![Status](https://img.shields.io/badge/Status-In%20Development-blue)

---

## 📌 About the Project

**MyExpense** is a cloud-based personal expense tracker developed as an academic project for M.Sc. IT – Cloud Computing.

The application provides a centralized platform for managing personal expenses. Users can register, log in, record transactions, categorize expenses, upload receipts and monitor their financial activities through interactive dashboards.

The project also integrates AWS cloud services to demonstrate cloud storage, serverless computing and API-based analytics processing.

## 🎯 Objectives

- Develop a secure personal expense management application.
- Provide expense creation, editing and deletion.
- Maintain categorized expense records.
- Display spending summaries and interactive charts.
- Store receipt files using Amazon S3.
- Implement cloud-based analytics using AWS Lambda.
- Demonstrate practical cloud computing concepts.

## ✨ Features

### 👤 User Management
- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- User profile management.
- Personalized account settings.

### 💰 Expense Management
- Add new expenses.
- Edit existing expenses.
- Delete expenses.
- View expense history.
- Categorize transactions.
- Record payment methods and descriptions.
- Search and filter expenses.

### 📊 Dashboard & Analytics
- Total expense calculation.
- Transaction count.
- Average expense.
- Category-wise spending.
- Monthly spending analysis.
- Interactive charts using Chart.js.

### ☁️ Cloud Integration
- Receipt uploads to Amazon S3.
- Temporary signed URLs for receipt viewing.
- AWS Lambda-based expense analytics.
- Amazon API Gateway integration.
- AWS Textract receipt-analysis integration (experimental).

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Charts | Chart.js |
| Backend | Node.js, Express.js |
| Database | MySQL, MySQL2 |
| Authentication | JWT, bcrypt |
| File Upload | Multer |
| Cloud Storage | Amazon S3 |
| Serverless Computing | AWS Lambda |
| API Management | Amazon API Gateway |
| Receipt Analysis | AWS Textract |
| Version Control | Git, GitHub |
| Frontend Hosting | Netlify |
| Planned Backend Hosting | Render |
| Planned Cloud Database | TiDB Cloud |

## 🏗️ System Architecture

```text
                 USER
                   |
                   v
             WEB BROWSER
                   |
                   v
          NETLIFY - FRONTEND
          HTML / CSS / JavaScript
                   |
              REST APIs
                   |
                   v
          NODE.JS + EXPRESS
             BACKEND API
                   |
          +--------+---------+
          |                  |
          v                  v
      MySQL Database      Amazon S3
      Expense Records     Receipt Files
          |
          |
          v
      API Gateway
          |
          v
       AWS Lambda
          |
          v
    Cloud Analytics
          |
          v
    Dashboard Results
```

*Note: Render backend hosting and TiDB Cloud database migration are planned deployment activities. The diagram represents the intended overall architecture.*

## 🔄 Cloud Analytics Workflow

1. The authenticated user requests expense analytics.
2. The Express backend verifies the user's JWT.
3. The backend fetches that user's expense records from MySQL.
4. Expense data is sent to AWS API Gateway.
5. API Gateway invokes the AWS Lambda function.
6. Lambda processes the expense information.
7. Analytics results are returned through API Gateway.
8. The frontend displays the results using dashboard components and charts.

## 📂 Project Structure

```text
MyExpense/
│
├── backend/
│   ├── config/
│   │   ├── db.js
│   │   └── s3.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   └── expenseController.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── expenseRoutes.js
│   │
│   └── server.js
│
├── frontend/
│   ├── css/
│   ├── js/
│   ├── pages/
│   └── index.html
│
├── package.json
├── package-lock.json
└── .gitignore
```

## 🔌 API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/expenses` | Fetch expenses |
| POST | `/api/expenses` | Add an expense |
| PUT | `/api/expenses/:id` | Update an expense |
| DELETE | `/api/expenses/:id` | Delete an expense |
| POST | `/api/expenses/cloud-analytics` | Generate cloud analytics |
| POST | `/api/upload-receipt` | Upload receipt to S3 |
| GET | `/api/receipts/view` | Generate receipt viewing URL |
| GET | `/api/receipts/view/:expenseId` | View a user's receipt |
| POST | `/api/receipts/analyze/:expenseId` | Analyze a receipt |
| GET | `/test-db` | Test database connection |

Authentication and authorization requirements apply to protected endpoints.

## ⚙️ Installation & Setup

### Prerequisites

- Node.js and npm
- MySQL Server
- MySQL Workbench (optional)
- AWS account
- Git
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/Sweta1174/MyExpense.git
```

```bash
cd MyExpense
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root.

```env
PORT=5000

DB_HOST=your_database_host
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_NAME=cloud_expense_tracker
DB_PORT=3306

JWT_SECRET=your_secure_jwt_secret

AWS_REGION=your_aws_region
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_S3_BUCKET_NAME=your_s3_bucket_name

LAMBDA_ANALYTICS_URL=your_api_gateway_endpoint
```

Replace the example values with your own configuration. Never commit real credentials to GitHub.

### 4. Start the Backend

```bash
node backend/server.js
```

The backend should run at:

```text
http://localhost:5000
```

### 5. Run the Frontend

Open the `frontend` folder using Visual Studio Code and launch `index.html` using Live Server.

Make sure the frontend API configuration points to the running backend.

## 🔐 Security

MyExpense uses the following security mechanisms:

- JWT-based user authentication.
- bcrypt password hashing.
- Protected backend routes.
- User-specific expense queries.
- AWS IAM permissions.
- Temporary signed URLs for private receipt access.
- Environment variables for sensitive configuration.
- CORS restrictions.

**Important:** Never upload `.env` files, AWS credentials, database passwords or JWT secrets to a public repository.

## 🧪 Testing

The project has been tested using:

- Postman for API testing.
- AWS Lambda test events.
- Amazon API Gateway endpoint testing.
- Browser Developer Tools.
- Frontend expense management workflows.

### Sample Cloud Analytics Test Result

| Metric | Result |
|---|---:|
| Total Expenses | ₹14,033 |
| Total Transactions | 24 |
| Average Expense | ₹584.71 |

These are sample results from a successful analytics test, not permanent production data.

## 🚀 Deployment Status

| Component | Status |
|---|---|
| Frontend on Netlify | Deployed |
| AWS S3 integration | Tested |
| AWS Lambda analytics | Tested |
| API Gateway integration | Tested |
| Express backend deployment | Pending |
| Cloud database migration | Pending |
| Full production integration | Pending |

Frontend URL: https://myexpensetracker-app.netlify.app

## 🔮 Future Enhancements

- Complete cloud backend deployment.
- Cloud database migration.
- Automated receipt data extraction using AWS Textract.
- Monthly financial report generation.
- Budget limits and spending alerts.
- Email notifications.
- Advanced spending predictions.
- Mobile application integration.

## 🎓 Academic Project

**Project:** MyExpense — Cloud-Based Personal Expense Tracker

**Domain:** Cloud Computing

**Programme:** M.Sc. IT – Cloud Computing

**Developer:** Sweta Singh

## 📄 License

This project is developed for academic and educational purposes.

---

**Built with ❤️ using Node.js, JavaScript and AWS Cloud Services.**
