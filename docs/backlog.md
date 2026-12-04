# Initial MADANG backlog

All tasks are **proposals**. Do not dispatch AI agent work automatically.

| Order | Area | Issue proposal | Acceptance criteria |
|---|---|---|---|
| 1 | UI/UX | Audit original 34 Figma frames | Inventory, mobile gaps, and KEEP/REVISE/CREATE/REMOVE findings |
| 2 | UI/UX | Approve customer checkout journey | Flow covers browse → customization → pickup/classroom → payment → status |
| 3 | Foundation | Choose application stack and database | Decision recorded; Node.js runtime requirements and dependencies validated |
| 4 | Authentication | Define Google login + guest order access | No cross-account order visibility; guest links protected |
| 5 | Inventory | Implement per-menu and daily-capacity reservations | Concurrency test: final portion sold at most once; 15-minute expiry |
| 6 | Checkout | Implement cart, checkout, and mock payment | Correct totals and cutoff rollover; no real transaction |
| 7 | Seller | Build seller menu/stock dashboard | Seller only accesses assigned store |
| 8 | Admin | Build operations, exceptions, and reporting | Admin reviews late cancellation/refund requests |
| 9 | Courier | Build mobile-first handover dashboard | Meeting points, classrooms, manual verification |
| 10 | QA | Automate integration and accessibility checks | Passing tests; failed tests cannot be bypassed |
| 11 | Deployment | Define dev preview environment | Approval required; no production deployment |
| 12 | Reporting | Design Sheets export & AI analyst | Minimize PII; no paid AI API without consent |

## Task governance
- Feature branches; Pull Requests reviewed before merge.
- Maximum three automated repair attempts **only when an approved agent runner is available**.
- Any external paid usage, public deploy, real payment or data deletion requires explicit approval.
- GitHub Issues and Projects can be added after backlog review; this file alone does not create them.
