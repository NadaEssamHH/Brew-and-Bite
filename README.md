# ☕ Brew & Bite — Artisanal Coffee & Bakery Web App

> A modern, responsive web application for an artisanal coffee shop and bakery, featuring component-driven UI architecture, product filtering, dynamic cart management, and seamless menu ordering.

---

## 🚀 Tech Stack

- **Frontend:** React.js, TypeScript
- **Styling:** Tailwind CSS / CSS Modules
- **Build Tool:** Vite
- **Version Control:** Git & GitHub

---

## 📁 Project Documentation

All product specifications and architectural decisions are located under the `/Documentation` directory:

- 📄 **[PRD (Product Requirement Document)](./Documentation/prd.md)** — Core product goals, target audience, and key feature scopes.
- 📐 **[BRD (Business Requirement Document)](./Documentation/brd.md)** — Business objectives, domain workflows, and functional requirements.
- 🏗️ **[Folder Structure Breakdown](./Documentation/brew-bite-folder-structure.md)** — Component-driven architecture guide.
- 💬 **[Client Q&A & Interview](./Documentation/client-answers.md)** — Domain insights and requirements gathering.
- 🎨 **[Design Prompts](./Documentation/stitch-design-prompts.md)** — UI/UX design specifications and styling guidelines.
- Live demo: https://brew-and-bite-fullstack.nada-essam-datasci-ai.workers.dev/?utm_source=chatgpt.com
- Infographic https://www.canva.com/design/DAHdtizwSw0/DshHBJC2YUNcTk9Ju2_www/view

---

## ⚙️ Getting Started

### Prerequisites
Make sure you have Node.js installed on your machine.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/NadaEssamHH/Brew-and-Bite.git
   cd Brew-and-Bite
   ```

2. **Install frontend & backend dependencies:**
   ```bash
   npm install
   npm --prefix server install
   ```

3. **Run the Backend API server (port 3001):**
   ```bash
   npm run server
   ```
   On first run, `server/data/menu.json` is automatically seeded with the initial menu catalog.

4. **Run the Frontend dev server (in a second terminal):**
   ```bash
   npm run dev
   ```
   Vite proxies `/api/*` requests directly to `http://localhost:3001`.

