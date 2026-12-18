# Laxmi Footwear — CRUD Database Application

A full-stack footwear catalogue built from the supplied Laxmi Footwear website. The existing HTML/CSS pages are retained and the catalogue now reads from a MySQL database through a Node.js + Express REST API.

## Technology

- Frontend: HTML5, CSS3, JavaScript (Fetch API)
- Backend: Node.js (ES modules) and Express
- Database: MySQL 8+
- MySQL driver: `mysql2/promise`
- Configuration: `.env` file (never commit real credentials)

## Features

- **Create:** add a footwear product in the admin page.
- **Read:** view all products on the public catalogue and in the admin list; fetch one product by ID.
- **Update:** edit an existing product.
- **Delete:** permanently delete a product after confirmation.
- Category and text search on the public products page.
- Contact enquiries are validated and saved to MySQL.
- Server-side validation returns HTTP 422 with field-specific errors.
- Parameterized SQL queries protect database operations from SQL injection.
- Product and enquiry records persist in MySQL after the Node server is restarted.

## 1. Requirements

Install:

1. Node.js 18 or later (includes npm).
2. MySQL Server 8 or later.
3. A MySQL client such as MySQL Workbench or the `mysql` command-line client.

## 2. Create the database

Open MySQL Workbench or a terminal connected to MySQL, then run the complete `database.sql` file in this project. It creates:

- `laxmi_footwear` database
- `products` table, including primary key, category index, price/category constraints and timestamps
- `contact_messages` table
- 12 starter catalogue products (re-running the seed uses `INSERT IGNORE`)

Command-line example from this project directory:

```bash
mysql -u root -p < database.sql
```

Enter your MySQL password when prompted.

## 3. Configure database connection

Copy `.env.example` to `.env` and update the values for your local MySQL installation.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

Example `.env`:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=laxmi_footwear
```

Do not add quotation marks unless they are part of your password. Keep `.env` private; it is excluded by `.gitignore`.

## 4. Install and run

In a terminal, change into the folder containing `package.json`:

```bash
npm install
npm start
```

For automatic server restart during development:

```bash
npm run dev
```

Keep the terminal open while using the website. Visit:

- Website: http://localhost:3000/
- Public product catalogue: http://localhost:3000/products
- Product CRUD admin: http://localhost:3000/admin
- API/database health: http://localhost:3000/api/health

The health endpoint should return `{"ok":true,"database":"connected"}` when the MySQL connection works.

## 5. REST API reference

All request and response bodies use JSON except the static website pages.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check API and database connection |
| GET | `/api/products` | List products |
| GET | `/api/products?category=men` | Filter by category |
| GET | `/api/products?search=loafer` | Search name/description |
| GET | `/api/products/:id` | Read one product |
| POST | `/api/products` | Create a product |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |
| POST | `/api/contact` | Validate and save a contact enquiry |

### Example create/update JSON

```json
{
  "name": "Everyday Loafer",
  "category": "men",
  "price": 1499,
  "size": "UK 6-11",
  "stock": 10,
  "description": "Comfortable slip-on loafer."
}
```

Valid categories: `men`, `women`, `kids`, `sports`, `sandals`, `formal`, `slippers`, `shoes`.

Validation rules:

- Name: required, 2–100 characters.
- Category: required and must be one of the supported categories.
- Price: numeric, greater than zero, maximum 10,000,000.
- Stock: whole number from 0 to 1,000,000.
- Size: optional, maximum 50 characters.
- Description: optional, maximum 1,000 characters.

Invalid input returns HTTP `422` with a `details` object. Missing records return `404`; malformed IDs return `400`.

## 6. Database schema summary

### `products`

| Column | Type | Notes |
|---|---|---|
| id | INT UNSIGNED | Auto-increment primary key |
| name | VARCHAR(100) | Required product name |
| category | VARCHAR(20) | Required category |
| price | DECIMAL(10,2) | Required, greater than zero |
| size | VARCHAR(50) | Size range or label |
| stock | INT UNSIGNED | Quantity in stock |
| description | VARCHAR(1000) | Product details |
| created_at | TIMESTAMP | Creation time |
| updated_at | TIMESTAMP | Updated automatically |

### `contact_messages`

Stores the sender name, phone number, message and creation timestamp for each contact enquiry.

## 7. How to demonstrate the assignment

1. Start MySQL and run the Node application.
2. Open `/products`; confirm products are loaded from the API/database.
3. Open `/admin`; add a new product and save it.
4. Refresh `/products`; confirm the new product appears.
5. Edit its price or stock in `/admin`; confirm the updated values appear.
6. Delete the test product; confirm it disappears from the catalogue.
7. Stop the Node server with `Ctrl+C`, start it again with `npm start`, and verify the remaining data is still present.
8. Try an invalid price or negative stock to demonstrate validation.

## Notes / scope

This project implements product CRUD and persistent contact enquiries. It does not yet include customer accounts, orders, payment processing or role-based admin authentication. The `/admin` page is intended for a local college-project demonstration; add authentication and authorization before deploying it publicly.
