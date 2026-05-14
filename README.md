# Blackcoffer Data Visualization Dashboard

> **Test Assignment** — Interactive analytics dashboard built with Next.js, MongoDB Atlas, and Chart.js for visualizing JSON data insights.

---

## 📋 Assignment Objective

Create a data visualization dashboard that reads data from a MongoDB database, provides interactive filters, and visualizes key variables (Intensity, Likelihood, Relevance, Year, Country, Topics, Region, City) using creative charts and graphs.

---

## 🖥️ Live Preview

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-Vercel-black?style=for-the-badge&logo=vercel)](https://visualization-dashboard-orpin.vercel.app/)
![Status](https://img.shields.io/badge/Status-Deployed-brightgreen?style=for-the-badge)

🔗 **Live URL:** [https://visualization-dashboard-orpin.vercel.app/](https://visualization-dashboard-orpin.vercel.app/)

**Run locally:**
```
http://localhost:3000
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 16 (App Router), React.js |
| **Charts** | Chart.js, react-chartjs-2 |
| **Styling** | Custom CSS (Premium Dark Theme) |
| **Icons** | Lucide React |
| **Backend / API** | Next.js API Routes (Node.js) |
| **Database** | MongoDB Atlas (Mongoose ODM) |
| **Data Source** | `jsondata.json` (auto-seeded into MongoDB) |

---

## 📊 Visualizations

| Chart Type | Insight |
|------------|---------|
| **Bar Chart** | Average Intensity by Sector |
| **Line Chart** | Relevance & Likelihood Trends Over Years |
| **Doughnut Chart** | Top Regional Distribution |
| **Radar Chart** | PESTLE Analysis — Avg Intensity by Factor |

### KPI Summary Cards
- **Total Insights** — Count of all data records
- **Avg Intensity** — Mean intensity across filtered data
- **Avg Relevance** — Mean relevance score
- **Countries** — Number of unique countries

---

## 🔍 Filters Implemented

| # | Filter | Description |
|---|--------|-------------|
| 1 | **End Year** | Filter data by end year |
| 2 | **Topics** | Filter by topic categories |
| 3 | **Sector** | Filter by industry sector |
| 4 | **Region** | Filter by geographical region |
| 5 | **PESTLE** | Filter by PEST/PESTLE categories |
| 6 | **Source** | Filter by data source |
| 7 | **Country** | Filter by country |
| 8 | **City** | Filter by city |
| 9 | **SWOT** | Filter by SWOT analysis type |

All filters are **interactive** — selecting any value instantly updates all charts and KPI cards in real-time via the MongoDB API.

---

## 📁 Project Structure

```
visualization-dashboard/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── data/
│   │   │       └── route.ts        # REST API with 9 filter params
│   │   ├── globals.css              # Premium dark theme CSS
│   │   ├── layout.tsx               # Root layout + Google Fonts
│   │   └── page.tsx                 # Home page
│   ├── components/
│   │   └── Dashboard.tsx            # Main dashboard (charts + filters)
│   ├── lib/
│   │   └── db.ts                    # MongoDB Atlas connection + auto-seed
│   └── models/
│       └── Data.ts                  # Mongoose schema
├── jsondata.json                    # Source data (1000 records)
├── .env.local                       # MongoDB connection string
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18 or later)
- **npm** or **yarn**
- **MongoDB Atlas** account (connection string provided in `.env.local`)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Dahire100/Blackcoffer.git
   cd visualization-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**

   Create a `.env.local` file in the root directory:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.arlddsn.mongodb.net/blackcoffer?retryWrites=true&w=majority
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   ```
   http://localhost:3000
   ```

> **Note:** On first launch, the app automatically seeds all 1000 records from `jsondata.json` into your MongoDB Atlas database. Subsequent launches skip seeding if data already exists.

---

## 🔌 API Endpoint

### `GET /api/data`

Returns filtered data from MongoDB.

**Query Parameters (all optional):**

| Parameter | Type | Example |
|-----------|------|---------|
| `end_year` | string | `2030` |
| `topic` | string | `oil` |
| `sector` | string | `Energy` |
| `region` | string | `Northern America` |
| `pestle` | string | `Industries` |
| `source` | string | `EIA` |
| `country` | string | `United States of America` |
| `city` | string | `Washington` |
| `swot` | string | `Strength` |

**Example Request:**
```
GET /api/data?sector=Energy&region=Northern%20America
```

---

## 🎨 Design

- **Theme**: GitHub-inspired premium dark mode (`#0d1117` canvas, `#161b22` cards)
- **Typography**: Inter (Google Fonts)
- **Colors**: GitHub accent palette — Blue `#58a6ff`, Purple `#bc8cff`, Green `#3fb950`, Cyan `#39d2c0`
- **Navigation**: Glassmorphism header with backdrop blur, tabbed views (Overview / Records)
- **Data Table**: Searchable records view with colored tag badges
- **Animations**: Subtle background gradient shifts, hover transitions, pulse indicators
- **Responsive**: Fully responsive with breakpoints for desktop, tablet, and mobile
- **Hosting**: Deployed on Vercel with MongoDB Atlas backend

---

## 📝 Important Notes

- The `city` and `swot` filter dropdowns show only "All" because the provided `jsondata.json` does not contain these fields. The filter logic is fully functional and will auto-populate if data with those fields is added.
- Data is limited to 1000 records per API response to ensure smooth frontend performance.
- The MongoDB connection string is stored securely in `.env.local` (not committed to git).

---

## 👤 Author

**Devendra Rahire**

---

*Built as part of the Blackcoffer Test Assignment*
