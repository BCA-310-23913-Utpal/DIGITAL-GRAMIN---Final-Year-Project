# Digital Gramin — Database Schema (Postgres)

Short summary (English): canonical relational schema for the Digital Gramin platform.
Hindi summary: Agar aap chahen to main is poore schema ka Hindi mein anuvaad bhi de dunga.

Overview
- Primary DB: PostgreSQL (PostGIS optional for geo queries)
- UUID primary keys everywhere (`uuid_generate_v4()`)
- Timestamps: `created_at`, `updated_at`, optional `deleted_at` for soft deletes
- Flexible attributes: use `JSONB` for variable metadata

Conventions
- All foreign keys stored as `uuid` with FK constraints
- Use enums for small domain sets (project status, complaint status, role)
- Indexes on frequently queried columns (village_id, status, created_at)

Core Tables

1) users

Columns:
- id UUID PK
- phone VARCHAR UNIQUE
- email VARCHAR NULLABLE UNIQUE
- full_name VARCHAR
- password_hash TEXT NULLABLE (for web login; OTP users may have null)
- is_active BOOLEAN DEFAULT true
- role TEXT (enum: ADMIN, EMPLOYEE, CITIZEN)
- meta JSONB (profile extras)
- created_at TIMESTAMP WITH TIME ZONE
- updated_at TIMESTAMP WITH TIME ZONE

2) roles (optional; for fine-grained RBAC)

- id UUID PK
- name TEXT UNIQUE
- permissions JSONB

3) villages

- id UUID PK
- name TEXT
- panchayat_id UUID NULLABLE
- state TEXT
- district TEXT
- block TEXT
- geojson JSONB -- polygon/point (PostGIS: use geometry/ geography)
- population INTEGER NULLABLE
- meta JSONB
- created_at

4) employees

- id UUID PK
- user_id UUID FK -> users(id)
- designation TEXT
- role_type TEXT (engineer, supervisor, panchayat_staff, operator)
- assigned_villages UUID[] OR separate join table `employee_villages`
- contact JSONB
- created_at

5) projects

- id UUID PK
- external_code TEXT NULLABLE
- name TEXT
- village_id UUID FK -> villages(id)
- description TEXT
- budget NUMERIC(14,2)
- currency TEXT DEFAULT 'INR'
- contractor TEXT NULLABLE
- status TEXT (enum: PROPOSED, PLANNED, STARTED, UNDER_CONSTRUCTION, COMPLETED, ON_HOLD, CANCELLED)
- start_date DATE NULLABLE
- end_date DATE NULLABLE
- progress_percent NUMERIC(5,2) DEFAULT 0
- created_by UUID FK -> users(id)
- created_at
- updated_at

6) project_images

- id UUID PK
- project_id UUID FK -> projects(id)
- file_id UUID FK -> files(id)
- caption TEXT
- uploaded_by UUID
- created_at

7) project_progress (periodic reports)

- id UUID PK
- project_id UUID FK
- date DATE
- progress_percent NUMERIC(5,2)
- note TEXT
- reported_by UUID
- images JSONB or link to `project_images`
- created_at

8) complaints

- id UUID PK
- user_id UUID FK -> users(id)
- village_id UUID FK
- project_id UUID FK NULLABLE
- type TEXT (road, water, electricity, corruption, garbage, other)
- title TEXT
- description TEXT
- location_point JSONB (lat/lon) or PostGIS geometry
- priority TEXT (LOW, MEDIUM, HIGH, CRITICAL)
- status TEXT (NEW, ASSIGNED, IN_PROGRESS, RESOLVED, CLOSED, DUPLICATE)
- assigned_to UUID FK -> employees(id) NULLABLE
- created_at
- updated_at
- resolved_at

9) complaint_images

- id UUID PK
- complaint_id UUID FK
- file_id UUID FK
- caption TEXT
- uploaded_by
- created_at

10) schemes

- id UUID PK
- name TEXT
- code TEXT UNIQUE
- description TEXT
- eligibility JSONB
- documents_required JSONB
- meta JSONB
- created_at

11) scheme_applications

- id UUID PK
- scheme_id UUID FK -> schemes(id)
- applicant_id UUID FK -> users(id)
- status TEXT (APPLIED, UNDER_REVIEW, APPROVED, REJECTED)
- payload JSONB (form fields)
- submitted_at
- updated_at

12) timeline_entries (Village Timeline / Activity Feed)

- id UUID PK
- entity_type TEXT (project, complaint, village, scheme)
- entity_id UUID
- actor_id UUID (user or employee)
- message TEXT
- media JSONB (list of file_ids)
- pinned BOOLEAN DEFAULT false
- created_at

13) files (central file table / storage metadata)

- id UUID PK
- storage_path TEXT (S3 key)
- original_name TEXT
- mime_type TEXT
- size BIGINT
- uploaded_by UUID
- created_at

14) notifications

- id UUID PK
- target_user_id UUID NULLABLE
- target_role TEXT NULLABLE
- village_id UUID NULLABLE
- type TEXT
- payload JSONB
- channel TEXT (sms,email,inapp)
- sent_at TIMESTAMP NULLABLE
- status TEXT (pending, sent, failed)

15) audit_logs

- id UUID PK
- actor_id UUID
- action TEXT
- entity_type TEXT
- entity_id UUID
- changes JSONB
- created_at

Indexes & Performance
- GIST index on `villages(geojson)` (PostGIS geometry)
- btree on `projects(village_id)`, `projects(status)`, `projects(created_at)`
- btree on `complaints(status)`, `complaints(assigned_to)`
- GIN index on JSONB columns used for queries: `users.meta`, `schemes.eligibility`

Notes / Migrations
- Use Alembic for schema migrations (see `backend/alembic/` in repo)
- Seed data: villages, roles, initial admin (scripts in `backend/seed_*` already exist)

Deliverables (next)
- ER diagram (see `backend/design/ER_diagram.mmd`)
- OpenAPI skeleton for APIs (`backend/design/openapi.yaml`)
