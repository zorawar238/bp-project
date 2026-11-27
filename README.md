# Library Resource Management System - Backend Programming Lab

[![Subject](https://img.shields.io/badge/Subject-Backend%20Programming%20(23CSEDE11)-blue.svg)](#)
[![Student](https://img.shields.io/badge/Student-Nishant%20Kumar%20(24BTRCT084)-green.svg)](#)
[![Institution](https://img.shields.io/badge/Institution-JAIN%20(Deemed--to--be%20University)-orange.svg)](#)

A unified desk application and laboratory portfolio for **Backend Programming (23CSEDE11)**, implementing interactive cupboard simulation, JSON-based storage, RESTful alteration pipelines, and React JSX integration.

---

## Project Structure & Experiments

- **Experiment 1 (`ex1/`)**: Library Resource Management desk application design using HTML and CSS with responsive layout and animated cupboard projection.
- **Experiment 2 (`ex 2/`)**: JavaScript input validation, constraints enforcement, and local/server-side JSON persistence (`user_data.json`).
- **Experiment 3 (`ex3/`)**: Express.js REST API supporting `Update`, `Alter`, and `Delete` operations:
  - Base user configurations update in `user_data.json`.
  - Altered configurations are saved strictly to `ex3/altered_user_data.json`.
- **Experiment 4 (`ex4/`)**: Interactive React JSX Component (`BP_Exp_4.jsx`):
  - 3-way user data synchronization across `ex4`, `ex3`, and `ex 2`.
  - Exclusive user alteration count tracking stored in `ex4/alter_count.json`.
  - Real-time thank-you notification upon updating/altering.
  - Matches the exact classic cupboard layout across all views.
- **Modules (`modules/`)**:
  - `module3_express`: Express.js routing and middleware implementations.
  - `module4_react`: Reusable React components and state management.
  - `module5_mongodb`: MongoDB driver & Mongoose schema/model operations.

---

## Lab Report

- **PDF Report**: `Backend_Programming_Lab_Report_Nishant_Kumar.pdf`
- **Word Report**: `Backend_Programming_Lab_Report_Nishant_Kumar.docx`

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)
- npm

### Installation & Running

1. Clone the repository:
   ```bash
   git clone https://github.com/zorawar238/bp-project.git
   cd bp-project
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Launch the unified project server:
   ```bash
   node server.js
   ```

4. Open the application in your browser:
   - Unified Dashboard: [http://localhost:3000/](http://localhost:3000/)
   - Experiment 1 & 2: [http://localhost:3000/ex2/BP_Exp_1.html](http://localhost:3000/ex2/BP_Exp_1.html)
   - Experiment 3: [http://localhost:3000/ex3/BP_Exp_1.html](http://localhost:3000/ex3/BP_Exp_1.html)
   - Experiment 4: [http://localhost:3000/ex4/BP_Exp_1.html](http://localhost:3000/ex4/BP_Exp_1.html)
