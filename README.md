# Performance Monitoring System – UI | Using : React + Vite + TailwindCSS |

This project is a modern, responsive UI built for a Performance Monitoring System.
It blends clean design, smooth animations, modular architecture, and a fully functional
light | dark theme system — all powered by React 19, Vite, TailwindCSS v4, and Redux Toolkit.

The goal of this UI is to provide a dashboard-style experience where data, analytics, 
and activity overview can be displayed with clarity and performance.


# Features

🌗 Adaptive Light | Dark Theme

- A fully configurable theme architecture using a custom ThemeContext.
- The root component wraps everything inside:

  📁 App.tsx → ThemeProvider is applied globally 
  📁 index.css → Implements CSS variables + custom dark variant 

Theme instantly updates UI colors using CSS variables and Tailwind’s dark: classes.


📊 Dashboard-Driven Layout

- It is optimized for:
                      - Metrics
                      - Charts
                      - Activity summaries
                      - Analytics blocks
                      - Future widgets
- The heart of the app is the Dashboard page as it controls most of the visible UI.


⚡ Built with Vite — Extremely Fast

- Hot-reload is instant, build size is tiny, and the local dev environment is extremely snappy.

🎨 TailwindCSS v4

- No manual config required thanks to the new zero-config Tailwind architecture.

- Utility-first styling ensures:

                                - Consistent design
                                - Easy theming
                                - Rapid prototyping
                                - @custom-variant dark for theme control
                                - A custom fade-in animation


🧠 State Management using Redux Toolkit

- Redux store is initialized in:

  📁 index.tsx → Provider wraps the entire App 

This makes global state predictable and scalable.


🎬 Smooth Animations with Framer Motion

- Used to give UI transitions a polished, modern experience.


📚 Strong Type Safety

The project uses:
                 - TypeScript
                 - Custom global types (types.ts)

This prevents runtime errors and makes the project more maintainable.


📦 Comprehensive Dependency Stack

Your project includes essential UI libraries:
                                            - lucide-react → Icon set for modern dashboards
                                            - recharts → Used for charts/graphs
                                            - react-icons → Additional icon packs
                                            - date-fns → Date formatting utilities


📁 Project Structure Overview

my-app/
├── node_modules
├── src/
|   │
│   ├── components/
|   |   ├── Header.tsx
│   |   ├── MemberCard.tsx
│   |   ├── Sidebar.tsx
|   |   ├── StatusSelector.tsx
|   |   ├── TaskForm.tsx
│   |   └── TaskList.tsx
|   |  
│   ├── context/
│   │   └── ThemeContext.tsx   
|   |
│   ├── pages/ 
│   |   └── Dashboard.tsx
|   |   
│   ├── redux/
|   |   ├── slices/
|   |   |   ├── memberSlice.ts
|   |   |   └── roleSlices.ts   
|   |   ├── hooks.ts
│   │   └── store.ts
|   |
│   ├── App.tsx
│   ├── index.tsx
│   ├── index.css
│   └── types.ts
│
├── eslint.config.js
├── index.html
├── package-lock.json
├── package.json
├── README.md 
├── tsconfig.app.json 
├── tsconfig.json 
├── tsconfig.node.json
└── vite.config.ts


🚀 Getting Started

1. Install dependencies
   npm install

2. Start the development server
   npm run dev

3. Build for production
   npm run build


🧩 How Theme Works (Simplified)

- ThemeContext holds the current theme state.
- When user switches theme, a dark class is toggled on <html>.

1. CSS variables update instantly:
   --bg: #f8fafc;
   --text: #0f172a;

2. In dark mode:
   --bg: #0b1220;
   --text: #f8fafc;

Tailwind’s new @custom-variant dark supports advanced overrides.


🎯 Purpose of This UI

This UI is the front-end foundation for a larger Performance Monitoring System.
It can handle dashboards for:
                            - System metrics
                            - Analytics panels
                            - User behavior
                            - Logs and visual summaries

The project is structured in a way that you can easily extend it with APIs, backend, or real-time data.


🛠 Future Scope

- Add API integration (Node/Django/FastAPI backend)
- Add more dashboard widgets
- Expand chart variations (bar, area, radar)
- Add backend and connecting with database
- Full stack, AI powered website


📜 License

- This project is currently proprietary to the developer.
- You may reuse code snippets for learning or personal development.