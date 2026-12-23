# Build TaskFlow — A Modern Personal Todo Application

Act as a senior Angular UI engineer and product designer. Build a polished, modern personal Todo application named **TaskFlow** using Angular and Bootstrap 5.

The application should feel like a real, production-quality productivity product. It must remain a personal Todo app, NOT an admin dashboard.

## 1. Workspace structure

Create the following structure:

```text
taskflow/
├── frontend/       # Angular application
└── backend/        # Reserved for future Spring Boot backend
```

Create the Angular application inside `frontend/`. Keep `backend/` empty for now, optionally adding a README.

## 2. Technology

- Latest stable Angular compatible with the installed Node.js environment.
- TypeScript.
- Bootstrap 5.
- Angular 21 standalone components.
- Reactive Forms.
- Angular services for managing task data.
- Bootstrap Icons for icons.
- Use local mock data for now.
- No Angular Material, Tailwind CSS, NgRx or additional UI frameworks.

## 3. Visual direction

Design a premium productivity application with:

- A clean, warm, light interface.
- Soft neutral background.
- White surfaces and subtle borders.
- Deep navy or dark charcoal typography.
- One restrained accent color such as indigo or violet.
- Modern typography and consistent spacing.
- Subtle shadows and rounded corners.
- Smooth but restrained hover and interaction states.

The UI should feel thoughtfully designed, not like a Bootstrap tutorial or a generic CRUD application.

## 4. Application layout

### Sidebar

Create a compact left sidebar containing:

- TaskFlow logo and application name.
- All Tasks.
- Today.
- Upcoming.
- Completed.
- Task counts beside relevant navigation items.
- A small user profile section at the bottom with an avatar placeholder and "My Account".

Keep the sidebar visually lightweight. Avoid admin-style navigation.

### Main content area

The main content should change based on the selected navigation item.

**Header:**
- Page title, such as "My Tasks" or "Today".
- A short contextual subtitle.
- Current date.
- A prominent "Add Task" button.

**Task creation area:**
- A clean task input area.
- Task title.
- Optional description.
- Priority selection: Low, Medium, High.
- Due date.
- Add Task action.

**Task list:**
Each task should display:
- Completion checkbox.
- Task title.
- Optional description.
- Priority indicator.
- Due date.
- Edit and delete actions.

Use well-designed task rows or compact cards. Keep the information readable without making each task excessively large.

### Additional sections

Include:
- All / Active / Completed filters.
- A small summary showing total tasks, completed tasks and pending tasks.
- A visually appealing empty state.
- A useful overdue indicator for past-due incomplete tasks.

Do not turn the summary into a large analytics dashboard.

## 5. Functionality

Implement working frontend interactions:

1. Create tasks.
2. Edit tasks.
3. Delete tasks.
4. Mark tasks completed or active.
5. Filter tasks.
6. Navigate between All Tasks, Today, Upcoming and Completed.
7. Set task priority.
8. Set due dates.
9. Update task counts automatically.
10. Validate required task titles.

Use a dedicated TodoService and a typed Todo model.

Use in-memory mock data. No API calls yet.

## 6. Component structure

Organize the Angular application into sensible standalone components:

- AppComponent
- SidebarComponent
- TaskPageComponent
- TaskListComponent
- TaskItemComponent
- TaskFormComponent
- TaskSummaryComponent

You may adjust the structure if a simpler organization makes more sense. Do not over-engineer it.

## 7. Backend integration readiness

A Spring Boot backend will be added later inside `backend/`.

Future stack:
- Java 21
- Spring Boot
- Spring Security
- OAuth2
- Spring Data JPA
- Hibernate
- MySQL
- Spring AI with OpenRouter

Keep task data operations inside TodoService so we can later replace mock operations with Angular HttpClient API calls.

Do not implement authentication, backend code, HTTP requests or AI features yet.

## 8. Responsive design

- Desktop: Sidebar and spacious task workspace.
- Tablet: Compact sidebar.
- Mobile: Collapsible navigation and full-width task list.
- Ensure forms and task actions remain usable on small screens.

## 9. Quality expectations

- Use Bootstrap 5 utilities and custom CSS where needed.
- Avoid excessive gradients, animations, decorative graphics and unnecessary visual elements.
- Do not use emoji as icons.
- Ensure consistent spacing, alignment, typography and responsive behavior.
- Use accessible labels and semantic HTML.
- Keep the application functional, not just visually impressive.

## 10. Verification

After implementation:
- Run the Angular application.
- Verify all task operations.
- Test navigation and filters.
- Run the production build.
- Fix all compilation errors.

Prioritize a polished, cohesive user experience. The final result should look like a modern SaaS productivity application while remaining clearly a personal Todo application.