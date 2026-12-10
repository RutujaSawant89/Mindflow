# MindFlow – Cognitive Wellness & ADHD Screening Platform

MindFlow is an interactive cognitive wellness platform designed to support self-awareness through ADHD-related screening and cognitive assessment activities.

The platform combines structured self-assessment questionnaires with interactive cognitive tasks to help users explore attention patterns, impulsivity, and behavioral tendencies through an engaging digital experience.

## Overview

Attention-related challenges can affect concentration, impulse control, and everyday activities. MindFlow aims to make preliminary self-assessment more accessible through a user-friendly platform that combines questionnaire-based screening with interactive cognitive exercises.

The platform provides structured assessments and visual insights to help users better understand their cognitive patterns.

**Live Demo:** https://mindflow-ruddy-zeta.vercel.app/

## Key Features

### 1. ADHD Self-Assessment
- ASRS (Adult ADHD Self-Report Scale) 16-question assessment.
- Structured questionnaire-based responses.
- Assessment results to help users understand potential attention-related patterns.

### 2. Go/No-Go Cognitive Task
- Interactive task designed to explore response inhibition.
- Users respond to designated stimuli while withholding responses to others.
- Helps examine response accuracy and impulse control.

### 3. Arrow-Based Attention Task
- Interactive arrow-direction assessment.
- Evaluates attention and response consistency.
- Provides an engaging way to explore cognitive performance.

### 4. Cognitive Insights
- Visual representation of assessment results.
- Performance summaries to help users understand their responses.
- Interactive and accessible assessment experience.

### 5. User Authentication
- Secure user authentication using JWT.
- Backend integration for managing user-related data.

## Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend development |
| Vite | Development and build tooling |
| Tailwind CSS 4 | UI styling |
| FastAPI | Backend API |
| SQLite | Database |
| JWT | Authentication |
| Chart.js | Data visualization |
| Framer Motion | UI animations |
| React Router | Client-side navigation |
| i18next | Internationalization |

## System Architecture

MindFlow follows a frontend-backend architecture:

1. **Frontend:** React-based interface for questionnaires, cognitive tasks, and result visualization.
2. **Backend:** FastAPI handles application APIs and authentication.
3. **Database:** SQLite supports persistent application data.
4. **Authentication:** JWT-based authentication manages protected access.

## Getting Started

### Prerequisites

- Node.js (v18 or later recommended)
- npm
- Python 3.10+ (for the backend)

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/RutujaSawant89/Mindflow.git
cd Mindflow
```

**2. Install frontend dependencies**

```bash
npm install
```

**3. Start the development server**

```bash
npm run dev
```

**4. Open the application**

Visit the local URL provided by Vite, usually:

```text
http://localhost:5173
```

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the production application |
| `npm run preview` | Previews the production build |
| `npm run lint` | Runs ESLint checks |

## Project Objectives

- Make preliminary ADHD-related self-assessment more accessible.
- Encourage awareness of attention and behavioral patterns.
- Explore cognitive performance through interactive tasks.
- Present assessment outcomes in an understandable format.
- Build an engaging and accessible cognitive wellness experience.

## Important Disclaimer

MindFlow is intended for educational and self-awareness purposes. Its assessments are not a substitute for professional medical evaluation and do not provide a clinical ADHD diagnosis.

## Future Enhancements

- Personalized cognitive insights.
- Longitudinal assessment and progress tracking.
- Additional cognitive assessment activities.
- Enhanced analytics and reporting.
- Improved accessibility and multilingual support.


*MindFlow – Understand your patterns. Build your awareness.*
