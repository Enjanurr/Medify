# Medify

**Medify** is a low-bandwidth telemedicine platform designed to make basic healthcare access more accessible for communities with limited connectivity.

The platform focuses on providing patients with essential healthcare guidance and communication with health workers without requiring a high-bandwidth connection. It combines text-based consultations, pre-travel health assessment, and an AI-assisted assessment system to help users determine the urgency of their symptoms.

## Features

### 🩺 Text-Based Consultation

Allows patients to communicate with health workers through text, providing a lightweight alternative to video-based consultations.

### 🤖 AI Health Assessment

Provides AI-assisted symptom assessment and categorizes cases based on urgency:

* **Safe** — Symptoms do not indicate an immediate emergency.
* **Warning** — Further medical attention or monitoring may be recommended.
* **Emergency** — Symptoms may require immediate medical attention.

> AI-generated assessments are intended to provide guidance and should not replace professional medical diagnosis.

### 🧳 Pre-Travel Health Assessment

Helps users assess potential health concerns before traveling and provides relevant guidance based on their reported symptoms or situation.

### 📖 Offline Symptom Guide

Provides basic health information that can remain useful even when the user has limited or unreliable connectivity.

### 👨‍⚕️ Health Worker Portal

Provides health workers with a dedicated interface for managing and responding to patient consultations.

## Technology Stack

### Frontend

* Next.js
* TypeScript
* React

### Backend

* Express.js
* TypeScript
* MongoDB
* Mongoose

### AI

* Google Gemini
* LangChain

## System Architecture

```text
┌───────────────┐
│    Patient    │
└───────┬───────┘
        │
        ▼
┌───────────────────┐
│    Medify Web     │
│     Frontend      │
│   Next.js/React   │
└────────┬──────────┘
         │
         ▼
┌───────────────────┐
│      Backend      │
│ Express + TS      │
└───────┬───────────┘
        │
   ┌────┴──────────────┐
   ▼                   ▼
┌───────────┐    ┌──────────────┐
│  MongoDB  │    │ AI Services  │
│ Mongoose  │    │ Gemini +     │
└───────────┘    │ LangChain    │
                 └──────────────┘
```

## Project Structure

```text
Medify/
├── backend/
│   ├── src/
│   ├── database/
│   └── ...
│
├── frontend/
│   └── ...
│
└── README.md
```

> The exact structure may vary depending on the current version of the project.

## Getting Started

### Prerequisites

Make sure you have the following installed:

* Node.js
* npm
* MongoDB
* Git

### Clone the Repository

```bash
git clone <repository-url>
cd Medify
```

### Backend Setup

```bash
cd backend
npm install
```

Create the required environment variables in a `.env` file.

Example:

```env
PORT=8080
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend:

```bash
npm run dev
```

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The application should then be available through the local development URL provided by Next.js.

## Design Goals

Medify was designed around three main considerations:

### Low-Bandwidth Accessibility

The system prioritizes lightweight communication and avoids making video consultation a requirement.

### Healthcare Accessibility

The platform aims to reduce barriers to accessing basic healthcare guidance, particularly for users who may have difficulty reaching healthcare facilities.

### Responsible AI Assistance

AI is used as an **assistive tool**, rather than as a replacement for healthcare professionals. The system provides preliminary assessment and urgency classification while encouraging users to seek appropriate professional care.

## Development

Medify was developed as a full-stack web application using a separate frontend and backend architecture.

The project provided experience in:

* Full-stack web development
* REST API development
* TypeScript
* MongoDB and Mongoose
* AI API integration
* LangChain
* Authentication and user management
* Healthcare-oriented application design
* Low-bandwidth system considerations

## Current Scope

Medify currently focuses on:

* Patient-to-health-worker text consultation
* Health worker management
* AI-assisted symptom assessment
* Pre-travel assessment
* Offline health information

Video consultation and hardware-based healthcare monitoring are outside the current scope.

## Disclaimer

Medify is an academic/software development project and is **not a substitute for professional medical advice, diagnosis, or treatment**.

Users should consult qualified healthcare professionals for medical concerns, especially in emergency situations.

## Project Status

🚧 **Under Development**

Medify is an ongoing project and features may change as development and testing continue.
