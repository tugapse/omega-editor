# HomeService (`src/app/components/home/home.service.ts`)

This service manages the state and business logic for the projects hub, handling project listing, filtering, sorting, creation, updates, and scene management.

## Look here to
- How do I change the logic for filtering or sorting the displayed projects in `visible`?
- Where should I add logic to handle a new type of project interaction (e.g., cloning)?
- How can I force a refresh of a specific project's data from the API?
- What is the flow when a user imports a ZIP file?
- How is the initial state of the project list loaded upon application start?
- Where is the logic to ensure a new project gets a default scene and loading screen?

## Not here
- The definition of what constitutes a project or scene asset is in the API models ([../../api/models/omega-api.models.md]).
- The UI components that consume the project list state are external to this service.
