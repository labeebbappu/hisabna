# Hisabna MVP data model (ER diagram)

Date: 2026-12-03
Status: APPROVED by the developer 2026-12-03; input to the DB schema task (build order step 2)

Sources, in priority order:
1. MVP technical design, `docs/superpowers/specs/2026-11-27-hisabna-mvp-design.md` (§6 data model fixes, §7 rules, §9 decisions).
2. `docs/HANDOFF.md` (§3 core design and invariants, §6.5 data model gaps, §8 limits).
3. Handbook v1.0, chapter 6 "Data model" (Figure 6.1 and the "All entities and key fields" table, pages 18-19) and §4.7 data stores.

Where the handbook and the design spec differ, this follows the spec. Items marked **(new)** are not in the handbook drawing; they come from a spec decision. Items marked **(builder's call)** are this document's proposal and need confirming.

## 1. Diagram

```mermaid
erDiagram
    %% ---------- D1 Users ----------
    User {
        uuid id PK
        text name
        text phone_e164 UK "unique when present"
        text email UK "unique when present"
        text photo_url
        text language "ar | en"
        text default_currency "ISO 4217, default QAR"
        text time_zone "default Asia/Qatar"
        text digits_style
        timestamptz created_at
        timestamptz deleted_at "account delete is v1"
    }
    AuthIdentity {
        uuid id PK
        uuid user_id FK
        text provider "phone | google | apple"
        text provider_uid "unique with provider"
    }
    Device {
        uuid id PK
        uuid user_id FK
        text push_token
        text platform "ios | android | web"
        timestamptz last_seen_at
    }
    PaymentDetails {
        uuid user_id PK, FK
        text fawran_alias
        text fawran_mobile
        text iban "validated, never logged in full"
        text bank_name
        bool visible_to_groups "off by default"
    }
    NotificationPref {
        uuid user_id PK, FK
        text event PK
        text channel PK "push | email"
        bool enabled
        time quiet_start "default 23:00"
        time quiet_end "default 07:00"
    }

    %% ---------- Identity: people who can be in a ledger ----------
    Participant {
        uuid id PK
        uuid user_id FK "null = placeholder or unclaimed guest"
        timestamptz created_at
    }
    GuestSession {
        uuid id PK
        uuid participant_id FK
        text token_hash UK "browser cookie, store hash only"
        timestamptz expires_at
        timestamptz revoked_at
        uuid upgraded_to_user_id FK "set on guest upgrade (T04, T05)"
        timestamptz created_at
    }

    %% ---------- D2 Groups ----------
    Group {
        uuid id PK
        text name
        text type "trip | home | couple | other"
        text photo_url
        text base_currency "default QAR"
        bool simplify_debts
        date trip_start
        date trip_end
        uuid created_by FK
        timestamptz archived_at "group-wide"
        timestamptz deleted_at "hidden, restorable 30 days"
    }
    GroupInvite {
        uuid group_id PK, FK "one active invite per group"
        text token UK "128-bit"
        text join_code UK "6 chars"
        text default_role "editor"
        bool enabled
        timestamptz reset_at
    }
    Member {
        uuid id PK
        uuid group_id FK
        uuid participant_id FK "unique with group_id"
        text display_name "unique per group"
        text contact_phone "hidden from members by default"
        text contact_email "hidden from members by default"
        text role "owner | editor (viewer is v1)"
        int default_weight
        timestamptz joined_at "defines member order"
        timestamptz left_at "only when net = 0 in every currency"
    }
    MemberPrefs {
        uuid member_id PK, FK
        bool pinned
        timestamptz muted_until "null = not muted"
        timestamptz archived_at "per user, not group-wide"
    }
    ParticipantClaim {
        uuid id PK
        uuid member_id FK "placeholder being claimed"
        uuid claimant_user_id FK "one of user or guest"
        uuid claimant_guest_session_id FK
        text status "pending | approved | rejected | released"
        uuid decided_by_member_id FK "an Owner"
        timestamptz created_at
        timestamptz decided_at
    }

    %% ---------- D3 Entries ----------
    Category {
        uuid id PK
        uuid group_id FK "null = global"
        uuid parent_id FK
        text name_en
        text name_ar
        text emoji
        text colour
    }
    Entry {
        uuid id PK "client-generated, idempotent create"
        uuid group_id FK "NOT NULL in MVP"
        text type "expense | payment | write_off"
        text description "1-80 chars"
        text notes "max 1000 chars"
        uuid category_id FK
        text currency "ISO 4217"
        bigint total_minor "> 0, max 9,999,999 major units"
        date entry_date
        text split_method "equal | exact | percent | shares | adjustment"
        jsonb split_input "user's raw shares, for rescale on edit"
        int split_algo_version
        text payment_method "cash | fawran | iban (payments only)"
        text payment_status "recorded | confirmed | disputed | voided"
        int version "+1 per accepted write"
        uuid created_by FK
        timestamptz created_at
        uuid updated_by FK
        timestamptz updated_at
        uuid deleted_by FK
        timestamptz deleted_at "soft delete, restorable 1 year"
    }
    EntryShare {
        uuid entry_id PK, FK
        uuid participant_id PK, FK
        bigint paid_minor ">= 0"
        bigint owed_minor ">= 0"
    }
    Attachment {
        uuid id PK
        uuid entry_id FK "max 5 per entry"
        text storage_key "private object store, signed URLs"
        text mime
        bigint size "max 10 MB"
        uuid uploaded_by FK
        timestamptz created_at
    }

    %% ---------- D4 Activity ----------
    Comment {
        uuid id PK
        uuid entry_id FK
        uuid author_member_id FK "null for system change log"
        text body "max 1000 chars"
        text kind "user | system_changelog"
        timestamptz created_at
        timestamptz edited_at "user comments only"
        timestamptz deleted_at "user comments only"
    }
    ActivityEvent {
        uuid id PK
        uuid operation_id FK "the transaction that made it"
        uuid group_id FK
        uuid actor_member_id FK
        text verb
        text object_type
        uuid object_id
        jsonb before
        jsonb after
        timestamptz created_at "append-only"
    }

    %% ---------- Transaction log ----------
    OperationLog {
        uuid id PK "client operation UUID = idempotency key"
        bigint txid "pg_current_xact_id()"
        text kind "entry.create | payment.void | member.remove | ..."
        uuid group_id FK "null for account-level operations"
        uuid actor_user_id FK
        uuid actor_guest_session_id FK
        uuid device_id FK
        text request_hash "sha-256 of the request"
        text status "committed | rejected"
        text error_code "set when rejected"
        jsonb response "returned again on replay"
        int attempts "serialization retries used"
        timestamptz created_at "append-only"
    }
    RowChange {
        bigint id PK
        uuid operation_id FK "required, or the write fails"
        text table_name
        text row_pk
        text op "insert | update | delete"
        jsonb before "sensitive fields masked"
        jsonb after "sensitive fields masked"
        timestamptz created_at "append-only, written by trigger"
    }

    %% ---------- Relationships ----------
    User ||--o{ AuthIdentity : "signs in with"
    User ||--o{ Device : "receives push on"
    User ||--o| PaymentDetails : "shares"
    User ||--o{ NotificationPref : "sets"
    User |o--o{ Participant : "is (own + claimed)"
    User |o--o{ GuestSession : "upgraded from"
    User ||--o{ Group : "created"

    Participant ||--o{ GuestSession : "browses as"
    Participant ||--o{ Member : "is in group as"
    Participant ||--o{ EntryShare : "pays / owes"

    Group ||--o{ Member : "has"
    Group ||--o| GroupInvite : "is joined by"
    Group ||--o{ Entry : "contains"
    Group ||--o{ ActivityEvent : "logs"
    Group |o--o{ Category : "defines custom"

    Member ||--o| MemberPrefs : "pins / mutes / archives"
    Member ||--o{ ParticipantClaim : "is claimed via"
    User |o--o{ ParticipantClaim : "claims"
    GuestSession |o--o{ ParticipantClaim : "claims"
    Member ||--o{ ActivityEvent : "acts in"
    Member |o--o{ Comment : "writes"
    Member ||--o{ Entry : "creates / edits / deletes"
    Member ||--o{ Attachment : "uploads"

    Category |o--o{ Category : "parent of"
    Category |o--o{ Entry : "classifies"

    Entry ||--|{ EntryShare : "is split into"
    Entry ||--o{ Attachment : "has"
    Entry ||--o{ Comment : "has"

    OperationLog ||--o{ RowChange : "changed"
    OperationLog ||--o{ ActivityEvent : "is shown as"
    User |o--o{ OperationLog : "performed"
    GuestSession |o--o{ OperationLog : "performed"
    Device |o--o{ OperationLog : "sent from"
    Group |o--o{ OperationLog : "scoped to"
```

Grouping follows the handbook's data stores (§4.7): D1 Users, D2 Groups, D3 Entries, D4 Activity, D5 Attachments (the `Attachment` table plus the private object store). D6 FX rates and D7 reminders are v1. `OperationLog` and `RowChange` **(new)** are the transaction log (§4).

## 2. How the core works

- **Share ledger.** Every `Entry` has one `EntryShare` per person with `paid_minor` and `owed_minor`. A person's net on an entry is `paid - owed`. Balances, debts and simplified payments are **always computed** from these rows (`packages/ledger`) and never stored.
- **Payments and write-offs are entries.** A recorded payment is an `Entry` with `type = payment` (the payer has `paid`, the payee has `owed`). An Owner write-off for a leaving member is an `Entry` with `type = write_off` (spec §9). Both go through the same validation, so invariant 2 holds.
- **Voiding a payment** sets `payment_status = voided`; the entry stays and is excluded from balances, and the change is logged (spec §9). It is never hard-deleted.
- **Participant vs Member.** A `Participant` is a person who can appear on a ledger: a real user, a placeholder ("Sara", name only) or a browser guest. A `Member` is that participant's seat in one group (name, role, join order). `EntryShare` points at the participant, so non-group entries (fast follow) need no schema change (spec §6, HANDOFF §6.5).
- **Claiming a placeholder.** A user or guest asks for a placeholder seat (`ParticipantClaim`, status `pending`). When an Owner approves, the placeholder participant's `user_id` is set and all history stays attached. An Owner can later `release` it (spec §7 rule 5, §9). Two real accounts are never merged automatically (PF-14).
- **Guests.** A browser guest gets a `Participant` with no user and a `GuestSession` (cookie). Guests can view balances and add expenses but cannot record payments (spec §9). On upgrade, `upgraded_to_user_id` is set and the participant's `user_id` is filled in, so their data carries over.

## 3. Constraints and invariants

| # | Rule | Where it lives |
|---|---|---|
| 1 | Per entry: Σ`paid_minor` = Σ`owed_minor` = `total_minor`, and at least 2 distinct people with non-zero amounts | service layer (`validateEntry`) + deferred constraint trigger on `EntryShare` |
| 2 | Per group and currency: Σ(`paid - owed`) over non-deleted, non-voided entries = 0 | follows from 1; production invariant monitor alerts on any breach |
| 3 | Amount precision matches the currency's minor unit (QAR 2, KWD/BHD/OMR 3, JPY 0) | `packages/money`; all money columns are `bigint` minor units |
| 4 | A member with a non-zero net in **any** currency cannot have `left_at` set; restoring an entry re-checks it | service layer |
| 5 | No hard delete of entries before 1 year; `OperationLog`, `RowChange`, `ActivityEvent` and system comments are never updated or deleted | DB grants (INSERT and SELECT only) + trigger rejecting UPDATE, DELETE and TRUNCATE |
| 6 | Simplified debts change no member's net | `packages/ledger` property tests |
| 7 | `Entry.version` +1 per accepted write; a stale write to a money field is rejected for review | conditional `UPDATE … WHERE version = $2` in the operation's transaction (§4.1) |
| 8 | Every write belongs to exactly one committed or rejected `OperationLog` row, and every changed row has a `RowChange` | `RowChange` trigger fails any write without `hisabna.operation_id` (§4.4) |

Other keys and limits:
- Unique: `User.phone_e164`, `User.email` (when not null); `(AuthIdentity.provider, provider_uid)`; `(Member.group_id, participant_id)`; `(Member.group_id, display_name)`; `GroupInvite.token`, `GroupInvite.join_code`.
- `EntryShare` participants must be active members of the entry's group (spec §10 Q10, enforced in the API).
- Amount, `split_method`, `split_input` and the shares change together as one unit and are revalidated after every merge (spec §7 rule 3).
- Limits (HANDOFF §8): 100 members per group, description 80 / notes 1,000 / comment 1,000 characters, 5 attachments of 10 MB each per entry, max amount 9,999,999 major units.
- Retention: deleted entries are restorable with the same id for 1 year. A deleted group is hidden and unrestorable after 30 days, but its entries are kept until 1 year after deletion (spec §9).

## 4. Atomicity and the transaction log

Developer's decision (2026-12-03): **strict atomicity, and a log for every transaction** (spec §7 rules 8 and 9). Balances are never stored, so no derived total has to be kept in step; each operation only has to keep its own rows consistent.

### 4.1 One operation, one transaction

Every mutating API call, and every item in the offline queue, is one **operation** with a client-generated operation UUID. It runs as exactly one PostgreSQL transaction at `SERIALIZABLE` isolation, in this order:

1. Insert the `OperationLog` row (`status = committed`) and `SET LOCAL hisabna.operation_id`.
2. For a group-scoped operation, lock the group row (`SELECT … FROM "group" WHERE id = $1 FOR UPDATE`). `SERIALIZABLE` gives correctness; the lock makes writes in one group queue up instead of failing and retrying (at most 100 members, so this costs little).
3. Validate and write the domain rows. The row triggers write a `RowChange` for each one.
4. Write the `ActivityEvent` rows.
5. Enqueue follow-up jobs (push, notification batching) with pg-boss on the same connection.
6. Commit. All of it is kept, or none of it.

Rules:
- **Retries.** On a serialization failure (`40001`) or deadlock (`40P01`) the whole transaction is retried with the same operation UUID, up to 3 times with jitter, then the API answers 503 (retryable) and the client resends the same UUID.
- **Nothing outside Postgres inside the transaction.** Push, SMS/WhatsApp OTP and email are jobs sent after commit, so a rolled-back write never notifies anyone and a committed one is never forgotten.
- **Attachments.** The file is uploaded to the object store first under a pending key; the operation then writes the `Attachment` row. A cleanup job deletes uploads no operation claimed within 24 hours.
- **Entry edits.** `UPDATE entry SET …, version = version + 1 WHERE id = $1 AND version = $2`; 0 rows means a stale write (rejected for review if it touches a money field, spec §7 rule 4). The shares are deleted and reinserted in the same transaction, and invariant 1 is checked by a deferred constraint trigger at commit.

### 4.2 Operations that span several tables

Each of these is **one** operation, never two calls:

| Operation | Rows written together |
|---|---|
| Add or edit an expense | `Entry`, all `EntryShare` rows, `Attachment` rows, `ActivityEvent` |
| Record, confirm or void a payment | the payment `Entry` and its shares or status, `ActivityEvent` |
| Remove a member who owes money | write-off `Entry` and shares, `Member.left_at` (invariant 4 rechecked after the write-off), `ActivityEvent` |
| Approve a name claim | `Participant.user_id` (`WHERE user_id IS NULL`, so a second approval finds 0 rows), the claim's status, other pending claims on the same seat set to `rejected`, `ActivityEvent` |
| Upgrade a guest | `Participant.user_id`, `GuestSession.upgraded_to_user_id` and `revoked_at`, `ActivityEvent` |
| Restore an entry | `Entry.deleted_at` cleared, invariant 4 rechecked, `ActivityEvent` |
| Delete or restore a group | `Group.deleted_at`, `ActivityEvent` |

### 4.3 Idempotency

- `OperationLog.id` is the primary key, so a duplicate send waits on the first one's row lock and then sees its result.
- Same UUID and same `request_hash`: the stored `response` is returned and nothing is written again (T38).
- Same UUID with a different `request_hash`: `409 OPERATION_REUSED`, logged.
- A rejected UUID returns the same rejection. After the user resolves it, the client sends a new operation.
- The entry's own client UUID stays its id; one entry has many operations (create, edits, delete, restore).

### 4.4 The log

| Table | Written by | Holds |
|---|---|---|
| `OperationLog` | the service, first row in every write transaction | who, from which device, what kind, request hash, outcome, response |
| `RowChange` | an `AFTER INSERT OR UPDATE OR DELETE` row trigger on every domain table | table, row key, before and after values |
| `ActivityEvent` | the service | the user-facing feed (verb, object), linked to its operation |

- **No unlogged writes.** The `RowChange` trigger reads `current_setting('hisabna.operation_id', true)` and raises an error if it is missing, so any write from the app role without an operation fails.
- **Rejected operations are logged too.** The failed transaction is rolled back, then a short second transaction writes the `OperationLog` row with `status = rejected` and the `error_code`. The API answers only after that row commits; if it cannot, the client gets a retryable error and resends, and the operation is evaluated again. Stale money edits are found here for the review screen.
- **Append-only.** The app role has only `INSERT` and `SELECT` on the three log tables, and a trigger raises on `UPDATE`, `DELETE` and `TRUNCATE` (invariant 5).
- **Sensitive values are masked** in `RowChange`: IBAN to its last 4 characters (handbook §4.7: never logged in full), phone and email partly masked, token hashes and OTP codes left out.
- **System work is logged.** Migrations, the purge job and the invariant monitor's fixes run with their own operation (`kind = system.*`).
- **The 60-second merge** of repeat edits happens when the feed is read and when notifications are batched, never before the write (spec §7 rule 6).
- Reads are not logged.

### 4.5 Offline queue

Items are sent in order, each as its own operation. The first rejection stops the queue; the user resolves it (for example on the conflict review screen), then the rest are sent. The queue as a whole is not one transaction, because one bad item would then throw away all offline work.

## 5. Changes from the handbook drawing

| Handbook (Figure 6.1) | This model | Reason |
|---|---|---|
| `EntryShare.member_id` | `EntryShare.participant_id` | Non-group entries need a target without a group (spec §6) |
| `Member.user_id` (null = placeholder) | `Member.participant_id`; `Participant.user_id` null = placeholder | Same reason; one identity across groups |
| No guest browser table | `GuestSession` **(new)** | Session, expiry, revoke (spec §6) |
| `Group.archived_at` used for per-user archive | `MemberPrefs` **(new)** for pin, mute, archive | Per-user flags had no home (spec §6) |
| Placeholder claimed at once | `ParticipantClaim` **(new)** with Owner approval and release | Spec §7 rule 5, §9 |
| `payment_status`: recorded, confirmed, disputed | adds `voided` | Payee or Owner can void (spec §9) |
| `Entry.type`: expense, payment, income, transfer | expense, payment, `write_off` **(new)** | Write-off for leavers (spec §9); income and transfer are deferred (PF-15, PF-16) |
| `split_method`, `split_input` | adds `split_algo_version` | Spec §10 Q3 |
| `Entry.group_id` null = non-group | `NOT NULL` in MVP | Friends and non-group entries are a fast follow (spec §9) |
| `Member.role` owner, editor, viewer | owner, editor | Viewer is v1 (spec §9) |
| `Friendship(user_a, user_b, created_at)` | not in MVP; when added, it gets a `status` (pending/accepted) | Spec §6, §9 |
| No transaction log; activity merged in a buffer before the write | `OperationLog` and `RowChange` **(new)**; `ActivityEvent.operation_id`; merge at read time | Strict atomicity and a log for every transaction (spec §7 rules 6, 8, 9) |

## 6. Left out of the MVP (v1 or fast follow)

- Tables: `Friendship` (fast follow), `EntryItem` and `EntryItemAssignee` (receipt scan, itemized split), `Recurrence`, `FxRate`, `Reminder`.
- `Group` columns: `convert_to_base`, `lock_mode`, `reminder_rule`, `whiteboard`.
- `Entry` columns: `fx_rate_to_base`, `fx_rate_date`, `recurrence_id`, `linked_payment_group_id`.

## 7. Builder's calls and follow-ups (accepted with the model, 2026-12-03)

1. **User to Participant is one-to-many.** A user has their own participant plus any placeholders they claimed, so cross-group totals join on `Participant.user_id`. The alternative is to re-point claimed `Member` rows to the user's own participant, which would rewrite `EntryShare` history; rejected here because history must not change.
2. **Audit columns point at `Member`** (`Entry.created_by`, `ActivityEvent.actor_member_id`, `Attachment.uploaded_by`). This matches the handbook but will need a `Participant` reference once non-group entries arrive.
3. **Auth runtime state is not drawn.** OTP challenges (6 digits, 5-minute expiry, 5 wrong attempts then a 15-minute lock) should be a Postgres table so every send and attempt is logged under §4 (codes masked). Rate-limit counters (join 10/min/IP, OTP sends, claims) are not records; a counter in Postgres or a cache is the builder's call.
4. **Notification batching** (60 s hold, more than 5 events in 10 minutes become one summary, quiet hours) runs in the Postgres job queue, not in a table drawn here.
5. **`NotificationPref.quiet_start/quiet_end`** sit on every (event, channel) row in the handbook; a single per-user quiet-hours setting may be cleaner.
6. **Log retention and privacy.** `RowChange` keeps before and after values forever (invariant 5), including names. Check against Qatar Law 13 of 2016 with the hosting-region review (HANDOFF §6.10); a later option is to redact personal fields in old rows while keeping amounts and keys.
7. **Log volume.** Every write adds an `OperationLog` row and one `RowChange` per changed row (an expense for 10 people is about 12 rows). Fine for the beta; partition the log tables by month before launch.
