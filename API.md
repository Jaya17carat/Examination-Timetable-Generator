# API Documentation - Examination Timetable Generator

The prototype (built in Google AI Studio) is a client-side React app. Its logic runs in the browser through the `TimetableProvider` context (see `src/context.tsx`). The REST endpoints below are the design from the project report (Application Layer, Flask/Django) for a server-backed version. Base path: `/api/v1`. Auth: role-based login; a token is sent in the `Authorization` header.

## Internal functions used in the prototype
| Function | File | Purpose |
|---|---|---|
| `runGraphColouringScheduler(courses, rooms, faculty, settings)` | scheduler.ts | Builds the conflict graph, colours courses, allocates rooms and invigilators |
| `generateTimetable()` | context.tsx | Runs the scheduler, stores the result, updates rooms and duty counts |
| `getPrePublishValidation()` | context.tsx | Checks all rules before publishing |
| `approveTimetable(role, comments)` | context.tsx | HOD approval |

## Proposed REST endpoints
| Method | Endpoint | Role | Description |
|---|---|---|---|
| POST | /auth/login | All | Login with role, returns token |
| GET/POST | /courses | Admin | List / add courses |
| GET/POST | /rooms | Admin | List / add rooms with capacity |
| GET/POST | /faculty | Admin | List / add faculty |
| POST | /enrolments/import | Admin | Upload Excel/CSV, validated before save |
| PUT | /exam-settings | Exam Cell | Dates, sessions, holidays |
| POST | /timetable/generate | Exam Cell | Run graph colouring scheduler |
| GET | /clashes | Exam Cell | Clash report |
| PUT | /timetable/{scheduleId} | Exam Cell | Manual edit (rejected if it creates a clash) |
| POST | /halls/allocate | Exam Cell | Allocate rooms within capacity |
| POST | /invigilation/assign | Exam Cell | Assign invigilators |
| POST | /timetable/submit | Exam Cell | Send draft to HOD |
| POST | /timetable/approve | HOD | Approve (or reject with reason) |
| POST | /timetable/publish | Exam Cell | Publish approved timetable |
| GET | /timetable | Student, Faculty | View published timetable |
| GET | /timetable/export?format=pdf\|xlsx\|csv | All | Download |
| GET | /invigilation/me | Faculty | My duties |
| POST | /invigilation/change-request | Faculty | Request duty change |

## Example: POST /timetable/generate
Response 200:
```json
{
  "success": true,
  "optimizationScore": 89,
  "scheduledExams": [
    {
      "courseCode": "CSEL207",
      "date": "2026-12-16",
      "session": "FN",
      "allocatedRooms": [{ "roomNumber": "UHB2-118", "studentCount": 75 }]
    }
  ],
  "clashes": []
}
```
