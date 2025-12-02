# Daily Spending Tracker

An elegant and simple application to record daily spending in IDR and MYR. This application is built with React, TypeScript, and Tailwind CSS, and uses the Gemini API to generate SQL statements for database interaction. It features a complete user authentication system and is designed to be deployed as a containerized service.

## Features

-   **User Authentication**: Secure login and registration system. User data is stored locally, with expenses tied to individual accounts.
-   **Expense Tracking**: Add, edit, delete, and view daily expenses.
-   **Multi-Currency Support**: Track spending in both Indonesian Rupiah (IDR) and Malaysian Ringgit (MYR).
-   **Categorization**: Assign categories to expenses (Food, Transport, etc.) and add custom notes.
-   **Invoice Upload**: Attach a photo of your invoice/receipt to each transaction.
-   **Data Recap & Visualization**: Comprehensive recap view with filters (weekly, monthly, overall) and a visual bar chart breakdown of spending by category.
-   **Automatic Currency Conversion**: View total spending converted to both currencies based on a customizable exchange rate.
-   **SQL Generation**: Uses the Gemini API to generate `INSERT`, `UPDATE`, and `DELETE` SQL statements for easy database integration.
-   **Account Management**: Users can update their profile (name, picture) and change their password.
-   **Responsive Design**: A clean, modern, and mobile-friendly user interface.

## Recommended Architecture for Production

This is a frontend-only application that simulates backend interactions (like sending emails and saving to a database). For a production environment, you would need a secure backend and a database. Here is a recommended serverless architecture using Google Cloud:

1.  **Frontend**: The React application, served as a static site from a container on **Google Cloud Run**.
2.  **Backend**: A set of **Google Cloud Functions** (or another serverless solution) to handle business logic:
    -   `registerUser`: Creates a user in the database and sends a welcome email.
    -   `loginUser`: Authenticates a user.
    -   `crudExpense`: Handles Create, Read, Update, and Delete operations for expenses, connecting securely to the database.
3.  **Database**: A managed **Google Cloud SQL** for MySQL instance.
4.  **Email Service**: A third-party service like **SendGrid** or **Mailgun** to send transactional emails (e.g., welcome/password reset emails).

---

## Deployment Guide (Using Google Cloud)

This guide will walk you through deploying the application using the recommended architecture.

### Step 1: Provision the Database (Google Cloud SQL)

First, create a managed MySQL database.

1.  **Go to the Google Cloud Console**: Navigate to "SQL".
2.  **Create Instance**: Click "Create Instance" and choose "MySQL".
3.  **Instance ID**: Give it a name, e.g., `spending-tracker-db`.
4.  **Password**: Generate a strong root password and save it securely.
5.  **Choose Edition**: For minimal cost, you can start with **Cloud SQL for MySQL - Enterprise edition**.
6.  **Configuration**:
    -   Under "Machine type", you can select a small shared-core machine like `db-n1-standard-1` to start.
    -   Set "Storage type" to "SSD" and start with the minimum size (e.g., 20 GB).
    -   **Important**: Under "Connections", ensure you enable both **Public IP** and **Private IP**. You will use the Private IP for the Cloud Function to connect securely.
7.  **Create the Instance**: It will take a few minutes to provision.
8.  **Create Database & Table**: Once the instance is ready, go to the "Databases" tab and create a new database (e.g., `tracker`). Then, connect to your instance using the Cloud Shell and run the table schema from the application's "Instruction Modal" to create the `expenses` table. You will also need a `users` table.

    ```sql
    -- Connect to your database and run:
    CREATE TABLE users (
        email VARCHAR(255) PRIMARY KEY,
        password_hash VARCHAR(255) NOT NULL, -- Store a hashed password, not plain text!
        name VARCHAR(255),
        profile_picture_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE expenses (
        id BIGINT PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        date DATE NOT NULL,
        description VARCHAR(255) NOT NULL,
        category VARCHAR(50),
        amount DECIMAL(15, 2) NOT NULL, -- Increased precision
        currency VARCHAR(3) NOT NULL,
        note VARCHAR(255) NULL,
        invoice_image LONGTEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(email)
    );
    ```

### Step 2: Set Up the Backend (Google Cloud Functions & SendGrid)

You need a backend to handle user registration and email sending securely.

1.  **Sign up for SendGrid**: Get a free account and an API key.
2.  **Create a Cloud Function**:
    -   Go to "Cloud Functions" in the Google Cloud Console.
    -   Click "Create function".
    -   **Environment**: 1st gen or 2nd gen.
    -   **Function name**: e.g., `registerUser`.
    -   **Trigger**: HTTP, and allow unauthenticated invocations (you would add auth later, e.g., API Gateway).
    -   **Runtime**: Choose your preferred runtime (e.g., Node.js).
3.  **Write the Function Code**: Here is a sample Node.js function for registration. You'll need to add your database connection logic and error handling.

    **`index.js` (Sample Code)**
    ```javascript
    const { SQL } = require('@google-cloud/sql');
    const sendgrid = require('@sendgrid/mail');

    sendgrid.setApiKey(process.env.SENDGRID_API_KEY);
    const sql = new SQL();

    exports.registerUser = async (req, res) => {
        // Enable CORS
        res.set('Access-Control-Allow-Origin', '*');
        res.set('Access-Control-Allow-Methods', 'POST');
        res.set('Access-Control-Allow-Headers', 'Content-Type');

        if (req.method === 'OPTIONS') {
            res.status(204).send('');
            return;
        }
        
        const { email } = req.body;
        if (!email) {
            res.status(400).send('Email is required.');
            return;
        }

        // IMPORTANT: In production, generate a secure random password and hash it!
        const password = Math.random().toString(36).slice(-8);
        // const passwordHash = await bcrypt.hash(password, 10);

        try {
            // TODO: Add database connection logic to save the user
            // e.g., const db = await sql.connect({...});
            // await db.query('INSERT INTO users (email, password_hash) VALUES (?, ?)', [email, passwordHash]);
            
            const msg = {
                to: email,
                from: 'your-verified-email@example.com', // Use a verified sender in SendGrid
                subject: 'Welcome to Daily Spending Tracker!',
                text: `Hello! Your account is ready. Your temporary password is: ${password}. Please log in and change it.`
            };
            await sendgrid.send(msg);

            res.status(200).send({ message: 'Registration successful! Please check your email.' });

        } catch (error) {
            console.error(error);
            res.status(500).send('An error occurred during registration.');
        }
    };
    ```
4.  **Set Environment Variables**: In the function configuration, add your SendGrid API key and database connection details as environment variables.

### Step 3: Deploy the Frontend (Google Cloud Run)

Finally, deploy the containerized React application.

1.  **Enable Artifact Registry**: If you haven't already, enable the Artifact Registry API in your Google Cloud project to store your Docker images.
2.  **Create a Repository**: In Artifact Registry, create a new Docker repository (e.g., `spending-tracker-frontend`).
3.  **Build the Docker Image**:
    -   Make sure you have Docker installed locally.
    -   The `Dockerfile` provided in the project is ready to use.
    -   From your project root, run the build command. Replace `[PROJECT_ID]` and repository details with your own.

        ```bash
        # Example: gcloud config set project my-gcp-project-id
        gcloud auth configure-docker [REGION]-docker.pkg.dev

        # Build the image
        docker build -t [REGION]-docker.pkg.dev/[PROJECT_ID]/[REPO_NAME]/spending-tracker:latest .
        ```

4.  **Push the Image**:
    ```bash
    docker push [REGION]-docker.pkg.dev/[PROJECT_ID]/[REPO_NAME]/spending-tracker:latest
    ```

5.  **Deploy to Cloud Run**:
    -   Go to "Cloud Run" in the Google Cloud Console.
    -   Click "Create Service".
    -   **Select Image**: Choose the image you just pushed to Artifact Registry.
    -   **Service name**: e.g., `spending-tracker`.
    -   **Authentication**: Select "Allow unauthenticated invocations".
    -   **Environment Variables**: You must add the `API_KEY` for the Gemini API.
        -   Click "Variables & Secrets".
        -   Add a variable named `API_KEY` and paste your Gemini API key as the value.
    -   Click "Create". Cloud Run will deploy your container and provide you with a public URL.

Your application is now live!
