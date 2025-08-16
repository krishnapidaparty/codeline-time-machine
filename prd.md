# PRD: Codeline Time Machine

**Author:** Buildathon Team
**Date:** August 16, 2025
**Status:** In-Progress

---

### 1. Overview & Vision

Understanding the history and evolution of a large, unfamiliar codebase is a major challenge for developers. The Codeline Time Machine is a web-based tool that ingests a Git repository, uses AI to build a semantic understanding of its recent history, and allows developers to ask questions in plain English to understand how features and patterns have evolved.

### 2. Product Goals & Objectives

*   **Primary Goal:** To drastically reduce the time it takes for a developer to understand the "why" behind recent code changes in a repository.
*   **Key Objectives:**
    *   Provide a simple interface to analyze any public Git repository.
    *   Programmatically analyze recent commits and their code changes (diffs).
    *   Leverage an LLM to generate high-level, human-readable summaries for each commit.
    *   Offer a conversational Q&A interface for users to query the repository's history.

### 3. Target Audience

*   **Onboarding Developers:** New team members trying to get up to speed on a project's architecture.
*   **Team Leads & Architects:** Individuals needing to review the evolution of a feature or debug a regression.
*   **Open Source Contributors:** People looking to contribute to a new project by understanding its recent development trajectory.

### 4. User Stories & Functional Requirements

| ID | User Story | Acceptance Criteria | Priority |
|:---|:---|:---|:---|
| **REQ-001** | As a user, I want to provide a public GitHub repository URL to be analyzed. | The UI must have an input field for a URL and a button to start the analysis. | **Must-Have** |
| **REQ-002** | As a user, I want the application to process the repository's recent history. | The backend must clone the repo, extract the last ~20 commit diffs, and generate an AI summary for each. | **Must-Have** |
| **REQ-003** | As a user, I want to ask questions about the code's evolution after the analysis is done. | A chat interface must appear allowing the user to submit questions. | **Must-Have** |
| **REQ-004**| As a user, I want to receive an AI-generated answer based on the commit history. | The backend must use the commit summaries as context to answer the user's question. | **Must-Have** |
| **REQ-005**| As a user, I want to see a visualization of code ownership and complexity. | The application should display charts showing who committed the most and how file complexity has changed. | **Stretch Goal** |

### 5. Scope & Features (MVP)

#### **In-Scope (Must-Haves for the Buildathon):**

*   **Input:** A web UI to submit a public GitHub repository URL.
*   **Backend Analysis:** An API that clones the repo, analyzes the **last 20 commits**, and uses an LLM to summarize the code diff of each commit.
*   **Interaction:** A Q&A chat interface.
*   **Core Logic:** An API endpoint that uses the generated summaries as context to answer user questions.

#### **Out-of-Scope (Stretch Goals):**

*   Analysis of the *entire* git history (too slow and expensive).
*   Visualizations, graphs, or metrics.
*   Linking commits to specific Jira/Linear tickets.
*   Support for private repositories.

### 6. Technical Stack

*   **Framework:** Next.js (App Router)
*   **Styling:** Tailwind CSS
*   **Git Interaction (Backend):** `simple-git` library for Node.js
*   **AI APIs:** Google Gemini or OpenAI GPT
*   **Deployment:** Replit