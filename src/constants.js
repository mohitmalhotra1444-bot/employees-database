// Central application configuration.

// Local Storage key used for all employee records.
export const STORAGE_KEY = 'attendance-productivity.employee-records.v1';

// Office start time (24h, HH:MM). Arrivals after this time are marked "Late".
export const OFFICE_START_TIME = '09:30';

// Upper bound for case counts entered in the form.
export const MAX_CASES = 100000;

// Application routes (hash-based, so refreshes keep the current page).
export const ROUTES = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'dashboard',
    title: 'Dashboard',
    subtitle: 'Overview of workforce attendance and productivity',
  },
  {
    id: 'records',
    label: 'Employee Records',
    icon: 'users',
    title: 'Employee Records',
    subtitle: 'All saved attendance and productivity entries',
  },
  {
    id: 'add',
    label: 'Add Employee Record',
    icon: 'userPlus',
    title: 'Add Employee Record',
    subtitle: 'Enter daily attendance and case details',
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: 'reports',
    title: 'Reports',
    subtitle: 'Employee and daily performance summaries',
  },
];

export const DEFAULT_ROUTE = 'dashboard';
