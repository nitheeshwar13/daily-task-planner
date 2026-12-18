# Daily Task Planner

A responsive browser-based daily task planner built with HTML5, CSS3, Bootstrap 5, and vanilla JavaScript.

## Features
- Displays the current date.
- Add tasks with the Add button or Enter key.
- Edit tasks inline with Save and Cancel.
- Mark tasks complete or return them to pending.
- Delete individual tasks.
- Filter by All, Pending, or Completed.
- Automatically saves tasks in browser `localStorage`.
- Responsive layout for desktop and mobile.

## Run locally
1. Download and extract the project folder.
2. Open `index.html` in a modern browser.
3. Add a task. Refresh the page to verify that it is saved.

No server or build process is required. Bootstrap is loaded from its CDN, so an internet connection is needed for Bootstrap styling.

## Deploy with Netlify
1. Push the three project files (`index.html`, `style.css`, `script.js`) to a GitHub repository.
2. Sign in to Netlify and choose **Add new site → Import an existing project**.
3. Connect your GitHub repository.
4. Leave the build command blank and set the publish directory to `.` (the repository root).
5. Deploy.

## Important note about storage
`localStorage` is specific to a browser and device. Tasks do not automatically sync between different browsers or devices.
