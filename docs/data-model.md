# Hisabna MVP data model (ER diagram)

Date: 2026-12-03
Status: APPROVED by the developer 2026-12-03; revised the same day after review (claims, invariant 4 rechecks, concurrency and idempotency details, purge); input to the DB schema task (build order step 2)

Sources, in priority order:
1. MVP technical design, `docs/superpowers/specs/2026-11-27-hisabna-mvp-design.md` (§6 data model fixes, §7 rules, §9 decisions).
2. `docs/HANDOFF.md` (§3 core design and invariants, §6.5 data model gaps, §8 limits).
3. Handbook v1.0, chapter 6 "Data model" (Figure 6.1 and the "All entities and key fields" table, pages 18-19) and §4.7 data stores.
4. Screen notes in `docs/screens/*.md` and the overrides in `docs/design/screens.md`.

Where the handbook and the design spec differ, this follows the spec. Items marked **(new)** are not in the handbook drawing; they come from a spec decision. Items marked **(provisional)** are this document's rule where no source gives one.

Naming: entities are singular here; SQL tables are plural snake_case (`users`, `groups`, `entry_shares`), because `user` and `group` are reserved words in PostgreSQL (unquoted `user` means `current_user`).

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
        text provider "email (MVP) | phone | google | apple (later)"
        text provider_uid "unique with provider; the email for email"
        text secret_hash "password hash, email provider only"
        timestamptz verified_at "email confirmed by emailed code"
    }
    Device {
        uuid id PK
        uuid user_id FK
        text push_token
        text platform "ios | android | web"
        timestamptz last_seen_at "updated only inside real operations"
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
        text kind "user | placeholder | guest"
        uuid user_id FK "set only when kind = user"
        timestamptz created_at
    }
    GuestSession {
        uuid id PK
        uuid participant_id FK "null while a claim is pending"
        text token_hash UK "web-join browser cookie, store hash only"
        timestamptz expires_at
        timestamptz revoked_at
        uuid upgraded_to_user_id FK "set on guest upgrade (T04, T05)"
        timestamptz created_at
    }

    %% ---------- D2 Groups ----------
    Group {
        uuid id PK
        text name
        text type "trip | home | couple | work | other"
        text photo_url
        text base_currency "default: creator's default currency"
        bool simplify_debts
        date trip_start
        date trip_end
        uuid created_by FK
        timestamptz archived_at "group-wide"
        timestamptz deleted_at "hidden, restorable 30 days"
    }
    GroupInvite {
        uuid id PK
        uuid group_id FK "one live invite per group"
        text token UK "128-bit, never reused"
        text join_code UK "6 chars, upper case, never reused"
        text default_role "editor"
        bool enabled
        timestamptz created_at
        timestamptz revoked_at "set on reset"
    }
    Member {
        uuid id PK
        uuid group_id FK
        uuid participant_id FK "unique with group_id"
        bigint join_seq "identity, breaks joined_at ties"
        text display_name "unique per group among active members"
        text contact_phone "hidden from members by default"
        text contact_email "hidden from members by default"
        text role "owner | editor (viewer is v1)"
        int default_weight
        timestamptz joined_at "member order = joined_at, join_seq"
        timestamptz left_at "only when net = 0 in every currency"
    }
    MemberPrefs {
        uuid member_id PK, FK
        bool pinned
        timestamptz muted_until "null = not muted, infinity = until turned on"
        timestamptz archived_at "per user, not group-wide"
    }
    ParticipantClaim {
        uuid id PK
        uuid member_id FK "placeholder seat being claimed"
        uuid claimant_user_id FK "exactly one of user or guest"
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
        uuid id PK "client-generated"
        uuid group_id FK "NOT NULL in MVP"
        text type "expense | payment | write_off"
        text description "1-80 chars"
        text notes "max 1000 chars"
        uuid category_id FK
        text currency "ISO 4217"
        bigint total_minor "> 0, max 9,999,999 major units"
        date entry_date
        text split_method "expenses only: equal | exact | percent | shares | adjustment"
        jsonb split_input "expenses only: user's raw shares"
        int split_algo_version "expenses only"
        text payment_method "payments only: cash | fawran | iban"
        text payment_status "payments only: recorded | confirmed | disputed | voided"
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
        text storage_key "key the file was uploaded under"
        text mime
        bigint size "max 10 MB"
        uuid uploaded_by FK
        timestamptz created_at
        timestamptz deleted_at "soft delete with its entry or on edit"
    }

    %% ---------- D4 Activity ----------
    Comment {
        uuid id PK
        uuid operation_id FK "the transaction that made it"
        uuid entry_id FK "set null by the 1-year purge"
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
        uuid actor_member_id FK "null for system or non-member actors"
        text verb
        text object_type
        uuid object_id
        jsonb before "masked"
        jsonb after "masked"
        timestamptz created_at "append-only"
    }

    %% ---------- Transaction log ----------
    OperationLog {
        uuid id PK "client operation UUID = idempotency key"
        xid8 txid "pg_current_xact_id() of the logging transaction"
        text kind "entry.create | payment.void | member.remove | ..."
        uuid group_id FK "null for account-level or multi-group operations"
        uuid actor_user_id FK
        uuid actor_guest_session_id FK
        uuid device_id FK
        text request_hash "sha-256 of the request"
        jsonb request "masked, kept for the review screen"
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
        jsonb row_pk "key columns as an object"
        text op "insert | update | delete"
        jsonb before "masked"
        jsonb after "masked"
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

    Participant |o--o{ GuestSession : "browses as"
    Participant ||--o{ Member : "is in group as"
    Participant ||--o{ EntryShare : "pays / owes"

    Group ||--o{ Member : "has"
    Group ||--o{ GroupInvite : "is joined by"
    Group ||--o{ Entry : "contains"
    Group ||--o{ ActivityEvent : "logs"
    Group |o--o{ Category : "defines custom"

    Member ||--o| MemberPrefs : "pins / mutes / archives"
    Member ||--o{ ParticipantClaim : "is claimed via"
    Member |o--o{ ParticipantClaim : "decides"
    User |o--o{ ParticipantClaim : "claims"
    GuestSession |o--o{ ParticipantClaim : "claims"
    Member |o--o{ ActivityEvent : "acts in"
    Member |o--o{ Comment : "writes"
    Member ||--o{ Entry : "creates / edits / deletes"
    Member ||--o{ Attachment : "uploads"

    Category |o--o{ Category : "parent of"
    Category |o--o{ Entry : "classifies"

    Entry ||--|{ EntryShare : "is split into"
    Entry ||--o{ Attachment : "has"
    Entry |o--o{ Comment : "has"

    OperationLog ||--o{ RowChange : "changed"
    OperationLog ||--o{ ActivityEvent : "is shown as"
    OperationLog ||--o{ Comment : "wrote"
    User |o--o{ OperationLog : "performed"
    GuestSession |o--o{ OperationLog : "performed"
    Device |o--o{ OperationLog : "sent from"
    Group |o--o{ OperationLog : "scoped to"
```

Grouping follows the handbook's data stores (§4.7): D1 Users, D2 Groups, D3 Entries, D4 Activity, D5 Attachments (the `Attachment` table plus the private object store). D6 FX rates and D7 reminders are v1. `OperationLog` and `RowChange` **(new)** are the transaction log (§4).

## 2. How the core works

- **Share ledger.** Every `Entry` has one `EntryShare` per person with `paid_minor` and `owed_minor`. A person's net on an entry is `paid - owed`. Balances, debts and simplified payments are **always computed** from these rows (`packages/ledger`) and never stored.
- **Which entries count.** An entry counts toward balances when `deleted_at IS NULL` and `payment_status IS DISTINCT FROM 'voided'`. This is what the API passes to the engine as `LedgerEntry.deleted = false` (`packages/ledger/src/types.ts`); the engine has no separate voided flag.
- **Member order.** Ties in the split and Simplify rules use member order: `Member.joined_at`, then `Member.join_seq`. It includes members who left and placeholders (spec §7 rule 2 "Input order", §10 Q5). `join_seq` exists because `now()` is the same for every member added in one transaction.
- **Payments.** A recorded payment is an `Entry` with `type = payment`: the payer has `paid = amount`, the payee has `owed = amount`. `payment_method` and `payment_status` are set for payments and null otherwise; `split_method`, `split_input` and `split_algo_version` are set for expenses and null otherwise (DB `CHECK`s). Voiding sets `payment_status = voided`; the entry stays, stops counting, and is never hard-deleted (spec §9).
- **Write-offs.** When an Owner removes a member whose net is not zero, the same operation records one `type = write_off` entry **per currency with a non-zero net** (spec §9). If the leaver owes `d`, the leaver has `paid = d` and the members with a positive net have `owed` amounts summing to `d`; if the leaver is owed `c`, the leaver has `owed = c` and the members with a negative net have `paid` amounts summing to `c`. **(provisional)** The other side is split in proportion to those members' nets with the Shares rounding rules, but each allocation is capped at that member's own net; a unit that does not fit goes to the next member in member order. So nobody's net changes sign. Screen 44's open point (allocate by simplified debt instead) is still open; only the allocation would change, not the table shape.
- **Participant vs Member.** A `Participant` is a person who can appear on a ledger. `kind` says which: `user` (`user_id` set), `placeholder` (a name only, nobody acting as it) or `guest` (a browser guest acts as it through a `GuestSession`). A `Member` is that participant's seat in one group (name, role, join order). `EntryShare` points at the participant, so non-group entries (fast follow) need no schema change (spec §6, HANDOFF §6.5). A `CHECK` ties `kind = 'user'` to `user_id IS NOT NULL`.
- **Claiming a placeholder.** Only `kind = 'placeholder'` seats can be claimed or listed on S-WEB-JOIN; guest and user seats never are. A user or guest asks through `ParticipantClaim` (`pending`); a guest's `GuestSession.participant_id` stays null meanwhile, so the claimant sees no balances (screen 37). When an Owner approves, the seat becomes `kind = user` with `user_id` set, or `kind = guest` with the guest's session pointed at it; all history stays attached. Every link of a seat to a person writes a `ParticipantClaim` row that ends `approved`: an Owner-approved claim, a guest upgrade, and a verified contact match at sign-up (T05, PF-14: the placeholder's `contact_email` matches the verified email in the MVP, compared with `lower()`, or `contact_phone` once phone sign-in exists). A contact match only creates a `pending` claim for the Owner to approve, because a placeholder's contact is typed in by a member and is not proof of identity; it passes the same one-seat-per-user check as any claim. Only Owners can set or change a placeholder's `contact_email` or `contact_phone`. An Owner can `release` only a seat that has an approved claim row, or a `kind = guest` seat; both are participants that exist only in this group. Release sets the seat back to `kind = placeholder`, clears `user_id`, revokes any guest sessions on it (which signs that person out, screen 37) and sets that claim row to `released`. A user's own participant is shared by all their groups and can never be released (`RELEASE_NOT_ALLOWED`); the Owner can only remove that member. Two real accounts are never merged automatically (PF-14), and a user who already has an active seat in the group cannot claim a second one (`CLAIMANT_ALREADY_MEMBER`).
- **Guest mode in the app** (decided 2026-12-03, the first deliverable): a device guest is a `User` with no `AuthIdentity`. It has its own participant and creates and joins groups like any user. Upgrading adds an email `AuthIdentity` (email, password, emailed code) to the same `User`, so nothing moves and no data is lost. Phone OTP, Google and Apple sign-in come later as more `AuthIdentity` providers (spec §5). **(provisional)** If the email already belongs to an account: when the guest `User` has no ledger rows (no seats, no entries), the guest is discarded and the device signs in to that account; otherwise the upgrade is refused with `EMAIL_HAS_ACCOUNT` and the guest keeps working, because accounts are never merged automatically (PF-14) and account merge is v1. Device guests may record payments; spec §9 bars only browser guests. A `User` with no `AuthIdentity` is the only marker of a device guest, so a rule that treats device guests differently would need a column.
- **Web-join guests.** "I'm someone new" on S-WEB-JOIN creates a `kind = guest` participant, its `Member` and a `GuestSession`. Guests can view balances and add expenses but cannot record payments (spec §9). On upgrade the participant becomes `kind = user`, `upgraded_to_user_id` is set and the session is revoked, so their data carries over; if the account already has a seat in the same group, that guest seat is not linked; it becomes `kind = placeholder` (its session is revoked), so it can be claimed later instead of being stranded.
- **Leaving and rejoining.** `UNIQUE (group_id, participant_id)` means a person has one `Member` row per group for life. Rejoining (or being re-added by phone) reactivates that row: `left_at` is cleared and `joined_at` and `join_seq` are kept, so member order does not change. If an active member has taken the same display name meanwhile, the rejoin asks for a different name. Past entries show "Ali (left)" while `left_at` is set.
- **Invites.** Resetting an invite revokes the live `GroupInvite` and creates a new one. Old tokens and codes stay in the table, so the server can answer "This invite link is no longer active" (screens 15, 46) instead of "That code doesn't match any group" (screen 83), and a code is never issued to another group. Join codes are stored upper case from an alphabet without 0, O, 1 and I, and matched case-insensitively (screen 42).
- **Archive.** Adding an expense to a group clears `Group.archived_at` and `MemberPrefs.archived_at` for every member of that group (screens 22, 55).

## 3. Constraints and invariants

| # | Rule | Where it lives |
|---|---|---|
| 1 | Per entry: Σ`paid_minor` = Σ`owed_minor` = `total_minor`, and at least 2 distinct people with non-zero amounts | `validateEntry` in the service, plus a deferred constraint trigger on `EntryShare` (insert, update, delete, using `OLD.entry_id` on delete) **and** on `Entry` (update of `total_minor`, `currency`, `deleted_at`), checking each touched entry once at commit |
| 2 | Per group and currency: Σ(`paid - owed`) over counting entries (§2) = 0 | follows from 1; the production invariant monitor alerts on any breach |
| 3 | Amount precision matches the currency's minor unit (QAR 2, KWD/BHD/OMR 3, JPY 0) | `packages/money`; all money columns are `bigint` minor units |
| 4 | A member with a non-zero net in **any** currency cannot have `left_at` set | the service, inside the operation: checked on removal and leaving, and **rechecked by every operation that edits, deletes, restores or voids an entry with a share for a member whose `left_at` is set**. If that would leave the member with a non-zero net, the operation is rejected (`MEMBER_LEFT_NONZERO`); the Owner can rejoin them or record a write-off instead |
| 5 | No hard delete of entries before 1 year; `OperationLog`, `RowChange`, `ActivityEvent` and system change-log comments are never updated or deleted | DB grants and triggers (§4.4); the 1-year purge is the only hard delete of entries (§4.6). Other rows (removed shares on edit, devices, preferences) may be deleted, and each delete is logged in `RowChange` |
| 6 | Simplified debts change no member's net | `packages/ledger` property tests |
| 7 | `Entry.version` +1 per accepted write (edit, delete, restore, void, confirm); an edit to a money field that someone else changed since the edit's base version is rejected for review | conditional `UPDATE … WHERE version = $n` in the operation's transaction (§4.1) |
| 8 | Every committed row change has a `RowChange` linked to a `committed` `OperationLog`; every final outcome of an operation UUID (committed or rejected) has exactly one `OperationLog` row; retryable failures and `409 OPERATION_REUSED` write none (§4.1, §4.3) | the `RowChange` trigger fails any write without an operation (§4.4); the idempotency rules (§4.3) |

Other keys and limits:
- Unique: `User.phone_e164`, `lower(User.email)` (when not null); `(AuthIdentity.provider, lower(provider_uid)) WHERE verified_at IS NOT NULL`, so an unverified sign-up cannot block the real owner of an email (a verified sign-up replaces any unverified identity with the same email, in the same operation); `(Member.group_id, participant_id)`; `(Member.group_id, lower(display_name)) WHERE left_at IS NULL`; `GroupInvite.token`; `GroupInvite.join_code`; `GroupInvite(group_id) WHERE revoked_at IS NULL`; `GuestSession.token_hash`; one `pending` `ParticipantClaim` per (seat, claimant).
- `ParticipantClaim`: `CHECK (num_nonnulls(claimant_user_id, claimant_guest_session_id) = 1)`.
- `EntryShare` participants that are **added, or whose amounts change**, must be active members of the entry's group (spec §10 Q10, enforced in the API). Unchanged shares of members who left are kept, so a description-only edit of an old entry still works.
- One active seat per user per group: a user's participants (`kind = user`, same `user_id`) may hold at most one `Member` with `left_at IS NULL` in a group. The DB cannot express this across tables, so every operation that sets `Participant.user_id` or reactivates a seat checks it inside its transaction.
- Amount, `split_method`, `split_input` and the shares change together as one unit and are revalidated after every merge (spec §7 rule 3).
- Limits (HANDOFF §8): 100 members per group, description 80 / notes 1,000 / comment 1,000 characters, 5 attachments of 10 MB each per entry, max amount 9,999,999 major units.
- Retention: deleted entries are restorable with the same id for 1 year. A deleted group is hidden and unrestorable after 30 days, but its entries are kept until 1 year after deletion (spec §9).

## 4. Atomicity and the transaction log

Developer's decision (2026-12-03): **strict atomicity, and a log for every transaction** (spec §7 rules 8 and 9). Balances are never stored, so no derived total has to be kept in step; each operation only has to keep its own rows consistent.

### 4.1 One operation, one transaction

Every mutating API call, and every item in the offline queue, is one **operation** with a client-generated operation UUID. It runs as exactly one PostgreSQL transaction at `SERIALIZABLE` isolation:

0. **Before the transaction**, look up `OperationLog` by id. If a row exists, answer from it (§4.3) and stop.
1. Begin. Insert the `OperationLog` row (`status = committed`) and set `hisabna.operation_id` with `set_config('hisabna.operation_id', $1, true)` (transaction-local; `SET LOCAL` cannot take a bind parameter).
2. For a group-scoped operation, lock the group row (`SELECT … FROM groups WHERE id = $1 FOR UPDATE`). An operation that touches several groups (for example a guest upgrade that also claims phone-matched seats in other groups, screen 38) has `group_id = NULL` and locks its groups in ascending id order.
3. Validate and write the domain rows. The row triggers write a `RowChange` for each one.
4. Write the `ActivityEvent` rows (and system change-log `Comment` rows).
5. Enqueue follow-up jobs (push, notification batching) with pg-boss on the same connection.
6. Commit. All of it is kept, or none of it.

Rules:
- **What the group lock does.** Correctness comes from `SERIALIZABLE`. The lock does **not** make waiting writers see the newer data: the snapshot is taken at the first statement, before the lock wait, so a writer that waited on a committed change may fail once with `40001` if its reads or writes conflict, and its retry then runs on fresh data; a waiter that commits is serialized before the holder. The lock bounds contention to about one retry per waiter instead of every writer in the group racing.
- **Retries.** On `40001` (serialization failure) or `40P01` (deadlock) the whole transaction is retried with the same operation UUID, up to **5** times with jitter. If retries run out, the API answers 503 (retryable) and the client resends the same UUID. Retryable failures (exhausted retries, timeouts, other 5xx) are **never** stored as `rejected`.
- **Nothing outside Postgres inside the transaction.** Push, SMS/WhatsApp OTP and email are jobs sent after commit, so a rolled-back write never notifies anyone and a committed one is never forgotten.
- **Attachments.** The client uploads the file first, to a server-issued key under a `pending/` prefix. The operation writes the `Attachment` row with that exact key (no copy). A cleanup job deletes `pending/` objects older than 24 hours that no `Attachment` row references, checking again after a grace period so it cannot race a commit. Removing an attachment on edit sets its `deleted_at`; the object is deleted only by the 1-year purge.
- **Entry edits.** The client sends the `version` it edited (the base version) and the changed fields. The money unit is amount, currency, payers, `split_method`, `split_input` and the shares (spec §7 rule 3). An edit is **stale** only if it changes the money unit and the money unit itself was changed by a write after the base version; the server finds that from the entry's `RowChange` rows. A stale edit is rejected for review (spec §7 rule 4). A version moved by a delete, restore, void, confirm or non-money edit does not make a money edit stale. Non-money fields are merged onto the current row (later arrival wins per field, the other author is notified, T39). A queued edit to an entry deleted on the server restores it with the edit and logs both (PF-09, screens 21 and 45), with invariant 4 rechecked. The write itself is `UPDATE entries SET …, version = version + 1 WHERE id = $1 AND version = $current` using the version read in this transaction. Under `SERIALIZABLE`, a concurrent committed edit shows up as `40001`, not as 0 rows; after the retry the stale check above applies. Shares are changed by diff (insert, update, delete only the rows that changed), and invariant 1 is checked once per entry at commit.
- **Device last seen.** `Device.last_seen_at` is updated only inside operations the device sends anyway (sign-in, sync), never as a separate heartbeat write.

### 4.2 Operations that span several tables

Each of these is **one** operation, never two calls:

| Operation | Rows written together |
|---|---|
| Add an expense | `Entry`, all `EntryShare` rows, `Attachment` rows, `Group.archived_at` and the group's `MemberPrefs.archived_at` cleared, `ActivityEvent` |
| Edit an expense | `Entry` (version +1), changed `EntryShare` rows, `Attachment` changes, invariant 4 rechecked for left members on the entry, `ActivityEvent`, system change-log `Comment` |
| Delete or restore an entry | `Entry.deleted_at` (version +1), invariant 4 rechecked, `ActivityEvent` |
| Record or confirm a payment | the payment `Entry` and its shares or status (version +1), `ActivityEvent` |
| Void a payment | `payment_status = voided` (version +1), invariant 4 rechecked, `ActivityEvent` |
| Remove a member who owes or is owed | one write-off `Entry` and its shares per non-zero currency (§2), `Member.left_at` (invariant 4 rechecked after the write-offs), `ActivityEvent` |
| Approve a name claim | seat `Participant` updated `WHERE kind = 'placeholder'` (0 rows means it was already taken: reject), `user_id` or the guest's `GuestSession.participant_id` set, one-seat-per-user check, the claim's status, other pending claims on that seat set to `rejected`, `ActivityEvent` |
| Release a name | only a seat with an approved claim row or a `kind = guest` seat (else `RELEASE_NOT_ALLOWED`); seat `Participant` back to `kind = placeholder` and `user_id` cleared, `GuestSession.revoked_at` for sessions on it, that claim row's `status = released`, `ActivityEvent` |
| Upgrade a web-join guest | `Participant.kind = user` and `user_id`, one-seat-per-user check in each group, an `approved` `ParticipantClaim` row per linked seat, `GuestSession.upgraded_to_user_id` and `revoked_at`, `ActivityEvent` |
| Upgrade a device guest | email `AuthIdentity` added to the same `User` (any unverified identity with that email replaced), or `EMAIL_HAS_ACCOUNT` (§2), `ActivityEvent` |
| Sign up with a contact match | `AuthIdentity` verified, a `pending` `ParticipantClaim` per matched placeholder seat, `ActivityEvent` |
| Rejoin a group | `Member.left_at` cleared, one-seat-per-user check, `ActivityEvent` |
| Reset an invite | live `GroupInvite.revoked_at` set, new `GroupInvite` row, `ActivityEvent` |
| Delete or restore a group | `Group.deleted_at`, `ActivityEvent` |

### 4.3 Idempotency

- Step 0 answers most resends without a transaction.
- Two copies of the same operation sent at once: the second `INSERT` into `OperationLog` waits on the first and then fails with `23505` on `operation_log_pkey`. The API treats that error as "already done": it re-reads the row and answers from it.
- Same UUID and same `request_hash`: the stored `response` is returned and nothing is written again (T38).
- Same UUID with a different `request_hash`: `409 OPERATION_REUSED`. This writes nothing, so it has no `OperationLog` row; it goes to the API's error log and metrics.
- Rejected operations: see §4.4. A rejected UUID returns the same rejection. After the user resolves it, the client sends a new operation with a new UUID.
- The entry's own client UUID stays its id; one entry has many operations (create, edits, delete, restore).

### 4.4 The log

| Table | Written by | Holds |
|---|---|---|
| `OperationLog` | the service, first row in every write transaction | who, from which device, what kind, the masked request and its hash, outcome, response |
| `RowChange` | an `AFTER INSERT OR UPDATE OR DELETE` row trigger on every domain table | table, row key, before and after values |
| `ActivityEvent` | the service | the user-facing feed (verb, object), linked to its operation |
| `Comment` (`kind = system_changelog`) | the service | the per-entry change log, linked to its operation |

- **No unlogged writes.** The `RowChange` trigger reads `NULLIF(current_setting('hisabna.operation_id', true), '')` and raises an error if it is null. (After a transaction-local setting ends, the setting reads as `''`, not null, on a pooled connection.) Transaction-local settings are safe behind PgBouncer in transaction mode.
- **The app cannot forge log rows.** The trigger function is `SECURITY DEFINER`, owned by a log-writer role. The app role has `SELECT` only on `RowChange`, and `INSERT` and `SELECT` only on `OperationLog` and `ActivityEvent`. A trigger raises on `UPDATE`, `DELETE` and `TRUNCATE` of those three tables, and on any change to a `Comment` with `kind = system_changelog` (user comments stay editable), with one exception: setting `entry_id` to null, and changing nothing else, inside a `system.purge` operation (§4.6).
- **Rejected operations are logged.** The failed transaction is rolled back, then a short second transaction, at `READ COMMITTED` (under `SERIALIZABLE` the conflict would raise `40001` instead of returning no row), writes the `OperationLog` row with `status = rejected`, the `error_code` and the masked request, using `INSERT … ON CONFLICT (id) DO NOTHING RETURNING`. If the row already exists (a resend of the same UUID committed in between), it re-reads the row and answers with that stored outcome, so one UUID never gets two different answers. The API answers only after this row is committed; if it cannot be written, the client gets a retryable error and resends. The conflict review screen reads the stored request of rejected stale money edits.
- **Masking.** One per-table masking map is used by the trigger, by `ActivityEvent.before/after` and by `OperationLog.request`: IBAN to its last 4 characters (handbook §4.7: never logged in full); `PaymentDetails.fawran_mobile`, `User.phone_e164`, `User.email`, `Member.contact_phone` and `Member.contact_email` partly masked; `GroupInvite.token`, `GroupInvite.join_code`, `GuestSession.token_hash`, `Device.push_token`, `AuthIdentity.provider_uid`, `AuthIdentity.secret_hash`, session tokens and emailed codes left out.
- **Ids.** `OperationLog.txid` is the `xid8` from `pg_current_xact_id()` of the transaction that wrote the row; for a rejected operation that is the logging transaction, not the failed one. `RowChange.row_pk` is a JSON object of the key columns, so composite keys (`EntryShare`, `NotificationPref`) fit.
- **System work is logged.** Migrations, the purge job and the invariant monitor's fixes run with their own operation (`kind = system.*`, no actor). `ActivityEvent.actor_member_id` is null for those and for actors who are not members (for example a pending claimant).
- **The 60-second merge** of repeat edits by the same person happens when the feed is read and when notifications are batched, never before the write (spec §7 rule 6). Activity events and system comments carry `operation_id`, so the reader can group them.
- Reads are not logged.

### 4.5 Offline queue

Items are sent in order, each as its own operation. The first rejection stops the queue; the user resolves it (for example on the conflict review screen), then the rest are sent. The queue as a whole is not one transaction, because one bad item would then throw away all offline work.

### 4.6 The 1-year purge

Invariant 5 allows hard deletes only after 1 year. The purge job runs as a `system.purge` operation, so it is logged like everything else:
- It selects entries with `deleted_at` older than 1 year, and every entry of a group whose `Group.deleted_at` is older than 1 year (their own `deleted_at` may be null).
- It hard-deletes those `Entry`, `EntryShare` and `Attachment` rows and user `Comment` rows, then deletes the attachment objects in a follow-up job.
- System change-log comments are kept: `Comment.entry_id` is `ON DELETE SET NULL`, the one change the append-only trigger allows, and only in a `system.purge` operation (§4.4).
- The log tables are not touched, so `RowChange` and `ActivityEvent` still hold the purged values (the purge's own deletes add before-images too). Whether old log payloads must be redacted for privacy is follow-up 6 in §7; redaction would be a logged `system.redact` operation and an explicit exception to invariant 5.

## 5. Changes from the handbook drawing

| Handbook (Figure 6.1) | This model | Reason |
|---|---|---|
| `EntryShare.member_id` | `EntryShare.participant_id` | Non-group entries need a target without a group (spec §6) |
| `Member.user_id` (null = placeholder) | `Member.participant_id`; `Participant.kind` and `user_id` | Same reason; one identity across groups; guests and placeholders must be told apart for claims |
| No guest browser table | `GuestSession` **(new)** | Session, expiry, revoke (spec §6) |
| `Group.archived_at` used for per-user archive | `MemberPrefs` **(new)** for pin, mute, archive | Per-user flags had no home (spec §6) |
| Placeholder claimed at once | `ParticipantClaim` **(new)** with Owner approval and release | Spec §7 rule 5, §9 |
| `GroupInvite` keyed by group, reset in place | one row per invite, revoked on reset | Old links and codes must still be recognised and never reused |
| `Member.joined_at` only | adds `join_seq` | Members added in one transaction share a timestamp |
| `payment_status`: recorded, confirmed, disputed | adds `voided` | Payee or Owner can void (spec §9) |
| `Entry.type`: expense, payment, income, transfer | expense, payment, `write_off` **(new)** | Write-off for leavers (spec §9); income and transfer are deferred (PF-15, PF-16) |
| `split_method`, `split_input` | adds `split_algo_version` | Spec §10 Q3 |
| `Entry.group_id` null = non-group | `NOT NULL` in MVP | Friends and non-group entries are a fast follow (spec §9) |
| `Member.role` owner, editor, viewer | owner, editor | Viewer is v1 (spec §9) |
| `Group.type` trip, home, couple, other | adds `work` | Screen 14 |
| `Friendship(user_a, user_b, created_at)` | not in MVP; when added, it gets a `status` (pending/accepted) | Spec §6, §9 |
| No transaction log; activity merged in a buffer before the write | `OperationLog` and `RowChange` **(new)**; `operation_id` on `ActivityEvent` and `Comment`; merge at read time | Strict atomicity and a log for every transaction (spec §7 rules 6, 8, 9) |

## 6. Left out of the MVP (v1 or fast follow)

- Tables: `Friendship` (fast follow), `EntryItem` and `EntryItemAssignee` (receipt scan, itemized split), `Recurrence`, `FxRate`, `Reminder`.
- `Group` columns: `convert_to_base`, `lock_mode`, `reminder_rule`, `whiteboard`.
- `Entry` columns: `fx_rate_to_base`, `fx_rate_date`, `recurrence_id`, `linked_payment_group_id`.

## 7. Builder's calls and follow-ups (accepted with the model, 2026-12-03)

1. **User to Participant is one-to-many.** A user has their own participant plus any placeholders they claimed, so cross-group totals join on `Participant.user_id`. The alternative is to re-point claimed `Member` rows to the user's own participant, which would rewrite `EntryShare` history; rejected here because history must not change.
2. **Audit columns point at `Member`** (`Entry.created_by`, `ActivityEvent.actor_member_id`, `Attachment.uploaded_by`). This matches the handbook but will need a `Participant` reference once non-group entries arrive.
3. **Auth runtime state is not drawn.** Sessions and refresh tokens (device guests and signed-in users), emailed verification and password-reset codes (6 digits, 5-minute expiry, 5 wrong attempts then a 15-minute lock, the handbook's OTP limits applied to email) should be Postgres tables so every issue and attempt is logged under §4 (codes, tokens and password hashes left out). Rate-limit counters (join 10/min/IP, code sends, sign-in attempts, claims) are not records; a counter in Postgres or a cache is the builder's call.
4. **Notification batching** (60 s hold, more than 5 events in 10 minutes become one summary, quiet hours) runs in the Postgres job queue, not in a table drawn here.
5. **`NotificationPref.quiet_start/quiet_end`** sit on every (event, channel) row in the handbook; a single per-user quiet-hours setting may be cleaner.
6. **Log retention and privacy.** `RowChange`, `ActivityEvent` and `OperationLog.request` keep values forever (invariant 5), including names and purged entries. Check against Qatar Law 13 of 2016 with the hosting-region review (HANDOFF §6.10); the option is a logged redaction of personal fields in old rows that keeps amounts and keys (§4.6).
7. **Log volume.** Every write adds an `OperationLog` row and one `RowChange` per changed row (an expense for 10 people is about 12 rows). Fine for the beta; partition the log tables by month before launch.
8. **Write-off allocation** (§2) is provisional until screen 44's open point is decided.
