# Employee Productivity & Attendance Management System

A React (Vite) single-page application for recording daily employee attendance and case
productivity. All data is stored in the browser's Local Storage. There is no backend,
login or sample data.

## Run it

```bash
npm install
npm run dev        # development server
npm run build      # production build into dist/
node --test tests/*.test.js  # run automated tests
npm run preview    # serve the production build on port 4173
```

## Pages

| Route        | Purpose                                                                 |
| ------------ | ----------------------------------------------------------------------- |
| `#/dashboard` | Six statistic cards and the five most recent records                   |
| `#/records`   | Full employee records table                                           |
| `#/add`       | Data-entry form with a live preview of the automatic calculations      |
| `#/reports`   | Attendance overview, case completion, employee and daily summaries     |

## Record fields

Entered: employee name, date, office arrival time, total allocated cases, total completed cases.

Derived automatically (never stored):

- **Pending cases** = allocated − completed
- **Productivity %** = completed ÷ allocated × 100 (N/A when nothing is allocated)
- **Attendance status** = `Late` when arrival is after the office start time, otherwise `On Time`
  (office start is set in `src/constants.js` as `OFFICE_START_TIME`, currently `09:30`)

## Project structure

```
index.html
src/
  main.jsx                 entry point
  App.jsx                  layout, routing and page composition
  constants.js             storage key, office start time, routes
  styles.css               design system and responsive layout
  components/              Sidebar, Topbar, StatCards, RecordsTable, AttendanceBadge,
                           EmptyState, Icon
  pages/                   DashboardPage, RecordsPage, AddRecordPage, ReportsPage
  hooks/                   useRecords (state + persistence), useHashRoute
  services/recordStore.js  Local Storage read/write and record creation
  utils/                   calculations, validation, format
```

## Where the next features plug in

- **Search**: filter employee records instantly by name on the Employee Records page.
- **Delete**: remove a record from Employee Records; dashboard and reports update automatically.
- **Exports**: download all saved records as CSV or Excel from Employee Records. Empty exports contain headers only. CSV names that could be interpreted as spreadsheet formulas are prefixed with an apostrophe for safety.
- **Automatic calculations**: all derived values live in `src/utils/calculations.js`.
