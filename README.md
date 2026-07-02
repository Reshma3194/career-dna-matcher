# Career DNA Matcher (`career-dna-matcher`)

**Career DNA Matcher** is an AI-powered talent acquisition platform that goes beyond traditional keyword matching. While legacy Applicant Tracking Systems (ATS) treat candidates with matching keywords (e.g., "5 years experience, Java, AWS, Spring") as equal, our platform maps and analyzes candidate resumes' underlying **Career DNA**.

The system parses, scores, and visualizes candidate profiles across 6 key indicators of career momentum and drive:
1. **Learning Speed**: Velocity of mastering tech stacks, self-directed upskilling, and community presence.
2. **Career Trajectory**: Upward rank progression (e.g., Intern to Lead) and velocity of taking ownership.
3. **Skill Evolution**: Shift from legacy, standard architectures to modern cloud-native, distributed, event-driven designs.
4. **Project Diversity**: Exposure to high-throughput platforms, open-source repositories, and diverse system boundaries.
5. **Leadership Growth**: Experience mentoring engineers, guiding squads, or establishing unified team processes.
6. **Domain Consistency**: Alignment with backend or frontend expertise balanced with agile tech-pivoting capability.

---

## 🚀 Key Features

* **Visual Career Radar Grid**: SVG-based dynamic overlay radar charting comparing candidate dimension overlaps simultaneously.
* **Head-to-Head Compare**: Compare any two candidate files side-by-side to witness how static keywords hide the real high-potential performer.
* **Dynamic AI Resume Parsing**: Real-time server-side Gemini 3.5 API parsing that reads raw resumes or pasted text, extracting career timeline events, key signals, and open-source contributions.
* **Chronological Signal Timelines**: Interactive timeline visualization highlighting promotions, technical pivots, and scale milestones.

---

## 🛠️ Technology Stack & Architecture

* **Frontend**: React 18, TypeScript, Tailwind CSS, Lucide Icons, and responsive SVG charts.
* **Backend**: Express (NodeJS), TypeScript (`tsx` runner), CJS builder (`esbuild`).
* **AI Processing**: Google Gemini 3.5 Flash Model via `@google/genai` with strict JSON schema parsing and fallback rule-based analysis.

---

## ⚙️ How to Run Locally

### 1. Configure Secrets
Create a `.env` file in the root directory:
```env
GEMINI_API_KEY="your_google_gemini_api_key"
PORT=3000
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Development Server
```bash
npm run dev
```

### 4. Production Build
```bash
npm run build
npm start
```
