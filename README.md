# Project Showcase

A multi-page learning website for building a complete Student Registration System one small step at a time.

## Run locally

Serve this repository root using any static HTTP server, or open the deployed GitHub Pages URL. The site uses relative paths and does not depend on a specific editor extension or development server.

## Project structure

- `index.html` - showcase navbar, sidebar, lesson navigation and content area
- `css/style.css` - showcase website styling
- `js/app.js` - navigation and step rendering
- `js/projects-data.js` - data-driven course lesson content
- `projects/project1/steps/` - one preview page per learning step
- `projects/project1/final/` - complete working Student Registration System
- `projects/project2/` through `projects/project5/` - coming-soon placeholders

## Add another project

Add the project lesson array to `js/projects-data.js` and connect that project ID in `js/app.js`. Lesson navigation and content are data-driven.
