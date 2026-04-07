import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },
  {
    path: 'routines',
    loadComponent: () =>
      import('./features/routines/routine-list.component').then((m) => m.RoutineListComponent),
  },
  {
    path: 'routines/:id/run',
    loadComponent: () =>
      import('./features/routines/routine-run.component').then((m) => m.RoutineRunComponent),
  },
  {
    path: 'schedule',
    loadComponent: () =>
      import('./features/schedule/schedule.component').then((m) => m.ScheduleComponent),
  },
  {
    path: 'store',
    loadComponent: () =>
      import('./features/store/store.component').then((m) => m.StoreComponent),
  },
  {
    path: 'settings',
    loadComponent: () =>
      import('./features/settings/settings.component').then((m) => m.SettingsComponent),
  },
  { path: '**', redirectTo: '' },
];
