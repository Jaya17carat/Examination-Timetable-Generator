# Examination Timetable Generator (ETG)

Software Engineering - Activity Based Learning (PBL) project
II Year B.Tech I Sem, CSE / CSE(AI) - Vasireddy Venkatadri International Technological University (VVITU), Nambur
Academic year 2026-27 | Supervisor: Dr. P. Srinivasa Rao, Professor

## Team
| Regd. No | Name |
|---|---|
| 2025DADBT10102 | Kallam Jaya Sree |
| 2025DADBT10103 | Kamasani Manoj |
| 2025DADBT10104 | Kangonu Santhosh Kumar |
| 2025DADBT10105 | Kanneganthi Bala Vijay |
| 2025DADBT10106 | Karra Sagar |

## About
A web application that generates a clash-free semester examination timetable, allocates exam halls and assigns invigilators. Courses are modelled as a graph (two courses are connected if they share a student) and coloured with the Welsh-Powell / DSATUR approach, so connected courses never share an exam slot.

Roles: Administrator, Exam Cell Coordinator, HOD, Faculty, Student.

## Repository structure
```
.
├── README.md
├── docs/        PBL project report (PDF) and presentation (PPT)
├── src/         Source code snippets (TypeScript / React)
│   ├── types.ts       Data models
│   ├── scheduler.ts   Graph colouring, room and invigilator allocation
│   ├── context.tsx    State, pre-publish validation, generation, approval
│   └── App.tsx        Main app and view routing
└── api/
    └── API.md         API / endpoint documentation
```

## Tech stack
React + TypeScript (frontend, built with Google AI Studio), Tailwind-style CSS. Report design also proposes Flask/Django + MySQL for a server-backed version.

## Key features
- Role-based login
- Master data: departments, courses, faculty, rooms, students
- Exam settings: dates, FN/AN sessions, holidays
- One-click timetable generation (graph colouring)
- Clash detection, hall allocation within capacity, invigilation without overlaps
- HOD approval, then publishing, PDF/Excel/CSV reports

## Note
Files in `src/` are code snippets taken from the project report, not the complete application.
