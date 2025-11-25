# FoodShare Mobile Application: Development and Testing Stages

## Overview

This document provides a comprehensive, phased roadmap for developing and testing the full FoodShare mobile application. FoodShare is a cross-platform (Android/iOS) app built with React Native (Expo) for the frontend, Node.js/Express for the backend API, MongoDB for the database, JWT for authentication, Socket.io for real-time updates, Google Maps API for location services, and Firebase for notifications and storage. The plan is agile, with 2-week sprints, targeting a production release by March 31, 2026 (current date: November 25, 2025).

The stages integrate development (implementation) and testing (unit, integration, validation, system) for each major module, ensuring every functionality (UC-01 to UC-31) is fully functional and tested. Each stage includes:

- **Objectives**: High-level goals.
- **Sub-Stages**: Detailed steps for design, implementation, testing, and deployment.
- **Dependencies**: Prior stages or resources.
- **Timeline**: Sprint allocation.
- **Risks & Mitigations**: Potential issues.
- **Deliverables**: Artifacts (code, tests, reports).

Testing follows the adapted Test Specification principles: white-box unit tests (Jest), black-box integration (Appium), validation against use cases, and high-order (alpha/beta). Metrics include 95% code coverage, <500ms API response, and 100% use case traceability. Use Jira for tracking, GitHub for repo, and CI/CD via GitHub Actions.

**Team Setup**: 4-6 developers (frontend/backend), 2 QA testers, 1 PM. Provide physical devices (Android/iOS) with app installs and laptops for code demos per requirements.

---

## Stage 1: Project Initialization and Setup (Sprint 1: Nov 26 - Dec 9, 2025)

### Objectives
Establish foundational infrastructure, shared types, and basic auth skeleton. Ensure environment consistency.

### Sub-Stages

#### Design & Planning (Days 1-2):
- Define shared types (e.g., User, DonationListing, Request) in `/shared/types.ts`.
- Wireframe core screens (login, dashboard) using Figma.
- Set up monorepo structure: `/frontend`, `/backend`, `/shared`, `/tests`.

#### Implementation (Days 3-5):
- Backend: Initialize Express server, MongoDB connection, JWT middleware.
- Frontend: Expo init, navigation setup (React Navigation), basic auth screen.
- Integrate Firebase for notifications.

#### Testing (Days 6-7):
- Unit: Test shared types validation (Jest).
- Integration: Mock API endpoints for auth.
- Validation: Ensure setup aligns with UC-01/UC-02.

#### Deployment & Review (Days 8-9):
- Deploy backend to Heroku/AWS; frontend to Expo dev build.
- Code review; initial smoke tests on devices.

### Dependencies
None (kickoff stage).

### Timeline
2 weeks.

### Risks & Mitigations
- **Stack compatibility**: Run pilot build early; fallback to native modules if needed.

### Deliverables
- Repo setup with initial commit.
- API docs (Swagger).
- Test coverage report (95% for setup code).

---

## Stage 2: Authentication Module (Sprint 2: Dec 10 - Dec 23, 2025)

### Objectives
Implement and test secure user login/logout for all roles (Donor, Charity, Recipient, Driver, Admin).

### Sub-Stages

#### Design & Planning (Days 1-2):
- ERD for users (roles, tokens).
- Flow: Email/password + social login; role-based redirects.

#### Implementation (Days 3-6):
- Backend: `/auth/register`, `/auth/login` routes; bcrypt hashing, JWT generation.
- Frontend: Login screen with form validation (Formik); AsyncStorage for token.
- Role guards: Middleware to enforce access.

#### Testing (Days 7-9):
- **Unit (White-Box)**: Test JWT encode/decode, password hash (Basis Path: valid/invalid creds).
  - TC-UC01.1: Valid login → Token stored.
  - TC-UC01.2: Invalid → 401 error.
  - Loop Test: Multiple failed attempts → Lockout.
- **Integration (Black-Box)**: API + UI flow; mock DB inserts.
  - TC-UC02.1: Logout clears token, redirects to login.
- **Validation**: Usability (e.g., forgot password flow); offline token refresh.
- **Coverage**: 95% paths; Cyclomatic <5 for auth funcs.

#### Deployment & Review (Days 10-11):
- Expo build for testing; device installs.
- Demo: Login as different roles on physical devices/laptops.

### Dependencies
Stage 1 setup.

### Timeline
2 weeks.

### Risks & Mitigations
- **Security vulnerabilities**: Use OWASP ZAP scans; encrypt tokens.

### Deliverables
- Functional auth endpoints.
- 20+ test cases (Bang Metric: 10 per UC).
- Bug log in Jira.

---

## Stage 3: Donor Module (Sprint 3: Dec 24, 2025 - Jan 6, 2026)

### Objectives
Build core donation management; test listing CRUD and request handling (UC-03 to UC-10).

### Sub-Stages

#### Design & Planning (Days 1-2):
- Schemas: Donation (food type, qty, location, status).
- UI: Form wizards for create/edit; list views for requests/history.

#### Implementation (Days 3-7):
- Backend: Routes for create/edit/delete/pause; approval/reject logic with notifications.
- Frontend: Donation form (image upload via Firebase), requests tab (Socket.io for real-time).
- Geolocation: Integrate Google Maps for pickup coords.

#### Testing (Days 8-10):
- **Unit (White-Box)**: Validate form data (e.g., qty >0); export to JSON.
  - TC-UC03.1: Create listing → DB insert, FCM push.
  - TC-UC04.1: Edit active listing → Partial updates.
  - TC-UC05.1: Pause → Status toggle, hide from browse.
  - TC-UC06.1: Delete with requests → Cascade rejects.
  - TC-UC07.1: View requests → Paginated list.
  - TC-UC08.1: Approve → Assign driver, notify.
  - TC-UC09.1: Reject with reason → Email/SMS.
  - TC-UC10.1: History filter by date → Offline cache.
- **Integration (Black-Box)**: End-to-end create → approve flow.
- **Validation**: Principle of Least Astonishment (e.g., intuitive pause button); performance (<2s form submit).
- **Depth**: 85% basis paths; Fault Profiles: Prioritize critical (e.g., data loss).

#### Deployment & Review (Days 11-12):
- Over-the-air Expo update.
- Demo: Full donor flow on devices.

### Dependencies
Stages 1-2 (auth).

### Timeline
2 weeks.

### Risks & Mitigations
- **Image upload failures**: Add retry logic; test on slow networks.

### Deliverables
- Donor dashboard screens.
- Automated tests (Appium for UI interactions).
- Metrics report (Function Points: 8 for module).

---

## Stage 4: Charity Module (Sprint 4: Jan 7 - Jan 20, 2026)

### Objectives
Enable dual-role (donor/recipient) for charities; test browsing, requesting, and impact tracking (UC-11 to UC-15).

### Sub-Stages

#### Design & Planning (Days 1-2):
- Extend Donation schema for redistribution flag.
- UI: Browse feed with filters; impact dashboard charts (Recharts).

#### Implementation (Days 3-7):
- Backend: Browse/query routes (geo-filtering via MongoDB GeoJSON); request/confirm endpoints.
- Frontend: Infinite scroll list; confirmation modal with photo upload.
- Analytics: Aggregate queries for total received.

#### Testing (Days 8-10):
- **Unit (White-Box)**: Geo-query logic; chart data aggregation.
  - TC-UC11.1: Browse nearest → Sorted by distance.
  - TC-UC12.1: Request over qty → Cap error.
  - TC-UC13.1: Confirm → Update status, increment impact.
  - TC-UC14.1: Redistribute received → New listing auto-populated.
  - TC-UC15.1: View impact → Charts render (zero state handled).
- **Integration (Black-Box)**: Request → approve → confirm chain.
- **Validation**: Ease of use (e.g., one-tap request); real-time updates via sockets.
- **Breadth**: 100% UC coverage.

#### Deployment & Review (Days 11-12):
- Beta build distribution.
- Demo: Charity redistribution cycle.

### Dependencies
Stages 1-3.

### Timeline
2 weeks.

### Risks & Mitigations
- **Geo-accuracy**: Mock GPS in tests; use device location services.

### Deliverables
- Charity-specific screens.
- Performance logs (e.g., query times).

---

## Stage 5: Recipient Module (Sprint 5: Jan 21 - Feb 3, 2026)

### Objectives
Focus on user-friendly discovery and tracking for recipients (UC-16 to UC-20).

### Sub-Stages

#### Design & Planning (Days 1-2):
- Filters: Dietary, distance; tracking map view.

#### Implementation (Days 3-7):
- Backend: Advanced search (Elasticsearch integration if scaled); status polling.
- Frontend: Search bar with autocomplete; real-time tracker (MapView).

#### Testing (Days 8-10):
- **Unit (White-Box)**: Filter parsing; ETA calculations.
  - TC-UC16.1: Browse with dietary filter → Relevant results.
  - TC-UC17.1: Fuzzy search → Suggestions shown.
  - TC-UC18.1: Request submission → Pending status.
  - TC-UC19.1: Track updates → Map refreshes on socket event.
  - TC-UC20.1: Confirm with photo → Upload success.
- **Integration (Black-Box)**: Search → request → track flow.
- **Validation**: Accessibility (VoiceOver); offline browsing.

#### Deployment & Review (Days 11-12):
- Device testing on varied hardware.

### Dependencies
Stages 1-4.

### Timeline
2 weeks.

### Risks & Mitigations
- **Map API costs**: Limit queries; cache routes.

### Deliverables
- Search/tracker components.
- Usability survey template.

---

## Stage 6: Driver Module (Sprint 6: Feb 4 - Feb 17, 2026)

### Objectives
Implement delivery workflow; test task updates and history (UC-21 to UC-25).

### Sub-Stages

#### Design & Planning (Days 1-2):
- Task schema: Status enums (picked, en route, delivered).

#### Implementation (Days 3-7):
- Backend: Assignment logic (on approve); update routes with GPS logs.
- Frontend: Task queue; status buttons with geofencing alerts.

#### Testing (Days 8-10):
- **Unit (White-Box)**: Status transitions; GPS validation.
  - TC-UC21.1: View tasks → Sorted by urgency.
  - TC-UC22.1: Picked up → Notify recipient.
  - TC-UC23.1: En route → Start tracking.
  - TC-UC24.1: Delivered → Close task.
  - TC-UC25.1: History metrics → Total deliveries.
- **Integration (Black-Box)**: Full delivery simulation.
- **Validation**: Battery impact of GPS (<5% drain/hour).

#### Deployment & Review (Days 11-12):
- Field test on actual routes.

### Dependencies
Stages 1-5.

### Timeline
2 weeks.

### Risks & Mitigations
- **GPS inaccuracies**: Fallback to manual updates.

### Deliverables
- Driver app flows.
- Stress test results (multi-task handling).

---

## Stage 7: Admin Module (Sprint 7: Feb 18 - Mar 3, 2026)

### Objectives
Add oversight tools; test reporting and stats (UC-29 to UC-31).

### Sub-Stages

#### Design & Planning (Days 1-2):
- Dashboards: User lists, complaint queues.

#### Implementation (Days 3-7):
- Backend: Admin-only routes; aggregate stats (e.g., donations/month).
- Frontend: Tabbed views; export CSV.

#### Testing (Days 8-10):
- **Unit (White-Box)**: Access controls; stat queries.
  - TC-UC29.1: View users → Role filter.
  - TC-UC30.1: Resolve complaint → Status update.
  - TC-UC31.1: Stats refresh → Real-time charts.
- **Integration (Black-Box)**: Cross-module audits.
- **Validation**: Data privacy (GDPR mocks).

#### Deployment & Review (Days 11-12):
- Secure admin build.

### Dependencies
All prior stages.

### Timeline
2 weeks.

### Risks & Mitigations
- **Over-privileging**: Strict RBAC tests.

### Deliverables
- Admin panel.
- Security audit report.

---

## Stage 8: Integration, Validation, and High-Order Testing (Sprint 8: Mar 4 - Mar 17, 2026)

### Objectives
End-to-end validation; alpha/beta with external users.

### Sub-Stages

#### Full Integration (Days 1-3):
- Incremental: Auth → Donor → Charity → Recipient → Driver → Admin.
- Black-box tests: All UCs chained (e.g., donate → request → deliver).

#### Validation Testing (Days 4-6):
- Cross-reference SRS: Ease of use, performance (JMeter: 1k users).
- Custom data: 100+ mock donations; verify spirit (e.g., intuitive UI).

#### High-Order Testing (Days 7-10):
- **Stress/Performance**: Load 500 concurrent; monitor FPS equiv. (60 UI refreshes/sec).
- **Alpha (In-House)**: Team builds full cycles; with/without tutorials.
- **Beta (Semi-Public)**: 50 testers (non-tech, image-savvy); devices provided for demos.
- Forms: Defect reports (module, repro steps, crash?).
- **Recovery/Security**: Crash simulations; no major vulns.

#### Polish & Release (Days 11-14):
- Fix betas; final builds.

### Dependencies
All prior.

### Timeline
2 weeks.

### Risks & Mitigations
- **Beta feedback overload**: Prioritize criticals via fault profiles.

### Deliverables
- Production APK/IPA.
- Final test log (Excel → DB).
- Beta report summary.

---

## Appendix: Test Record Keeping

### Sample Test Log

| Date | Test Type | UC/Module | Coordinator | Results |
|------|-----------|-----------|-------------|---------|
| 12/10/25 | Unit | UC-01 | QA Lead | Valid login passes; invalid shows toast. Optimize token expiry. |
| 01/07/26 | Integration | Donor-Charity | Tester A | Request-approve flow works; add socket retry. |

### Beta Tester Report Form

```
Name: ________________

Defect/Enhancement: [ ] Defect [ ] Enhancement

Module: ________________ (e.g., Donor)

Location: ________________

Reproducible? [ ] Yes (How: ________________) [ ] No

Crashes? [ ] Yes [ ] No

Details: ________________

Comments: ________________
```

---

This plan ensures a robust, tested app.

