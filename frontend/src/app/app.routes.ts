import { Routes } from '@angular/router';
import { AdminOverviewComponent } from './components/admin/admin-overview.component';
import { AdminShellComponent } from './components/admin/admin-shell.component';
import { AdminTasksComponent } from './components/admin/admin-tasks.component';
import { AdminUsersComponent } from './components/admin/admin-users.component';
import { LoginComponent } from './components/auth/login.component';
import { OAuthCallbackComponent } from './components/auth/oauth-callback.component';
import { UnauthorizedComponent } from './components/auth/unauthorized.component';
import { UserShellComponent } from './components/shell/user-shell.component';
import { TaskPageComponent } from './components/task-page/task-page.component';
import { adminGuard, authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'oauth2/callback', component: OAuthCallbackComponent },
  { path: 'unauthorized', component: UnauthorizedComponent },
  {
    path: 'app',
    component: UserShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'all', pathMatch: 'full' },
      { path: 'all', component: TaskPageComponent, data: { activeView: 'all' } },
      { path: 'today', component: TaskPageComponent, data: { activeView: 'today' } },
      { path: 'upcoming', component: TaskPageComponent, data: { activeView: 'upcoming' } },
      { path: 'completed', component: TaskPageComponent, data: { activeView: 'completed' } },
    ],
  },
  {
    path: 'admin',
    component: AdminShellComponent,
    canActivate: [authGuard, adminGuard],
    children: [
      { path: '', redirectTo: 'overview', pathMatch: 'full' },
      { path: 'overview', component: AdminOverviewComponent },
      { path: 'users', component: AdminUsersComponent },
      { path: 'tasks', component: AdminTasksComponent },
    ],
  },
  { path: '', redirectTo: 'app/all', pathMatch: 'full' },
  { path: '**', redirectTo: 'app/all' },
];
