import { Component, computed, inject, signal } from '@angular/core';
import { NavView } from './models/todo.model';
import { TodoService } from './services/todo.service';
import { NavItem, SidebarComponent } from './components/sidebar/sidebar.component';
import { TaskPageComponent } from './components/task-page/task-page.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [SidebarComponent, TaskPageComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly todoService = inject(TodoService);

  readonly activeView = signal<NavView>('all');
  readonly mobileMenuOpen = signal<boolean>(false);

  readonly navItems = computed<NavItem[]>(() => [
    {
      id: 'all',
      label: 'All Tasks',
      icon: 'bi-inbox',
      count: this.todoService.totalCount(),
    },
    {
      id: 'today',
      label: 'Today',
      icon: 'bi-sun',
      count: this.todoService.todayCount(),
    },
    {
      id: 'upcoming',
      label: 'Upcoming',
      icon: 'bi-calendar3',
      count: this.todoService.upcomingCount(),
    },
    {
      id: 'completed',
      label: 'Completed',
      icon: 'bi-check-circle',
      count: this.todoService.completedCount(),
    },
  ]);

  onSelectView(view: NavView): void {
    this.activeView.set(view);
  }
}
