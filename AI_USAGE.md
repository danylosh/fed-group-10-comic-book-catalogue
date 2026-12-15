- AI coding assistant(s) were used as development support during backend implementation, debugging, and documentation.
- AI-generated suggestions were treated as drafts and reviewed by team members before being committed.

## How AI Was Used

AI assistance was used for:

- Drafting and refactoring parts of the layered backend structure (`routes -> controller -> service -> repository`).
- Suggesting Zod validation schemas and shared request/response types.
- Helping write and improve documentation and tests.

## What AI Was Not Used For

- AI was not used to make final decisions about architecture or product requirements on its own.
- AI-generated code was not accepted without review.
- No real secrets, credentials, or sensitive user data were shared with AI tools.
- Critical backend behavior was verified manually and through type checking, linting, and tests.

## Verification Process

All AI-assisted changes were validated by the team using:

- TypeScript type checking (`npm run check-types`)
- Biome linting and formatting (`npm run check`)
- Automated tests (`npm test`)
- Manual testing of API endpoints and application flows
- Code review of database schema, authentication, and data-handling changes

## Responsibility

The team remains responsible for the correctness, security, and maintainability of all code in the project, including code initially suggested by AI tools.
