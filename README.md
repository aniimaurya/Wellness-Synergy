# Wellness Synergy

**A unified full-stack wellness platform for holistic fitness, nutrition, and mental health tracking.**

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Usage](#usage)
- [Screenshots](#screenshots)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

Wellness Synergy brings together fitness, nutrition, and mental wellness into a single, responsive web application. Users can set goals, sync health data from Google Fit, receive recommendations, and manage their progress securely and seamlessly.

---

## Key Features

- Unified dashboard for fitness, nutrition, mood, and personal goals
- Secure authentication (JWT, OAuth2, bcrypt)
- Real-time sync with Google Fit
- Dynamic goal creation and auto-completion logic
- Analytics dashboard with personalized insights, streaks, and recommendations
- Multi-channel notification system (in-app, email)
- Support ticketing, FAQ, and documentation modules
- Responsive UI/UX for web and mobile

---

## Tech Stack

- **Frontend:** React.js, Context API, React Query, Chart.js, Vite
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, Nodemailer, Cron
- **Integrations:** Google Fit API (OAuth2)

---

## Getting Started

1. **Clone the repository:**
    ```
    git clone https://github.com/aniimaurya/Wellness-Synergy.git
    ```
2. **Install dependencies:**  
    ```
    cd Wellness_Project
    npm install
    cd ../backend
    npm install
    ```
3. **Add environment variables:**  
   - Make `.env` files for API keys, database URIs as per your setup.

4. **Start frontend and backend servers:**  
    ```
    cd Wellness_Synergy
    npm run dev
    cd ../backend
    npm run dev
    ```

---

## Usage

- Register/login to access your dashboard.
- Connect Google Fit for automatic data sync.
- Set and track goals, view analytics, and manage preferences.
- Reach out via support for help or documentation.

---

## Screenshots

## Screenshots

Dashboard View:

![Dashboard](/public/Dashboard.png)

Analytics Page:

![Analytics](/public/Insights.png)


---

## Contributing

Pull requests and suggestions welcome. For significant changes, please open an issue first.

---

## License

MIT

---

