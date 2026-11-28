# Project Showcase

A multi-page learning website for building a complete Student Registration System one small step at a time.

## Run locally

1. Open this project folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html`.
4. Select **Open with Live Server**.
5. Use the navbar Project 1 link to open the lesson sidebar.

You can also open `index.html` directly in a modern browser. Live Server is recommended for the most reliable relative-file preview behavior.

## Project structure

- `index.html` - showcase navbar, sidebar, lesson navigation and content area
- `css/style.css` - showcase website styling
- `js/app.js` - navigation and step rendering
- `js/projects-data.js` - data-driven course lesson content
- `projects/project1/steps/` - one preview page per learning step
- `projects/project1/final/` - complete working Student Registration System
- `projects/project2/` through `projects/project5/` - coming-soon placeholders

## Add another project

Create a new project data file or add a project entry to a data registry, then give the core app the matching project ID and lesson array. The lesson navigation itself is data-driven and does not need project-specific markup changes.
