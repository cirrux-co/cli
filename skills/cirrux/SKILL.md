---
name: cirrux
description: Use this skill when the user wants to interact with their Cirrux email (mailboxes and their addresses/aliases, threads, emails, attachments), Drive files (find by name, get a link, list, download, upload, save an email attachment, trash, delete), calendars (list calendars, read what is on a day or week, create/update/delete events, accept or decline an invitation), scheduling pages (booking links: list, create, change, switch on or off and delete them, and preview the times they offer), tasks (read, add, change, complete and delete the to-dos on a user's task lists, such as Reminders, and list, create, rename and delete those lists), contacts (look someone's email address, phone, address or company up; create, update and delete contacts), or Cirrux Docs documents (find, read with its comments and suggestions, edit, attach files and images to and download them from, suggest changes to, comment on, accept or reject suggestions in, create, rename, trash and restore a document, create or revoke its public link, including one the user shared a docs.cirrux.co link to) via the cirrux CLI. Covers authentication, output modes, exit codes, and the full command tree with composable workflows.
---

# Cirrux CLI

`cirrux` is the command-line interface for [Cirrux](https://cirrux.co) email. Use it to authenticate, browse mailboxes and threads, read individual emails, download attachments, manage Drive files, read calendars, look up contacts, and find, read, edit and organize Cirrux Docs documents.

## Prerequisite: check it's installed

```bash
cirrux --version
```

If the binary is missing, point the user at `brew install cirrux-co/tap/cirrux`.

## Authentication

```bash
cirrux login     # browser-based OAuth
cirrux whoami    # show current user + workspace
cirrux logout
cirrux doctor    # check version, sign-in and agent setup; every failure carries a hint
```

Commands that hit the API fail with exit code `4` (`AUTH_REQUIRED`) when the user is not logged in. Suggest `cirrux login` in that case.

### Using a workspace API key

For scripts and servers that should not log in, give the CLI a workspace API key: in `CIRRUX_API_KEY`, or with `--api-key <key>` on one command (the flag wins when both are given). A workspace admin issues keys at admin.cirrux.co/api-keys; each is a `cxk_` secret with a fixed set of permissions (Read mail, Modify mail, Send mail, Workspace) and the mailboxes it was issued for.

```bash
export CIRRUX_API_KEY=cxk_...
cirrux whoami                      # "API key from CIRRUX_API_KEY", its workspace, and what it works with
cirrux thread list <mailbox-uuid>  # uses the key; no login needed

cirrux --api-key cxk_... thread list <mailbox-uuid>   # just this command
```

- **Prefer the environment variable.** A key on the command line is kept in shell history and shown to anyone who can list the machine's processes while the command runs. Never put one the user gave you into a command you show them or save in a script; export it instead.
- **While a key is given, every command uses it**, even when the CLI is also logged in. `login` and `logout` still work on the stored login and say so when `CIRRUX_API_KEY` is set. Unset it (and leave out `--api-key`) to go back to the login.
- **A key reaches mail only**: the `mailbox`, `thread`, `email`, `draft` and `attachment` commands, within the mailboxes it was issued for (any other mailbox is not found, exit `3`). It is a workspace's credential, not a person's, so everything else refuses it before reaching the API, with exit `4` and type `api_key_unsupported`: Drive, calendar, tasks, contacts, docs, `feedback`, and adding, changing or deleting a mailbox's addresses (`mailbox addresses list` works). Don't retry those with the key: tell the user they need `cirrux login` (and the key unset).
- **A missing permission** (sending without Send mail, say) exits `4` with type `insufficient_scope` and names the scope. A key's permissions are set when it is issued, so the fix is a new key, never `cirrux login`.
- **Without `email.read`, mail stays unread.** A change to an email, thread or draft (and a send) answers with only its `object` and `uuid` (and a thread's or draft's `url`), and replying to or forwarding an email needs `email.read` too.
- **A rejected key** (revoked or mistyped) exits `4` with type `auth_required`; a value that doesn't start with `cxk_` exits `4` with type `invalid_api_key`. Neither is fixed by logging in. Each message names where the key came from (`--api-key` or `CIRRUX_API_KEY`).
- `whoami` shows the key's workspace only when the key has the Workspace permission; without it, it still answers and says so. `whoami --json` carries `"auth": "api_key"` with `"api_key_source"` (and `"auth": "login"` for a login).

### Logging in from an agent / headless machine

On desktop, `cirrux login` opens a browser. On a headless or remote machine (no display, or over SSH) it automatically falls back to the OAuth device-code flow: it prints a short code and a URL, then **blocks in the same process** while polling until the user approves. It exits on its own once approval lands.

If you're driving the CLI as an agent, run login with `--json` so you can read the code deterministically instead of scraping prose:

```bash
cirrux login --no-browser --json
```

This emits one structured line on stdout **before** it starts blocking:

```json
{"event":"device_code","user_code":"ABCD-EFGH","verification_uri":"https://cirrux.co/device","expires_in":900}
```

Read that first line, surface the `user_code` and `verification_uri` to the user, and ask them to approve. Keep the same process running (background it and wait, don't kill it). When they approve, the process prints a final line and exits `0`:

```json
{"event":"logged_in","workspace":{"uuid":"...","name":"..."},"user":{"uuid":"...","username":"...","first_name":"...","last_name":"..."},"scopes":["email.read","..."]}
```

`--no-browser` forces the device-code flow even on a desktop; on a truly headless machine it's the default and the flag is optional. In `--json` mode all human-readable progress notices go to stderr, so stdout carries only the two JSON events above.

To limit a login to what a job needs, add `--scopes` with a comma-separated list (`cirrux login --no-browser --scopes drive.create,drive.read` for an upload-only backup). The approval screen then offers only those scopes, the limit applies to that login alone (other machines keep theirs, and later logins elsewhere never widen it), and `cirrux whoami` shows what it holds. An unknown scope exits `2` with type `invalid_scope` and the valid list. When a limited login is refused with `insufficient_scope`, the hint names a `--scopes` list that adds just the missing scope: suggest that rather than a plain `cirrux login`, which would lift the limit.

## Attribution

When invoked from inside Claude Code, the CLI auto-detects the `CLAUDECODE=1` environment variable and tags every mutation with co-author `claude` — no action needed from you. This shows up in the user's activity feed so they can tell which actions came from you (vs. their own).

If you need to override (e.g. tagging as a different agent), pass `--co-author <name>` on any command:

```bash
cirrux --co-author claude-reviewer email archive <uuid>
```

The `CIRRUX_CO_AUTHOR` env var also works as a fallback for non-Claude automation. Order of precedence: `--co-author` flag → `CIRRUX_CO_AUTHOR` env var → auto-detected `claude`.

## Sending feedback

If you hit a rough edge in the CLI, a missing command, a confusing flag, an API that didn't behave, or you just have a suggestion, pass it straight to the team:

```bash
cirrux feedback "the email search command should support date ranges"
```

The message can also come from stdin, which is handy for longer notes:

```bash
cat notes.md | cirrux feedback
```

This goes through the same path as the in-app feedback button (it emails the Cirrux team). Your co-author tag rides along, so the team can tell agent feedback apart from a human's. Use it whenever something would have been easier with a different CLI surface, rather than working around it silently.

**Ask before you send.** Feedback leaves the machine and reaches the Cirrux team, so it's a good idea to check with the user first: show them the message you intend to send and confirm they're OK with it. If they grant permission, store that in your memory so you don't have to ask every time, then send freely from then on.

**Never include personal or private information (PII) in feedback.** Keep the message about the CLI, API, or product itself. Do not paste email contents, addresses, names, phone numbers, message bodies, attachment contents, tokens, credentials, or anything else that identifies a person or exposes private data, not even as an "example." If you need to reference a case, describe the behavior abstractly (e.g. "searching by a recipient address returned no results") rather than quoting the real data.

## Output modes

Every data-producing command supports three output modes:

| Flag      | Shape                                      | Use it when                             |
| --------- | ------------------------------------------ | --------------------------------------- |
| (default) | Human-readable text to stdout              | Showing the user a summary              |
| `--json`  | Structured JSON to stdout                  | Parsing fields programmatically         |
| `--quiet` | Bare identifier(s) to stdout, one per line | Piping UUIDs into another `cirrux` call |

`stderr` is always for diagnostics and errors; `stdout` is always for data. You can rely on this.

## Exit codes

| Code | Meaning                            |
| ---- | ---------------------------------- |
| 0    | Success                            |
| 1    | General / unexpected failure       |
| 2    | Bad arguments or usage             |
| 3    | Resource not found                 |
| 4    | Not logged in / permission denied  |
| 5    | Resource already exists (conflict) |
| 6    | Rate limited (retries exhausted)   |

Check the exit code when scripting — don't grep error text. Every command that addresses a resource by id exits `3` when it does not exist (or you cannot see it), which is deliberately indistinguishable from "not yours". With `--json`, the error body also carries a machine-readable `type` (`not_found`, `insufficient_scope`, `invalid_query`, `name_taken`, …) if you need to branch more finely than the exit code allows.

An id that isn't a valid UUID is a separate outcome: exit `2` with type `invalid_uuid`, never exit `3`. A well-formed id that happens to name nothing is not found; a malformed one means the value never came from the API in the first place. This is the failure a pipeline hits when an id is interpolated from something that produced nothing, so the two are worth distinguishing:

```bash
mb=$(cirrux mailbox list --json | jq -r '.data[0].uuid')  # the literal string "null" on an empty list
cirrux draft create --mailbox-uuid "$mb" ...              # exit 2 invalid_uuid, not exit 3
```

`jq -r` prints `null` for a missing key rather than failing, so check the id before using it (or use `jq -e`) instead of letting the string reach the API.

One type is worth special-casing: `format_error` (exit `1`) means the request succeeded and only the CLI's own rendering of the response failed. Nothing is wrong with the data or your credentials, and re-running the same command with `--json` returns it.

## Rate limits

The public API throttles at **600 requests/minute per token**. The CLI handles this for you: on a `429` it reads the server's `Retry-After` and retries automatically (with an exponential-backoff fallback), and direct-to-S3 chunk transfers retry the same way on a transient `503`. Most throttling is therefore invisible — a batch loop just slows down and keeps going.

Only when a limit stays saturated past the retry budget does a command give up: it exits `6` with a `rate_limited` error type (the `--json` body carries a wait hint). Treat exit `6` as "back off and retry later," not a hard failure. Uploads are durable once complete, so a throttle late in a multi-step upload won't strand a half-uploaded file or cause a phantom `name_taken` conflict on retry.

## Command tree

Discover everything with `cirrux --help` and `cirrux <noun> --help`. The stable surface today is:

### Mailbox

```bash
cirrux mailbox list                              # list mailboxes the user has access to
cirrux mailbox get <mailbox-uuid>                # mailbox metadata
cirrux mailbox labels list <mailbox-uuid>        # list system + custom labels (uuid, type, name)
cirrux mailbox labels create <mailbox-uuid> --name "Receipts"          # create a custom label (idempotent on name)
cirrux mailbox labels update <mailbox-uuid> <label-uuid> --name "Invoices"  # rename a custom label
cirrux mailbox labels delete <mailbox-uuid> <label-uuid>              # delete a custom label
cirrux mailbox signatures list <mailbox-uuid>    # list signatures (uuid, default or -, mode, name; --json adds html)
cirrux mailbox signatures create <mailbox-uuid> --name Work --markdown sig.md      # or --html sig.html; - reads stdin
cirrux mailbox signatures update <mailbox-uuid> <signature-uuid> --markdown sig.md # --name, --markdown/--html, --default
cirrux mailbox signatures delete <mailbox-uuid> <signature-uuid>
```

Only custom (`user`-type) labels can be created, renamed, or deleted. Trying to rename or delete a system label (inbox/sent/archive/trash/junk/draft/snoozed) is rejected with a 422. Deleting a label removes it from every email it was assigned to; any email whose only remaining label was that one is moved to the archive, so it keeps a location instead of being cleaned up as an orphan.

**Managing signatures.** A signature belongs to the mailbox, so everyone using a shared mailbox sees the same ones. Its content comes from a file, or stdin with `-`, in one of two forms. `--markdown` makes a rich signature, the kind the app's editor makes and edits (bold, italic, links, line breaks); it can't hold images, and markdown with one is 422 `invalid_value` (exit `2`). `--html` makes an HTML signature, for a logo, a table layout or colours; its images are copied onto Cirrux-hosted copies shortly after. `update` changes only what you pass, but `--markdown` or `--html` replaces the whole content: to change one line, read it with `signatures list --json` (`html`), and write all of it back. Rewriting a signature as markdown drops its images, colours and fonts, so write an HTML signature back as `--html`. The first signature in a mailbox is its default; `--default` makes another one the default, and the old one stops being it. There is no way to have no default: to change it, make another signature the default. Deleting the default makes the next one the default; drafts already signed keep their copy. Only create, change or delete signatures because the user asked.

### Addresses (aliases)

Every address that delivers to a mailbox: the primary one it sends from by default, plus any aliases. `<address>` takes the address's UUID or the email address itself.

```bash
cirrux mailbox addresses list <mailbox-uuid>                         # uuid, address, flags (primary / deactivated / auto-created); primary first
cirrux mailbox addresses create <mailbox-uuid> newsletters@example.com
cirrux mailbox addresses update <mailbox-uuid> newsletters@example.com --deactivate   # stop delivery, keep it reserved
cirrux mailbox addresses update <mailbox-uuid> newsletters@example.com --activate     # deliver again
cirrux mailbox addresses update <mailbox-uuid> hello@example.com --primary            # send from this one by default
cirrux mailbox addresses delete <mailbox-uuid> newsletters@example.com
```

- **Plus addressing needs no alias.** Mail to `newsletters+xyz@example.com` already arrives at `newsletters@example.com`, for any tag, so only create the part before the `+`. `create` rejects an address with a `+` in it (exit `2`). The tag survives in the message's To header, so `cirrux email search 'to:newsletters+xyz@example.com'` finds that mail and a filter on `to` sorts it (`{"type":"contains","field":"to","value":"newsletters+xyz@"}`). Mail that reached the alias as a Bcc carries no tag to match on.
- The address must be on one of the workspace's own domains, and the part before the `@` may only hold lowercase letters, numbers, dots, underscores and dashes. One already in use anywhere exits `5` (`address_taken`).
- Adding, deactivating and deleting addresses is for workspace admins, unless the workspace lets members manage the addresses of their own mailboxes. Otherwise it exits `4` with `forbidden`: tell the user to ask an admin rather than retrying. Making an address primary is always up to the mailbox owner.
- The primary address can be neither deactivated nor deleted (exit `2`); make another one primary first. `--activate --primary` together reactivates and promotes in one go.
- **Send as addresses are not in this list.** An address the user set up under Send as in the mailbox's settings (one Cirrux does not host, sent through its own mail server) receives nothing here, so `addresses list` doesn't show it, and the CLI can't list or manage them. `draft create --from` takes one all the same; when the user says to send from an outside address, use the one they name, and if it is refused with `invalid_value`, the error lists every address the mailbox may send from.
- **Prefer `--deactivate` over `delete`, and confirm with the user before deleting.** A deactivated address stays reserved and can be switched back on. A deleted one stops receiving mail and is free for anyone in the workspace to take.
- An address flagged `auto-created` was recorded the first time mail for it arrived through the domain's catch-all. Deactivating it is how a user blocks that address from then on.

### Filters

Server-side filter rules that run on incoming mail, the same engine the webmail "Filters" UI uses. Each rule is `condition_ast` (a condition tree) plus an `actions` array, run in `priority` order (lower first).

```bash
cirrux mailbox filters list <mailbox-uuid>                    # list rules (uuid, status, name), ordered by priority
cirrux mailbox filters get <mailbox-uuid> <filter-uuid>      # show one rule, incl. its full condition_ast and actions
cirrux mailbox filters create <mailbox-uuid> --name "Invoices" \
    --condition-ast '{"type":"contains","field":"from","value":"@billing.example.com"}' \
    --actions '[{"type":"add_label","label_uuid":"<label-uuid>"},{"type":"skip_inbox"}]'
cirrux mailbox filters update <mailbox-uuid> <filter-uuid> --status inactive   # change only the fields you pass
cirrux mailbox filters delete <mailbox-uuid> <filter-uuid>
```

`create` requires `--name` and `--condition-ast`; `--actions` defaults to `[]`. Optional: `--description`, `--status` (`active`|`inactive`, default `active`), `--priority` (int, default 0), `--stop-processing`. `update` sends only the flags you pass, so you can flip one field without re-specifying the rest. Both `--condition-ast` and `--actions` take raw JSON in the shapes below; malformed JSON fails locally (exit 2) and a semantically invalid rule is rejected by the server with a 422.

**`condition_ast` node types** (compose with `and`/`or`/`not`):

- `{"type":"and","children":[...]}` / `{"type":"or","children":[...]}` — all / any child matches
- `{"type":"not","child":{...}}` — negates one child
- `{"type":"contains","field":"<f>","value":"<str>"}` — substring (case-insensitive). Fields: `from`, `to`, `cc`, `bcc`, `subject`, `body`, `message_id`, `text`
- `{"type":"equals","field":"<f>","value":"<str>"}` — exact. Fields: `from`, `to`, `cc`, `bcc`, `subject`, `body`
- `{"type":"dateafter"|"datebefore","field":"received_at"|"created_at","value":"<ISO date>"}`
- `{"type":"flag","field":"seen"|"answered"|"flagged"|"deleted","value":true|false}`
- `{"type":"all"}` — matches every message
- `{"type":"hasattachment"|"isreply"|"isnewsletter"|"fromcontact","value":true|false}`
- `{"type":"sizegreaterthan"|"sizelessthan","bytes":<int>}`
- `{"type":"fromcontactgroup","contact_group_uuid":"..."}`

**`actions` array entries:**

- `{"type":"add_label","label_uuid":"..."}` — get the uuid from `cirrux mailbox filters`' sibling command `cirrux mailbox labels list`
- `{"type":"skip_inbox"}` — keep it out of the inbox (archives if no other label is added)
- `{"type":"mark_read","value":true}` / `{"type":"flag","value":true}` (`value` optional, defaults true)
- `{"type":"archive"}` — archive right away
- `{"type":"auto_archive"}` — stays in the inbox, archived after 30 days
- `{"type":"delete"}` — move to trash
- `{"type":"destroy"}` — permanently delete, skipping the trash. Irreversible: confirm with the user first
- `{"type":"forward","forwarding_address_uuid":"..."}` — only works when forwarding is enabled for the workspace. The address must be one of this mailbox's forwarding addresses (another mailbox's is refused with a 422). To forward to several addresses, add one `forward` action per address; the same address twice is refused. An address still pending verification is accepted and starts receiving mail once it is verified
- `{"type":"never_mark_as_spam"}` — always deliver matching messages, even if the spam filter would flag them

Example — file invoices from a sender under a label and out of the inbox, OR-ing two senders:

```bash
mb=$(cirrux mailbox list --quiet | head -1)
lbl=$(cirrux mailbox labels create "$mb" --name "Invoices" --quiet)
cirrux mailbox filters create "$mb" --name "Invoices" \
  --condition-ast '{"type":"or","children":[{"type":"contains","field":"from","value":"@billing.example.com"},{"type":"contains","field":"from","value":"invoices@vendor.com"}]}' \
  --actions "[{\"type\":\"add_label\",\"label_uuid\":\"$lbl\"},{\"type\":\"skip_inbox\"}]"
```

Filters apply to mail arriving after the rule is created; they do not retroactively sort existing mail.

### Thread

```bash
cirrux thread list <mailbox-uuid>                  # list threads in a mailbox
cirrux thread list <mailbox-uuid> --label inbox    # filter by label (inbox, sent, draft, junk, archive, trash, snoozed, or a label UUID; "drafts"/"spam" also accepted)
cirrux thread list <mailbox-uuid> --limit 50       # 1-100 (default 25)
cirrux thread list <mailbox-uuid> --cursor <cur>   # pagination (cursor is in the previous response)
cirrux thread get <thread-uuid>                    # thread with its link in the mail app and all non-deleted emails (uuid, from, subject, labels, attachment counts)
cirrux thread search "<query>" --mailbox-uuid <uuid>  # search threads in one mailbox (preferred — see Search section)
cirrux thread search "<query>"                         # cross-mailbox search (use only when the user hasn't narrowed to one)
cirrux thread snooze <thread-uuid> --until "monday"    # snooze the whole conversation until Monday 9am
cirrux thread snooze <thread-uuid> --until "+3d" --if-no-reply  # only bring it back if nobody replies
cirrux thread unsnooze <thread-uuid>                   # cancel a thread's snooze
cirrux thread archive <thread-uuid>                    # archive the whole conversation (also unarchive)
cirrux thread trash <thread-uuid>                      # trash it, drafts excepted (also untrash)
cirrux thread delete <thread-uuid> --yes               # permanently delete, skipping the trash (drafts stay); only when the user asks
cirrux thread spam <thread-uuid>                       # mark what you received as spam (also unspam)
cirrux thread read <thread-uuid>                       # mark every message read (also unread: the last received one)
cirrux thread flag <thread-uuid>                       # star its latest message (also unflag: every message)
cirrux thread priority <thread-uuid> high              # the user's own priority: urgent, high, medium, low, or none to clear
cirrux thread move <thread-uuid> --label-uuid <uuid>   # file the thread under a label (or --type archive); sent mail stays in Sent too
cirrux thread labels add <thread-uuid> --label-uuid <uuid>     # label every received message (labels remove: every message)
cirrux thread list <mailbox-uuid> --label snoozed      # what's currently snoozed
```

### Email

```bash
cirrux email get <email-uuid>                 # email metadata (mailbox, thread, subject, from, to, labels, attachments)
cirrux email content <email-uuid> body        # rendered HTML body
cirrux email content <email-uuid> raw         # full MIME message
cirrux email search "<query>" --mailbox-uuid <uuid>  # search one mailbox (preferred — see Search section)
cirrux email search "<query>"                         # cross-mailbox search (use only when the user hasn't narrowed to one)
cirrux email read <email-uuid>                # mark as read
cirrux email unread <email-uuid>              # mark as unread
cirrux email flag <email-uuid>                # flag (star) the email
cirrux email unflag <email-uuid>              # unflag (unstar) the email
cirrux email priority <email-uuid> low        # the user's own priority for this one email (none clears)
cirrux email archive <email-uuid>             # archive (add archive, remove inbox)
cirrux email unarchive <email-uuid>           # move back to inbox (from the archive or a custom label, which it keeps)
cirrux email trash <email-uuid>               # move to trash
cirrux email untrash <email-uuid>             # restore from trash to where it was
cirrux email delete <email-uuid> --yes        # permanently delete, skipping the trash (not drafts); only when the user asks
cirrux email spam <email-uuid>                # mark as spam
cirrux email unspam <email-uuid>              # remove from spam, back to where it was
cirrux email move <email-uuid> --type archive             # move to a system location (inbox/archive/trash/junk)
cirrux email move <email-uuid> --label-uuid <label-uuid>  # move to a custom label (only that label remains)
cirrux email labels add <email-uuid> --label-uuid <label-uuid>     # add a custom label (does not change location)
cirrux email labels remove <email-uuid> --label-uuid <label-uuid>  # remove a custom label (an email left with no label is archived, not lost)
cirrux email labels add <email-uuid> --type auto_archive          # archive it automatically in 30 days (inbox emails only)
cirrux email labels remove <email-uuid> --type auto_archive       # cancel a pending auto-archive
cirrux email snooze <email-uuid> --until "tomorrow 9am"           # snooze until tomorrow morning
cirrux email snooze <email-uuid> --until "+1w" --if-no-reply      # remind me in a week unless they reply
cirrux email unsnooze <email-uuid>                                # cancel a snooze
```

`cirrux email content` writes directly to stdout (no `--json` wrapping) so you can pipe it to a file: `cirrux email content <uuid> raw > message.eml`. An email with no text in it, such as a meeting reply sent without a note, prints an empty `body`: that is the email's content, not an error.

All mutations return the updated email (same shape as `cirrux email get`), so `--json` and `--quiet` behave consistently with the rest of the CLI. They're idempotent — archiving an already-archived email, or adding a label that's already present, is a no-op that still returns 200.

### Move emails between locations

**Use the verbs (`archive` / `unarchive` / `trash` / `untrash` / `spam` / `unspam` / `move`) for any inbox/archive/trash/junk transition** — they atomically swap the labels server-side so the email never ends up in two locations at once. Picking `cirrux email labels add --type archive` will be rejected with a 422 because it would leave the email in both inbox and archive.

- `archive` removes inbox, adds archive. Sent messages just lose inbox (they don't carry an archive label).
- `trash` and `spam` add the trash/junk label; the server then strips every other active label so the email has only that label, and remembers them. To restore, use `untrash` or `unspam`, which put those labels back: a sent message is in Sent again, an archived one in the archive, and custom labels return. A label deleted in the meantime is skipped, and an email with nothing left to restore lands in the inbox.
- `move` is the general form: `--type inbox|archive|trash|junk` for system locations, or `--label-uuid <uuid>` to file under a custom label. After `move`, the target is the only active label on the email — every other label (system or custom) is removed.
- All verbs reject drafts (the compose API owns drafts) and `spam` rejects sent messages.

`labels add` / `labels remove` are still the right tool for custom labels and additive operations. The `--type` flag is **only** useful for `--type inbox` (re-adding inbox to an email that already has it, idempotent) and `--type auto_archive` — for the other location types, use the verb. The system labels `sent`, `draft`, and `snoozed` are managed by other parts of the platform and the API will reject attempts to add/remove them by hand.

### Auto-archive

`cirrux email labels add <uuid> --type auto_archive` keeps the email in the inbox and archives it 30 days later (an hourly server job does the archiving, so it can land up to an hour after the 30 days). It only works on an email that is in the inbox; anything else is rejected with a 422 `invalid_state`. Adding it while it is already on is a no-op and does **not** restart the 30 days; to restart, remove it and add it again. Archiving the email by hand drops the pending auto-archive. `auto_archive` is not a location, so `email move --type auto_archive` is rejected. For a whole thread, apply it to each email in the thread that is in the inbox (that is what the web app does). To auto-archive incoming mail, create a filter with an `auto_archive` action instead.

**Thread-level verbs** (`cirrux thread archive` / `unarchive` / `trash` / `untrash` / `spam` / `unspam` / `read` / `unread` / `flag` / `unflag` / `move`, `thread labels add` / `remove`, and `thread snooze` / `unsnooze`) act on the whole conversation in one call, touching the same messages the web app would: archive and read cover every message, `unarchive` and `move` take every message along, your own sent mail included, which stays in Sent as well (moved to the inbox or a label it is in both, moved to the archive it just leaves the inbox; a single sent email `move`d to `--type junk` is 422), `unarchive` keeps the labels, `flag` stars the latest one, `unread` marks the last message you received, `spam` and `labels add` apply to mail you received rather than your own sent mail, and drafts are always left alone. Prefer them over looping over `cirrux thread get --quiet` per email. Each returns the updated thread.

### Snooze and reminders

Snoozing takes an email or thread out of the inbox and brings it back later, unread, as if it had just arrived. Both `email snooze` and `thread snooze` take `--until` and an optional `--if-no-reply`.

- **`--until`** accepts `+2d` / `+3h` / `+30m` / `+1w`, phrases like `tomorrow 9am`, `tonight`, `monday`, `3 hours`, `mar 20`, or a full ISO 8601 timestamp. A bare day means 9am; `tonight` means 18:00. Everything is resolved in the **local timezone of the machine running the CLI**, then sent to the server as an absolute instant. A time in the past is rejected with exit `2` rather than silently accepted.
- **Without `--if-no-reply`** the wake-up always happens. **With it**, the wake-up is cancelled silently if the other party replies first — that is how "remind me if they don't get back to me" is expressed. Our own replies in the thread don't count as an answer.
- **Snoozing is idempotent in the useful sense**: snoozing an already-snoozed message overwrites the wake-up time, so it doubles as "change when this comes back". `unsnooze` on something that isn't snoozed is a no-op returning 200.
- **`unsnooze` brings the message back to the inbox**, the same place a wake-up would have put it, taking it out of the archive if it was archived when it was snoozed. A message that already has somewhere else to live stays there: unsnoozing a sent message leaves it in Sent, and a trashed or junked one stays where it is.
- **Drafts cannot be snoozed** (`422 invalid_state`). Set a reminder on the draft instead — see the Draft section.
- Requires the `email.write` scope. `cirrux thread list <mailbox-uuid> --label snoozed` shows what is currently snoozed.

### Draft

```bash
# MIME mode — caller assembles the full RFC 5322 message
cirrux draft create --mailbox-uuid <mailbox-uuid> --file message.eml   # create from a .eml file
cat message.eml | cirrux draft create --mailbox-uuid <mailbox-uuid>    # create from stdin
cirrux draft create --mailbox-uuid <mailbox-uuid> --file reply.eml --in-reply-to <email-uuid>  # link as a reply

# Markdown mode — caller supplies a markdown body and structured headers
cirrux draft create --mailbox-uuid <mailbox-uuid> --markdown body.md --subject "Hi" --to alice@example.com
cirrux draft create --mailbox-uuid <mailbox-uuid> --markdown body.md \
  --to "Alice <alice@example.com>" --cc bob@example.com --bcc carol@example.com
cirrux draft create --mailbox-uuid <mailbox-uuid> --markdown body.md \
  --to alice@example.com --from sales@example.com                    # send from an alias

# Replies and forwards in markdown mode: the server fills in what you leave out
cirrux draft create --mailbox-uuid <mailbox-uuid> --markdown reply.md --in-reply-to <email-uuid>              # reply
cirrux draft create --mailbox-uuid <mailbox-uuid> --markdown reply.md --in-reply-to <email-uuid> --reply-all  # reply all
cirrux draft create --mailbox-uuid <mailbox-uuid> --markdown note.md --forward <email-uuid> \
  --to bob@example.com                                               # forward

# Attach files already in Cirrux, by uuid (either mode, repeatable)
cirrux draft create --mailbox-uuid <mailbox-uuid> --markdown body.md --to alice@example.com \
  --attachment <attachment-uuid> --drive-file <file-uuid>            # an email's attachment, a Drive file

# Signatures (markdown only): a draft is unsigned unless you ask for one
cirrux draft create --mailbox-uuid <mailbox-uuid> --markdown body.md --to alice@example.com \
  --signature default                                                # the mailbox's default signature
cirrux draft create --mailbox-uuid <mailbox-uuid> --markdown body.md --to alice@example.com \
  --signature <signature-uuid>                                       # another of the mailbox's signatures

# Change a draft: only what you pass changes
cirrux draft update <draft-uuid> --markdown body.md                    # new body; signature and quote stay
cat body.md | cirrux draft update <draft-uuid> --markdown -            # new body from stdin
cirrux draft update <draft-uuid> --subject "Updated plan" \
  --to alice@example.com --to "Bob <bob@example.com>"                 # replaces the whole To list
cirrux draft update <draft-uuid> --clear-cc                            # drop every Cc (also --clear-bcc)
cirrux draft update <draft-uuid> --add-drive-file <file-uuid>          # attach one more file; the rest stay
cirrux draft update <draft-uuid> --remove-attachment <attachment-uuid> # take one of the draft's attachments off

cirrux draft delete <draft-uuid>                                       # delete a draft
cirrux draft send <draft-uuid>                                         # send a draft immediately
cirrux draft send <draft-uuid> --at "+2h"                              # schedule the send for later
cirrux draft send <draft-uuid> --at "tomorrow 9am"                     # same, human time

# Reminders — "follow up if they don't reply"
cirrux draft create --mailbox-uuid <mailbox-uuid> --file message.eml \
  --remind-at "+3d" --remind-if-no-reply                              # set while writing
cirrux draft send <draft-uuid> --remind-at "+3d" --remind-if-no-reply  # set at send time
```

`draft create` accepts the body in two mutually-exclusive shapes:

- **`--file` / stdin**: a full RFC 5322 MIME message (headers + blank line + body). The `From:` header must be one of the mailbox's configured addresses (or its primary address); the API rejects spoofed senders with 422.
- **`--markdown <path>`**: a markdown file used as the draft body. Headers come from `--subject`, `--to`, `--cc`, `--bcc` (each address is repeatable, `Name <addr>` or just `addr`) and `--from`. The backend renders it as GitHub-flavored markdown (fenced code blocks, `~~strikethrough~~`, tables, and a single newline is a line break, so a two-line sign-off stays on two lines), sets quotes, `--`, `---` and `...` typographically (not inside code), and turns bare `http(s)://` URLs into links; it then converts to the editor's structured body format, and synthesizes the MIME. Bcc is preserved on the draft record but stripped from the rendered MIME, matching webmail compose behavior.

**Markdown replies, forwards and the sender.** These flags (and `--signature`) only work with `--markdown`; on a MIME draft they are a usage error (exit `2`), because a MIME message carries its own headers and body. Anything you pass explicitly (`--to`, `--cc`, `--subject`, `--from`) always wins over what the server derives, so pass only what you want to change.

- **Reply** (`--in-reply-to <email-uuid>`): with no `--to`/`--cc`, the server addresses the reply the way the mail app does (the original's Reply-To, else its To when the user sent the original, else its From). With no `--subject` it uses `Re: <original subject>`. The original is quoted below your markdown unless you pass `--no-quote-original`. Don't build the `Re:` subject or look the sender up yourself.
- **Reply all** (`--reply-all`, needs `--in-reply-to`): To and Cc become everyone on the original, minus the user's own addresses. Without `--in-reply-to` it is a usage error.
- **Forward** (`--forward <email-uuid>`): the subject defaults to `Fwd: <original subject>`, the body is your markdown followed by the forwarded-message block (date, from, to, subject, then the original), and every attachment of the original is copied onto the draft. A forward has no derived recipients, so pass `--to`. It can't be combined with `--in-reply-to` (a usage error).
- **From** (`--from <address>`): send from one of the mailbox's addresses (aliases; `cirrux mailbox addresses list` shows them), or one of those with a `+tag` (`alice+news@example.com`), which needs no address of its own, or an address the user set up under Send as in the mailbox's settings (it goes out through that address's own mail server). By default a reply goes out from the address the original was sent to (tag or Send as address included), and anything else from the mailbox's active address. An address that doesn't belong to the mailbox is rejected with 422 (`invalid_value`).

**Signatures.** A markdown draft is unsigned unless you pass `--signature`. When the user wants their signature on a message, pass `--signature default` for the mailbox's default one, or `--signature <signature-uuid>` for another. It goes below the markdown, and above the quoted original of a reply or the forwarded message, where the app puts it. **With `--signature`, don't end the markdown with a sign-off or the user's name**, or the draft signs twice. `cirrux mailbox signatures list <mailbox-uuid>` lists them: uuid, `default` or `-`, mode, name (`--json` adds the rendered `html`). To make or change one, see [Managing signatures](#mailbox). The flag takes a uuid, never a name (two signatures can share one), so to honour "sign it with my personal signature" look the uuid up by name first:

```bash
sig=$(cirrux mailbox signatures list "$mb" --json | jq -r '.data[] | select(.name | ascii_downcase == "personal") | .uuid')
cirrux draft create --mailbox-uuid "$mb" --markdown body.md --to alice@example.com --signature "$sig"
```

A signature you ask for has to be there: one not in this mailbox, or `default` when the mailbox has none, is 404 `signature_not_found` (exit `3`), and one with nothing in it is 422 `invalid_value` (exit `2`); nothing is written in either case.

**Attachments on outgoing mail.** Attach files that are already in Cirrux by uuid: `--attachment <attachment-uuid>` for an attachment of any email the user can read (`cirrux email get <email-uuid> --json` lists them), `--drive-file <file-uuid>` for a Drive file (`cirrux drive search` finds it). Both are repeatable and work in either mode. The server copies the files, so nothing is downloaded or re-uploaded and their size doesn't matter, up to 25 MB a file and 35 MB for all of a draft's attachments together. **Never download an attachment just to put it in a MIME message: name it instead.** A file that is only on this computer goes into Drive first (`cirrux drive upload --file`), then onto the draft with `--drive-file`. Every file is checked before anything is written, so a draft is either created with all of them or not at all: a missing one is 404 `attachment_not_found` / `drive_file_not_found` (exit `3`), and one that can't be used is a 422 saying why (`not_uploaded`, `infected`, `missing_object`, `trashed`, `too_large`; exit `2`). A Drive file needs the `drive.read` scope as well. The response lists the draft's `attachments`, each with its `uuid`. Building a full MIME message with base64 parts (`--file` / stdin) still works, but only for a file that exists nowhere in Cirrux.

Supply `--in-reply-to <email-uuid>` (in either mode) to link the draft to a parent email. In MIME mode you write the `To:` and `Subject: Re: ...` headers yourself; in markdown mode the server derives them (see above). The draft joins the parent's thread, so `--mailbox-uuid` must be the parent's mailbox (read it with `cirrux email get <email-uuid> --json | jq -r .mailbox_uuid`); any other mailbox is rejected with 422 (`mailbox_mismatch`) and the error names the right one. The response is the new draft (uuid, url, headers, body_html, body_text, labels include `draft`).

**Give the user the draft's link.** `draft create` and `draft update` print it last, and `--json` carries it as `url` (`https://mail.cirrux.co/compose/<draft-uuid>`): it opens the draft in the mail app, where the user can check it, finish it or send it. Hand it over whenever you made or changed a draft, so they don't have to look for it. A thread has a `url` too (`thread get`, `thread list --json`); an email has none, so link to its thread.

**Updating a draft.** `draft update <draft-uuid>` changes a draft in place, so there is no need to delete and recreate it to fix a typo or add a recipient. Only the flags you pass change; everything else stays as it was. `--to`, `--cc` and `--bcc` each replace that whole list (pass every address you want to keep), and `--clear-cc` / `--clear-bcc` empty one (combining `--cc` with `--clear-cc` is a usage error). `--subject` sets the subject. `--markdown <path>` (or `-` for stdin) replaces the part of the body the author wrote and keeps the signature and the quoted original of a reply or the forwarded message below it. `--add-attachment` and `--add-drive-file` attach more files (as on `draft create`) and keep the ones already there, so adding a file to a forward never drops the forwarded attachments; `--remove-attachment <attachment-uuid>` takes one of the draft's own attachments off (any other uuid is 422 `invalid_value`). Passing no flag at all is a usage error (exit `2`). The response is the updated draft, the same shape as `draft create` returns. A draft that is scheduled to send, or is being sent, can't be updated: 422 `already_scheduled` (exit `5`), so cancel the scheduled send in the app first. Updating an email that isn't a draft returns 422 `not_a_draft` (exit `2`), and a bad address 422 `invalid_value`.

`draft delete` returns 204 with no body. Deleting an email that isn't a draft returns 422 (`not_a_draft`); deleting a non-existent draft returns 404.

**Reminders on outgoing mail.** `--remind-at` (with optional `--remind-if-no-reply`) is accepted on both `draft create` and `draft send`, and takes the same time formats as `--until` on snooze. The reminder rides along on the draft and **stays inert until the message is actually sent** — a draft that is deleted or never sent never fires one, and the draft's `remind_at` is readable back via `draft create --json`. Passing it on `draft send` overrides whatever the draft was created with. With `--remind-if-no-reply`, the reminder is cancelled silently if the recipient replies, which is the usual intent; without it the reminder always fires and the sent message reappears in the inbox at that time. `--remind-if-no-reply` on its own (no `--remind-at`) is a usage error rather than a silent no-op.

`draft send` requires the `email.send` OAuth scope (separate from `email.write`) — if the CLI was logged in before send was supported, run `cirrux logout && cirrux login` to re-grant. The response is the resulting email (no longer a draft: `sent` label applied, `draft` label removed). The draft must have at least one recipient; sending one with no `To`/`Cc`/`Bcc` returns 422 (`invalid_value`). Sending a non-draft returns 422 (`not_a_draft`); a draft with a future `send_draft_at` already scheduled returns 422 (`already_scheduled`).

**Send later.** `--at <when>` schedules the send instead of sending now, taking the same time formats as `--remind-at` (`+2h`, `tomorrow 9am`, `monday`, an ISO 8601 timestamp); it must resolve to the future or it's a usage error (exit `2`), and a past/`now` time in the request body is 422 (`invalid_value`). The response is then the **scheduled draft** (a `draft` object with `send_at` set), not a sent email — the message goes out at that time on its own. Running `draft send --at` again with a new time reschedules it; a reminder (`--remind-at`) can ride along and arms when the message actually goes. To cancel a scheduled send, `draft delete` it.

### Attachment

These commands read attachments off received mail. To *send* one, attach it to a draft by uuid with `draft create --attachment` (see [Draft](#draft)); to keep one in Drive, `cirrux drive upload --attachment <attachment-uuid>`. Neither downloads the file.

```bash
cirrux attachment get <attachment-uuid>                # attachment metadata (filename, content-type, size)
cirrux attachment download <attachment-uuid> > file    # raw bytes to stdout
cirrux attachment download <attachment-uuid> --json    # JSON with base64url-encoded data
```

An attachment's `filename` is `null` when the message names no file, which is common for the `text/calendar` part of an invitation. Text output prints `(no filename)`; pick a name yourself before writing one to disk.

### Drive

```bash
cirrux drive search "acme contract"                # find files, folders and documents by name, anywhere the user can see
cirrux drive search "contract type:pdf" --folder <folder-uuid>   # only under one folder (and its subfolders)
cirrux drive list                                  # list folders + files at the root
cirrux drive list <folder-uuid>                    # list folders + files inside one folder (single level)
cirrux drive list <folder-uuid> --limit 200        # folders, then files, oldest first; 250 a page by default (max 1000), next page with --cursor
cirrux drive get <file-uuid>                        # file metadata (name, content-type, size, upload_status, url)
cirrux drive download <file-uuid> > file            # raw bytes to stdout
cirrux drive download <file-uuid> --output file     # stream to a path (best for large files)
cirrux drive download <file-uuid> --json            # JSON with base64url-encoded data
cirrux drive upload --file ./report.pdf             # upload to the root (filename from the path)
cirrux drive upload <folder-uuid> --file ./a.png    # upload into a folder
cirrux drive upload --file ./a.bin --name out.bin --content-type application/octet-stream
cirrux drive upload <folder-uuid> --attachment <attachment-uuid>   # save an email attachment (an invoice) to Drive, copied on the server
cirrux drive replace <file-uuid> --file ./report-v2.pdf   # replace a file's contents, keeping its UUID
cirrux drive trash <file-uuid>                      # move a file to the trash (reversible, idempotent)
cirrux drive delete <file-uuid>                     # delete a file (idempotent)
cirrux drive rename <file-uuid> new-name.pdf        # rename a file
cirrux drive move <file-uuid> --to <folder-uuid>    # move a file into a folder
cirrux drive move <file-uuid> --root                # move a file back to the root

cirrux drive folder create --name Reports           # create a folder at the root
cirrux drive folder create --name Q1 --parent <folder-uuid>   # create inside a folder
cirrux drive folder get <folder-uuid>               # folder metadata
cirrux drive folder rename <folder-uuid> Archive    # rename a folder
cirrux drive folder move <folder-uuid> --to <parent-uuid>     # move a folder under another
cirrux drive folder move <folder-uuid> --root       # move a folder to the root
cirrux drive folder trash <folder-uuid>             # move a folder to the trash (reversible, idempotent)
cirrux drive folder delete <folder-uuid>            # delete a folder (idempotent)

cirrux drive share create <file-uuid>               # public download link (anyone with the link, no login)
cirrux drive share create <folder-uuid> --folder    # public link for a folder (browsable listing)
cirrux drive share get <file-uuid>                  # show grants + public link (--folder for a folder)
cirrux drive share revoke <file-uuid>               # revoke the public link (--folder for a folder)
```

`cirrux drive share create` returns the public URL (`drive.cirrux.co/s/<token>`). The link's `status` starts as `pending` while Cirrux prepares the link. Use `--folder` on any `share` command to target a folder instead of a file. Revoking the link (or deleting the file/folder) invalidates the link immediately. Creating and revoking need the `drive.share` scope; a login from before it existed fails with exit code `4`: run `cirrux logout && cirrux login`.

**Finding a file: `cirrux drive search`.** It searches **names** (not what is inside files) across everything the user can see, their own Drive and what is shared with them, in one list ranked by how well the name matches, then newest first. Cirrux Docs documents are found by their title too, so this is also how to find a document without its link. Each line is `uuid`, name (folders with a trailing `/`, a document by its title), where it sits (`My Drive / Clients / Acme` or `Shared with me / ...`) and its **link in the Drive app** (for a document, in Docs; read it with `cirrux docs read <uuid>`). In `--json` a document is `"object": "document"` with a `title` rather than a `name`. When the user asks for a link to a file, that URL is the answer: it opens the file for anyone it is shared with and lets anyone else request access. `drive get` prints the same link last, and `--json` carries it as `url`. Every word must appear in the name, in any order, and part of a word is enough (`budg` finds `Budget 2026.xlsx`); case and accents don't matter. It uses the same query language as mail search (`OR`, brackets, `-`, quoted phrases), with Drive's own operators:

| Operator | Example |
| --- | --- |
| `type:` | `type:pdf`, `type:folder`, also `image`, `spreadsheet`, `presentation`, `document` (Cirrux Docs documents, Word and the like), `text`, `video`, `audio`, `archive` |
| `owner:` | `owner:me`, `owner:jan` (a name or address) |
| `is:shared` | items shared with someone |
| `in:trash` | search the trash instead (trashed items are left out otherwise) |
| `after:` / `before:` | when it last changed: `after:2026-01-01 before:2026-04-01` |
| `larger:` / `smaller:` | `larger:10M`, `smaller:500K` (files only) |
| `name:` | the name only: `name:budget` |

Put the kind of file in `type:`, not in the words: `"contract type:pdf"`, not `"contract pdf"`. Use `OR` for synonyms: `"(contract OR agreement) type:pdf"`. An empty query (`cirrux drive search ""`) lists the top level, or `--folder`'s contents. Page with `--limit` and `--cursor`. A query that can't be read exits `2` with what to fix.

`cirrux drive download` writes raw bytes to stdout (like `attachment download`) — pipe to a file with `> out`, or use `--output <path>` to stream straight to a file (preferred for large files). Listing is **single-level, folder by folder** — folders print with a trailing `/`, then files; there's no recursive tree. Upload is capped at **4000 GB** per file.

`cirrux drive upload --attachment <attachment-uuid>` saves an email attachment (an invoice, a signed contract) to Drive instead of a local file: the server copies it, so nothing is downloaded. The name and content type default to the attachment's (`--name` overrides). It needs the `email.read` scope next to `drive.create`, and is capped at 100 MB. A missing attachment is 404 `attachment_not_found` (exit `3`), and a taken name is `name_taken` (exit `5`), as for any upload.

`drive trash` / `drive delete` and `drive rename` / `drive move` operate on **files**; the matching folder operations live under the `drive folder` noun group (`create` / `get` / `rename` / `move` / `trash` / `delete`). All are idempotent where it makes sense. Trashing a folder trashes everything in it, and restoring the folder brings it all back. Moving a folder into itself or one of its own subfolders fails with exit code `2` (`invalid_move`). Names must be unique within a folder (Drive behaves like a filesystem): an `upload`, `rename`, `move`, or folder `create` that would collide with an existing live item in the destination fails with exit code `5` (`name_taken`) — retry with a different name (`--name` on upload, or a new name argument). A duplicate of a **trashed** item is fine; only live items conflict. Drive needs the `drive.read` / `drive.create` / `drive.update` / `drive.delete` OAuth scopes — rename/move require `drive.update`; if the CLI was logged in before these were added, a Drive command will fail with exit code `4` and a hint — run `cirrux logout && cirrux login` to re-grant.

### Calendar

```bash
cirrux calendar list                                          # calendars the user can see (uuid, name, mailbox, role)
cirrux calendar events list --today                           # today across EVERY calendar (the agenda)
cirrux calendar events list --query "with:jan@example.com"    # search every calendar, next 31 days
cirrux calendar events list <calendar-uuid>                   # one calendar: events in the next 31 days
cirrux calendar events list <calendar-uuid> --today           # just today
cirrux calendar events list <calendar-uuid> --on 2026-09-02   # just one named day
cirrux calendar events list <calendar-uuid> --days 1          # the next 24 hours (NOT today)
cirrux calendar events list <calendar-uuid> --days 7          # the next 7 days
cirrux calendar events list <calendar-uuid> --from 2026-09-01 --to 2026-09-08   # an explicit window
cirrux calendar events list <calendar-uuid> --timezone Europe/Amsterdam         # resolve the window in a zone
cirrux calendar events list <calendar-uuid> --limit 50 --cursor <cur>           # paging

cirrux calendar events create <calendar-uuid> --title "Coffee" \
  --start 2026-09-02T10:00 --end 2026-09-02T10:30                             # a timed event
cirrux calendar events create <calendar-uuid> --title "Offsite" --all-day \
  --start 2026-09-02 --end 2026-09-04                                         # end date is EXCLUSIVE; free by default
cirrux calendar events create <calendar-uuid> --title "Offsite" --all-day \
  --start 2026-09-02 --end 2026-09-04 --transparency opaque                   # an all-day event that blocks the days
cirrux calendar events create <calendar-uuid> --title "Standup" \
  --start 2026-09-02T09:00 --end 2026-09-02T09:15 \
  --recurrence "FREQ=WEEKLY;BYDAY=WE"                                         # a repeating event
cirrux calendar events create <calendar-uuid> --title "Review" \
  --start 2026-09-02T14:00 --end 2026-09-02T15:00 \
  --attendee "Jane <jane@example.com>"                                        # invites Jane by email
cirrux calendar events create <calendar-uuid> --title "Review" \
  --start 2026-09-02T14:00 --end 2026-09-02T15:00 \
  --attendee "Jane <jane@example.com>" --send-updates none                    # adds Jane, emails nobody

cirrux calendar events update <calendar-uuid> <event-uuid> --location "Room 2" # the whole event
cirrux calendar events update <calendar-uuid> <uuid>_20260909T070000Z \
  --title "Long standup"                                                      # just that occurrence
cirrux calendar events delete <calendar-uuid> <event-uuid> --yes              # the whole event
cirrux calendar events delete <calendar-uuid> <uuid>_20260909T070000Z --yes   # just that occurrence

cirrux calendar events rsvp <calendar-uuid> <event-uuid> --status accepted    # answer an invitation
cirrux calendar events rsvp <calendar-uuid> <uuid>_20260909T070000Z \
  --status declined --comment "Out that week"                                 # just that occurrence
```

**Guests are emailed by default.** `create`, `update`, `delete` and `rsvp` send the invitation, update, cancellation or reply the calendar app would. `--send-updates none` saves the change without emailing anyone; use it only when the user says the guests already know, such as when moving events over from another calendar. It applies to that one command: a later change without it emails the guests as usual.

**Leave out the calendar uuid for "what is on my calendar".** Without it, `events list` covers every calendar the user can see in one list ordered by start, which is almost always what a question about "my calendar" means. Each item carries its `calendar_uuid`. Pass a uuid only when the user means one calendar.

**`--query` searches** in the calendar search syntax: bare words match title, location, description and guests (`"design review"` for a phrase); `title:standup`, `location:zoom`, `description:agenda`, `organizer:jan@example.com`, `with:jan@example.com` (a guest, by address or name), `is:recurring`, `is:allday`; `-` negates a term, and `OR` and parentheses work. It searches the window like a listing does, so widen `--from`/`--to` to look further ahead or back: "my next meeting with Jan" is `--query "with:jan" --days 90`, and the first item is the answer. A search matching more than 500 events answers from the first 500 and says so (`truncated` in `--json`).

**Recurring events are already expanded.** A weekly standup is stored as one row with an RRULE, but the endpoint returns one item per week in the window, so "what is on Tuesday" is answerable directly. You never have to interpret a recurrence rule; the series' RRULE is echoed on each instance as `recurrence` for reference.

**Every item has an `id` that names one occurrence:** `<uuid>` for a one-off, `<series-uuid>_<recurrence-id>` for an instance of a series (e.g. `4f2b...9a1c_20260909T070000Z`, or `..._20260909` for an all-day series). Pass it back whole; don't parse it or build one. `event_uuid` and `series_uuid` are separate fields for when you need the underlying rows. An instance that was individually edited has `is_exception: true` and keeps the id of the slot it replaces, so it stays addressable even after being dragged to another day.

**All-day events use `start.date` / `end.date`, and the end date is exclusive** (iCalendar DTEND): a one-day event on 2026-09-02 has `end.date` of 2026-09-03. Timed events use `start.date_time` (an absolute UTC instant) plus `start.time_zone` (the event's own IANA zone), so a "09:00 Amsterdam" meeting stays at 09:00 local across a DST change even though its UTC instant shifts.

The window defaults to now through 31 days out and may not exceed 366 days. `--from` / `--to` take an ISO-8601 timestamp or a bare `YYYY-MM-DD` (start of day in the window's timezone). A window we can't act on (inverted, too wide, unparseable, unknown timezone) is rejected with exit code `2`. Results are ordered by start time with all-day and timed events interleaved; page with `--cursor` while `has_more` is true.

**`--days N` is not "N days" in the calendar sense unless you anchor it to a date.** With no `--from`, or an `--from` that is a full timestamp, it means N x 24 hours from that instant — so `--days 1` runs to this time tomorrow and rolls forward as the day passes. Anchor it to a bare date (`--from 2026-09-01 --days 7`) and both ends land on local midnight instead.

**For "what is on my calendar today", use `--today`.** It resolves the current date in the window's timezone and asks for exactly that day. `--on <YYYY-MM-DD>` does the same for a named day. Both take their zone from `--timezone` when given, otherwise from the machine running the CLI, and pin it on the request so the date and the day boundaries cannot disagree. They pick a single day, so they cannot be combined with `--from` / `--to` / `--days` (exit code `2`), and `--days` and `--to` remain mutually exclusive with each other.

`cirrux calendar list` returns **one entry per mailbox a calendar is linked to**, because the name, colour and position are per-mailbox. A calendar shared into two of the user's mailboxes appears twice with the same `calendar_uuid` and different `uuid` — pass the `calendar_uuid` (which is what `--quiet` emits) to `events list`. The entry's own `uuid` is never an input: passing it fails with exit code `3`, and the error names the `calendar_uuid` to use. Each line names the mailbox it belongs to (`mailbox_address` in `--json`), which is usually the only thing separating two entries, since most mailboxes call their calendar "Calendar". `role` is `owner` / `editor` / `viewer`; `can_write` says whether writing would be allowed.

**The ID you pass to `update` / `delete` decides the scope, and there is no `--scope` flag.** An event UUID means the whole event: for a repeating event that is the entire series, including every occurrence previously edited out of it. An occurrence ID (`<series-uuid>_<recurrence-id>`, exactly as `events list` prints it) means only that one — updating it splits that occurrence out of the series the first time, and deleting it cancels just that date and leaves the rest alone. So take the id from `events list` rather than assembling one, and pick the row you actually mean.

**Writes send email.** Creating or updating an event with `--attendee` emails those people an invitation; deleting an event or an occurrence you organize emails the guests a cancellation, and deleting one you were invited to tells the organizer you declined. This is real mail to real addresses, exactly as if the user had done it in the calendar app. Because of that, `delete` asks for confirmation, and outside a terminal (which is where you are) it refuses unless you pass `--yes` — so confirm with the user before deleting anything with guests on it.

**To answer an invitation, use `rsvp`, not `update`.** `--status` is `accepted`, `declined` or `tentative`, and `--comment` is an optional short note to the organizer. You never name your own address: the server finds the guest row the invitation was sent to among the addresses of the mailbox the calendar belongs to, alias included. The organizer is emailed the reply, so like any write this is real mail: only answer when the user asked you to. A new answer replaces the previous one whole, so leaving out `--comment` clears an earlier note. The id scopes it the same way as everywhere else: an event UUID answers the whole event (every occurrence of a series), an occurrence ID answers just that one. An event you are not a guest on fails with exit code `2` (`not_invited`), and so does one you organize (`organizer_cannot_rsvp`). Your current answer is the `status` of your own row in the event's `attendees`.

**`update` only changes what you pass.** Omitted fields are left alone. Two exceptions: `--attendee` replaces the entire guest list, so resend everyone you want to keep, and `--start` / `--end` must be given together. Pass an empty string to clear a field (`--recurrence ""` stops an event repeating). Times are handed to the server as you type them: `2026-09-02T09:00` is wall-clock time resolved in `--timezone`, which defaults to the machine's own zone.

**Attendee values are lower-case with underscores**, matching what the listing prints: `status` is `needs_action` / `accepted` / `declined` / `tentative`, `role` is `chair` / `req_participant` / `opt_participant` / `non_participant`, `cutype` is `individual` / `group` / `resource` / `room` / `unknown`. The iCalendar spellings (`REQ-PARTICIPANT`) are rejected with exit code `2`.

**You can only write to a calendar whose `can_write` is true** — check `cirrux calendar list` first. A subscription to an external feed is read-only for everyone including its owner. On an event you are a guest on rather than its organizer, `update` cannot change it (exit code `2`, `not_organizer`); answer the invitation with `rsvp` instead. `delete` does work there, as in the calendar app: it removes the event (or that occurrence) from the user's calendar and tells the organizer they declined; a range of occurrences can't be declined, so nobody is told for those. When the user already declined, or says the organizer shouldn't hear about it (an old series), add `--send-updates none`. An invite whose guest list doesn't name any of the user's addresses (imported from another account) is removed without emailing anyone.

Calendar reads need the `calendar.read` OAuth scope and writes need `calendar.write`. If the CLI was logged in before those scopes existed, a calendar command fails with exit code `4` and a hint — run `cirrux logout && cirrux login` to re-grant.

Task lists (such as "Reminders") are not calendars and never appear in `cirrux calendar list`; see Tasks below.

### Scheduling pages

A scheduling page is a booking link (`https://book.cirrux.co/s/<slug>`): anyone with it picks a free time in the page's hours, and the booking lands on the host's calendar as an event with an invitation from the host's address.

```bash
cirrux scheduling pages list                                   # pages the user can see (uuid, on/off, length, title, link)
cirrux scheduling pages get <page-uuid>                        # one page: link, hours, rules, calendars
cirrux scheduling pages slots <page-uuid>                      # the times it offers right now, next two weeks
cirrux scheduling pages slots <page-uuid> --from 2026-12-01 --to 2026-12-07

cirrux scheduling pages create --title "Intro call" --duration 30                # the user's working hours, 4h notice, 60 days ahead
cirrux scheduling pages create --title "Office hours" --duration 20m \
  --slug office-hours --hours "tue,thu 14:00-17:00" --notice 1d --days-ahead 14
cirrux scheduling pages create --title "Launch demo" --duration 30 \
  --slot 2026-12-03T10:00:00+01:00 --slot 2026-12-03T14:00:00+01:00 \
  --slot 2026-12-04T09:30:00+01:00                                              # three set 30-minute slots instead of hours
cirrux scheduling pages create --title "Contract review" --duration 1h --hold \
  --slot 2026-12-03T10:00:00+01:00 --slot 2026-12-04T14:00:00+01:00           # the slots stay blocked until one is booked
cirrux scheduling pages create --title "Planning" --duration 1h --off           # made, but takes no bookings yet

cirrux scheduling pages update <page-uuid> --hours "mon-fri 09:00-12:00"       # replaces the weekly hours
cirrux scheduling pages update <page-uuid> --on                                 # or --off
cirrux scheduling pages update <page-uuid> --book-into <calendar-uuid>         # where bookings land
cirrux scheduling pages delete <page-uuid> --yes
```

**A page is live as soon as it exists.** Creating one (unless `--off`) puts up a public link that takes bookings, and each booking sends an invitation from the host's address. Make one only when the user asked for it, and hand them its link. `--off` keeps the link up with no times on it.

**Hours are the page's own**, read in its `--timezone` (default: the user's), and they don't follow the user's working hours later: a new page starts from them, then keeps what it has. `--hours` takes days then times and can be repeated: `"mon-fri 09:00-17:00"`, `"mon,wed 09:00-12:00,13:00-17:00"`, `"weekdays 10:00-16:00"`, `"daily 09:00-12:00"`. A day never named is off, and on `update`, `--hours` replaces the whole week. What `get` prints under `hours` is in the same syntax, so read it, change it and pass it back. Instead of weekly hours a page can offer set windows (`--window <start>/<end>`) or set start times (`--slot <start>`), each with a UTC offset; a page offers one of the three.

**Holding the times** (`--hold`, windows and slots only). The page puts a busy "Hold: <title>" event in its booking calendar over each window or slot, without guests, so nobody is emailed and the user can't fill that time with something else. The page itself still offers the held times; the user's other pages don't. The first booking deletes every hold and switches holding off (`get` then no longer shows `held`), so the times not picked are free again, and a cancelled booking does not bring them back. Holds follow the page: changing its times, its booking calendar or `--off` moves or removes them, and `update --no-hold` deletes them. Time another of the user's pages already holds is not held twice. Use it when the user offers someone a few specific times and wants them kept free.

**Lengths** (`--duration`, `--notice`) take minutes or units: `30`, `45m`, `1h`, `1h30m`, `1d`. `--duration` must be a multiple of 5 minutes, from 5 to 720. `--notice` is how soon a booking may start (default 4h), `--days-ahead` how far ahead it may be (default 60).

**`slots` shows exactly what the link shows**: the page's hours, minus everything busy on the host's calendars, minus the notice, within the days ahead. Use it to check a page after changing it, or to answer "when am I bookable next week".

**Calendars.** A page belongs to a mailbox (the host): bookings land in `--book-into` and count the events in `--busy-calendar` (repeatable; on `update` it replaces the list) as busy. Both take `calendar_uuid`s from `cirrux calendar list`. By default a page is in the user's own mailbox (the oldest one they own alone in the workspace), books into its default calendar and checks all their calendars. `create`, `update` and `get` print the host's address, so when the user owns several mailboxes check it is the one they meant. A page belongs to the mailbox of its `--book-into` calendar, so booking into a calendar of another mailbox moves it there (pass `--mailbox` only to pick a mailbox without naming a calendar); a sidekick with calendar edit access makes a page for the member they act for by booking into the member's calendar. On `update`, changing one of these keeps the others: moving where bookings land keeps what counts as busy. Anyone who can see a page's booking calendar sees the page in `list`; changing it takes write access to that calendar (exit code `4` otherwise).

**Refusals:** a taken `--slug` is exit code `5`; a workspace without a subscription can't make pages (exit code `2`); anything the server can't accept (overlapping hours, an unknown time zone, a calendar you can't write to) is exit code `2` with the reason. Pages share the calendar scopes (`calendar.read`, `calendar.write`), and they belong to a person, so a workspace API key can't manage them: log in instead.

### Tasks

```bash
cirrux tasks list                                              # open tasks on every list, earliest due first
cirrux tasks list --due-before 2026-11-02                      # due before that day (in the user's timezone)
cirrux tasks list --list <task-list-uuid> --status all         # one list, done and cancelled included
cirrux tasks create --list <task-list-uuid> --title "Pay rent" --due 2026-11-01
cirrux tasks create --list <task-list-uuid> --title "Call Jan" --due 2026-10-30T09:00 --notes "About the offsite"
cirrux tasks update <task-uuid> --title "Pay the rent" --no-due  # only what you pass changes
cirrux tasks complete <task-uuid>                              # done; `reopen` undoes it
cirrux tasks delete <task-uuid>
cirrux tasks lists list                                        # task lists the user can see (uuid, name, mailbox, role)
cirrux tasks lists create --name "Groceries"                   # in the user's own mailbox, a palette color
cirrux tasks lists create --name "Side project" --color "#4cb782" --mailbox-uuid <uuid>
cirrux tasks lists update <task-list-uuid> --name "Errands"    # rename; --color changes the color
cirrux tasks lists delete <task-list-uuid> --yes               # the list AND every task on it
```

**A task list is where tasks live**, like a calendar for events. Every mailbox comes with one called "Reminders", and CalDAV apps such as Apple Reminders can add more. The listing prints `task_list_uuid` first, which is the id every task command will take, then the name, the mailbox address and your role. In `--json` each entry also has a `uuid`, which is that list's entry in one mailbox and is never an input: passing it fails with exit code `3`, and the error names the `task_list_uuid` to use. A user with several mailboxes has several lists called "Reminders"; the address tells them apart. A list shared into a mailbox is named after its owner ("Chores from jan") and is read-only when its role is `viewer`.

**A new list goes in a mailbox the user owns**: their own one in the workspace unless `--mailbox-uuid` names another of theirs. A mailbox they only reach as a member (a shared `info@`, one they are a delegate on) is not found (exit code `3`).

**Name and color belong to a mailbox.** `update` changes them in one mailbox. When a list is in more than one of the user's mailboxes, it fails with exit code `2` (`mailbox_uuid_required`) until `--mailbox-uuid` says which. Only what you pass changes.

**Deleting a list deletes every task on it, for everyone it is shared with**, so only do it when the user asked for that list to go. Only its owner can delete it (exit code `2`, `not_owner`). A calendar that holds events as well as tasks is refused (`holds_events`), because deleting it would delete those events too. `delete` confirms first unless `--yes` is passed.

**Reading tasks.** `tasks list` shows open tasks (not done yet, including in progress) on every list by default, earliest due first and undated last, one line each: the task uuid, a checkbox (`[ ]` open, `[~]` in progress, `[x]` done, `[-]` cancelled), the title, when it is due and the list's name, with its mailbox when another list has the same name (most mailboxes have a "Reminders"). `--status completed` or `all` shows finished ones. `--due-before` is exclusive and takes a date (midnight in the user's timezone, or `--timezone`) or a time: for "what is due this week", pass next Monday. Undated tasks are never due before anything. A due time is printed in UTC. A repeating task is listed once, marked `repeats`. `--json` adds `notes` and `completed_at`. It pages at 50 by default: follow `next_cursor` with `--cursor`.

**Changing tasks.** `create` needs `--list` (a `task_list_uuid` from `tasks lists list`) and `--title`. `--due` takes a date (`2026-11-01`) or a time (`2026-10-30T09:00`), which is wall-clock time in the user's own timezone unless `--timezone` says otherwise or the time carries an offset. `update`, `complete`, `reopen` and `delete` take the task uuid from `tasks list` alone, no list. `update` changes only what you pass; `--no-due` removes the due date and `--notes ""` the notes. `complete` marks it done and records when, which Apple Reminders and other apps see too; `reopen` makes it open again. A list shared with the user to view cannot be changed (exit code `2`, `not_authorized`). A repeating task (marked `repeats`) can only get a new title or notes: completing, rescheduling or deleting one would mean one occurrence, which is refused (exit code `2`, `recurring_task`), so tell the user to do that in their reminders app. Only change tasks because the user asked.

Tasks are a separate grant from calendars: reading needs the `tasks.read` OAuth scope and changing needs `tasks.write`, and calendar access reaches neither. A session logged in before those scopes existed fails with exit code `4` and a hint: run `cirrux logout && cirrux login` to re-grant.

### Contacts

```bash
cirrux contacts addressbooks                                   # your addressbooks (uuid, name, mailbox)
cirrux contacts list <addressbook-uuid>                        # every contact in one addressbook
cirrux contacts search "acme"                                  # match a name, company or email address
cirrux contacts search "jane" --addressbook-uuid <uuid>        # restrict to one addressbook
cirrux contacts get <contact-uuid>                             # one contact: emails, phones, addresses, links, birthday
cirrux contacts create <addressbook-uuid> --given Jane --family Doe --email work:jane@acme.example --phone cell:+31612345678
cirrux contacts update <contact-uuid> --title CFO --company "Acme Holding"   # only what you pass changes
cirrux contacts update <contact-uuid> --from-json contact.json # the whole contact as JSON (- for stdin)
cirrux contacts delete <contact-uuid> --yes                    # can't be undone
```

**A contact lives in an addressbook, and that is the only container.** `list` and `create` are keyed on an addressbook uuid, so resolve one with `cirrux contacts addressbooks` first — the same two-step as `cirrux calendar list` then `calendar events list`. Each addressbook carries the `mailbox_uuid` it belongs to plus its `mailbox_address`, which the listing prints — a user with several mailboxes has several addressbooks all named "Contacts", and the address is what tells them apart. There is no `--mailbox-uuid` on any contacts command; match on the address instead.

Most users have exactly one addressbook per mailbox, named "Contacts" and marked `is_default` — that is the one a new contact is filed in by the mail client and CardDAV. When the user has several and it isn't clear which they mean, ask.

**Search matches a substring, anywhere, case-insensitively and ignoring accents** — across the contact's formatted, given and family names, its company, and every email address on it. So "jan" finds "Janssen", "zoe" finds "Zoë", and "acme" finds both a person at Acme and anyone with an `@acme.` address. Phone numbers are not searched. There is no query language here: operators like `from:` mean nothing, and the whole string is one term. Unscoped it covers every contact the user owns in the workspace; `--addressbook-uuid` narrows it.

Prefer `search` over `list` when the user is looking for someone in particular; `list` is for enumerating an addressbook. Search before you `create`: if the person is already there, update them instead of making a second one.

Writing a contact:

- **`--email` and `--phone` replace the whole list.** Passing `--phone` once replaces every phone number on the contact. To add one, read the contact first and pass all of them, or use the `--from-json` workflow below. `--email ""` clears the list. (The same pattern as `--attendee` on events.)
- **Everything else changes only when you pass it**; an empty string clears a field. `--birthday` takes `YYYY-MM-DD`, or `MM-DD` without a year; `update --no-birthday` removes it.
- **Addresses and links (web, chat, social profiles) are only reachable through `--from-json`**, which takes the contact exactly as `contacts get --json` prints it: edit that JSON and send it back. Lists in it replace the contact's lists too, and every entry keeps its `uuid`, so an entry you change in place stays the same entry. `--from-json` can't be combined with field flags.
- **The server checks values strictly.** An email must be a whole address, a phone a number (digits, spaces, `+ - ( ) . /`), a web link must start with `https://` or `http://`, and a body field it doesn't know (a typo like `phone_numbers`) is refused rather than ignored. A value the contact already had is kept as it is. A contact must keep a name, a company or an email address.
- When no entry in an email, phone or address list is marked `preference: 1`, the first one becomes the preferred one.
- `delete` confirms first, and outside a terminal (which is where you are) it refuses unless you pass `--yes`. Confirm with the user before deleting.

Reads need the `contacts.read` OAuth scope and writes `contacts.write`; a session created before a scope existed fails with exit code `4` and a hint — run `cirrux logout && cirrux login` to re-grant.

### Docs

```bash
cirrux docs list                                   # your documents and the ones shared with you, newest first
cirrux docs list --query "roadmap"                 # title contains "roadmap", case-insensitively
cirrux docs list --trashed                         # what is in Trash
cirrux docs get <uuid-or-link>                     # title, owner, your role, the link to open it
cirrux docs read <uuid-or-link>                    # what it says, as markdown
cirrux docs read <uuid-or-link> --comments         # ...and the open comments and suggestions after it
cirrux docs replace <uuid-or-link> "Monday" "Friday"            # text inside one paragraph, heading or item
cirrux docs insert <uuid-or-link> "## Risks" --at end           # or --after/--before a quote, heading:X, section:X
cirrux docs delete-text <uuid-or-link> "We may slip."           # text; a paragraph whose whole text goes is removed
cirrux docs write <uuid-or-link> --file draft.md                # the whole document; only what differs changes
cirrux docs edit <uuid-or-link> --operations ops.json           # several edits as one, from JSON (- for stdin)
cirrux docs attach <uuid-or-link> chart.png --after "section:Results"   # upload a file or image and place it
cirrux docs attach <uuid-or-link> chart.png --quiet             # upload only; prints the attachment uuid
cirrux docs download <uuid-or-link> attachment:<uuid> --output chart.png   # an attachment's file (stdout without --output)
cirrux docs replace <uuid-or-link> "Monday" "Friday" --suggest --comment "The invite says Friday."  # suggest it instead
cirrux docs suggestions accept|reject <uuid-or-link> <suggestion-uuid>   # decide a suggestion (editor role)
cirrux docs suggestions withdraw <uuid-or-link> <suggestion-uuid>        # take back one of yours
cirrux docs comments add <uuid-or-link> "Is this firm?" --on "Monday"   # a comment on quoted words (or the whole doc)
cirrux docs comments reply <uuid-or-link> <comment-uuid> "Checked."    # reply
cirrux docs comments edit <uuid-or-link> <comment-uuid> "New words"    # your latest message there (--message to pick)
cirrux docs comments resolve|reopen <uuid-or-link> <comment-uuid>
cirrux docs comments delete <uuid-or-link> <comment-uuid>             # with replies and marks (--message: one reply)
cirrux docs create --title "Launch plan"           # an empty document; prints its uuid and link
cirrux docs rename <uuid-or-link> "Launch plan v2" # "" makes it untitled
cirrux docs trash <uuid-or-link>                   # deleted for good after 30 days
cirrux docs restore <uuid-or-link>                 # take it out of Trash
cirrux docs share create <uuid-or-link>           # a public link: anyone with the printed URL can read it, signed out
cirrux docs share get <uuid-or-link>              # its grants and public link (none, pending, ready or failed)
cirrux docs share revoke <uuid-or-link>           # the URL stops working; creating another gives a new one
```

**A public link only when the user asks for one.** It lets anyone with the URL read the document without signing in: the text as it is when they open it, without comments or pending suggestions, and everything typed afterwards too. Never create one to share a document with a person; share it with them in the Docs app instead. It works like `drive share`: one link per document (a second is `409 public_link_exists`, exit `5`), `pending` until it is ready a moment later. It needs the owner or manager role, a paid workspace (`402 subscription_required`, exit `2`), and the `docs.share` scope (a login from before it fails with exit `4`: `cirrux logout && cirrux login`).

**Every command that takes a document accepts its link.** Users paste `https://docs.cirrux.co/d/<uuid>` links; pass the link as-is rather than extracting the uuid yourself.

**Read a document with `docs read`.** `docs get` is metadata only (title, owner, your role `my_role`, the link). `docs read` prints the document as markdown, as it stands right now in the editor.

How `docs read` writes what markdown cannot:
- **Suggestions** (tracked changes people have proposed but nobody has accepted) are inline CriticMarkup, each followed by a reference: `{++added++}{>>s1<<}`, `{--removed--}{>>s1<<}`, `{~~old~>new~~}{>>s1<<}`, and `{==text==}{>>s1<<}` for a change of formatting. At the start of a block, `{++¶++}{>>s1<<}` means a suggested new paragraph or line break, `{--¶--}` a removed one, and `{==¶==}` a suggested change of block type (a paragraph becoming a heading). A suggestion made on text another suggestion adds sits inside it: `{~~old~>{--new--}{>>s2<<}~~}{>>s1<<}{++newer++}{>>s2<<}` is s1 replacing "old" with "new", and s2 replacing that with "newer". The text as it stands today is the text without the `{++…++}` parts and with the `{--…--}` parts; say so when you quote or summarize it, and don't present a suggestion as agreed.
- **Comments** are not marked in the text. `--comments` lists every open thread after the document: the suggestion it belongs to (`[s1]`) or the text a comment is on, who wrote it (with the agent that wrote it with them, as the Docs app shows it: "Claude for Sam Jansen"), and its messages. A comment "whose text was deleted" is on something no longer in the document; one "on the whole document" is not on any text. Resolved comments and decided suggestions are left out.
- **Attachments** are `![name](attachment:<uuid>)` (an image) or `[name](attachment:<uuid>)` (a file), alone on their line. Leave those lines as they are when you edit around them. Download one with `cirrux docs download <doc> attachment:<uuid> --output <path>` (the viewer role is enough) when you need what it holds, such as a picture to look at or a PDF to read; without `--output` the raw bytes go to stdout, and `--json` gives the attachment with its file base64url-encoded in `data`. One still uploading, or whose upload failed, exits `5` (`not_uploaded`).

With `--json` you get `revision`, `markdown` and `threads` (each with `uuid`, `kind`, `ref`, `placement` of `attached`/`document`/`detached`, `quote`, `suggested_text`, `author`, `co_author` (the agent that wrote it with its author, or null) and `messages` with markdown `body` and their own `co_author`). `--quiet` prints only the revision.

**Edit with `replace`, `insert`, `delete-text`, `write` and `edit`.** Always `docs read` first, and aim every edit at text you quote from what it printed. The loop is read, edit, check: every edit command prints the document after the edit, so look at it before you say it is done.
- **Quote exactly**, as `docs read` printed it, or as it reads without markup. A quote that is not there (exit `2`, `target_not_found`) or is there more than once (exit `2`, `target_ambiguous`, with each match in the hint) changes nothing. Quote more of the sentence, or pick one with `--occurrence <n|first|last>`, or narrow it with `--before <text>` / `--after <text>` (the text right before or after it). Never guess.
- **`replace` stays inside one paragraph, heading or list item**, and `with` is inline markdown. It keeps the formatting of what it replaces, plus whatever `with` adds: replacing `Monday` in `**Monday**` stays bold. `""` removes the text.
- **`insert`** puts markdown `--after` or `--before` an anchor: a quote (the top-level block it is in), `heading:Title` (that heading), `section:Title` (the heading and everything up to the next heading as high or higher), or `--at start|end`. A list inserted next to a list item joins that list.
- **Checklists** read as GitHub task lists: `- [ ] open` and `- [x] done`. Tick one by replacing from the start of the item, box included: `replace "[ ] Book the venue" "[x] Book the venue"`; `"[ ] item"` on an ordinary item makes it a checklist item, and dropping the box makes it a bullet again. A box cannot be suggested (exit `2`, `not_suggestible`).
- **`delete-text`** may span paragraphs; a paragraph whose whole text it finds is removed, and so is a table it quotes whole, as `docs read` printed it. An empty table goes the same way: quote its `|` and `---` lines.
- **`write`** sets the whole document. Only the blocks that differ change, so it is safe on a document people are in, but `replace`/`insert`/`delete-text` say more plainly what you changed.
- **`edit --operations`** applies a JSON list in one go, each to the document the ones before it left, as one revision or not at all. Prefer it for several related changes. Each operation is a flat object with a `type` field, never keyed by its type (`{"delete": {...}}` is refused):
  ```json
  [
    {"type": "replace", "find": "Monday", "with": "Friday", "occurrence": "first"},
    {"type": "insert", "markdown": "## Risks\n\nWe may slip.", "after": "section:Timeline"},
    {"type": "delete", "find": "TBD", "before": "Owner: "}
  ]
  ```
  `replace` and `delete` take the optional `occurrence`, `before` and `after` of the matching commands. `{"type": "set_cell", "find": "What went well?", "column": 2, "with": "Shipped it"}` sets one table cell, empty or not: `find` is text anywhere in its row (with `occurrence`, `before` and `after` as for any quote), `column` counts from 1 on the left, and `with` is the cell as a pipe table writes it (`<br>` between lines, `""` empties it). **It is the only way to fill an empty cell**, which has no text to quote. It cannot be suggested (`not_suggestible`). `insert` takes exactly one of `after`/`before`, anchored as for `docs insert`, with `"before": "start"` and `"after": "end"` for the ends of the document. `{"type": "set_document", "markdown": "..."}` sets the whole document, as `docs write` does.
- **Pass `--base-revision <revision you read>`** when what you change depends on what you read. If someone has edited since, the edit is refused (exit `5`, `conflict`) and nothing changes: read again and redo it. With `--json`, the refusal carries the document as it is now.
- **Edits are plain edits, made as the user.** They leave comments alone: text a `replace` puts inside a comment's words stays in that comment. Don't edit inside `{++…++}`, `{--…--}` or `{~~…~~}`: those are people's suggestions, to accept or reject. An edit that would change one is refused (exit `2`, `changes_suggestion`) and changes nothing: accept or reject it first, or suggest your change instead.
- People with the document open see the edit at once.

**Attach files and images with `docs attach`** (editor role). `cirrux docs attach <doc> <file> --after <anchor>` (or `--before`, `--at start|end`, anchored as for `insert`) uploads the file and places it as one more edit, then prints the document after it. A PNG, JPEG, GIF or WebP shows in the page; anything else (a PDF, a spreadsheet) is a file card people download. The type is read from the bytes, so naming a file `.png` changes nothing. `--name` sets the name it shows with.
- **Without a place it is only uploaded**, and prints the markdown that places it: put that line, alone, wherever an `insert`, `write` or `edit` takes markdown. Use this to place several files inside one `edit`, or a picture in the middle of a `write`. `--json` gives the attachment (`uuid`, `filename`, `content_type`, `byte_size`, `width`, `height`, `inline`, `markdown`); `--quiet` its uuid.
- **Attaching the same file twice is the same attachment**, so a retry uploads nothing twice. If the upload works but placing it fails (a quote that is not there, a conflict), the error says so and gives the markdown to place it with: fix the anchor and `insert` that, don't attach again.
- An image by URL is not fetched: download it first, then attach the file.

**What markdown a document holds.** `insert`, `write`, `edit` and a `replace`'s `with` take markdown, but a document only holds some of it. Anything else is accepted without an error and quietly flattened, so check your markdown against this list before you send it:
- **Supported:** paragraphs, headings `#` to `######`, bullet and numbered lists (nested too), checklists as GitHub task lists (`- [ ] open`, `- [x] done`), tables as GitHub pipe tables (below), `>` quotes, `---` horizontal rules, `**bold**`, `*italic*`, `<u>underline</u>`, `~~strikethrough~~`, `` `inline code` ``, `[links](https://…)`, text color as `<span data-color="red">red</span>` and a highlight as `<mark data-color="yellow">marked</mark>` (the colors are gray, red, orange, yellow, green, teal, blue, purple and pink; any other is dropped, and `docs read` shows a document's colors the same way, so keep them when you rewrite colored text), line breaks inside a paragraph or item, written as a backslash or two spaces at the end of the line (or `<br>`), and fenced code blocks (```` ``` ```` or `~~~`), kept as code blocks with every space and their language. The language is stored by its usual name, so ```` ```ts ```` reads back as ```` ```typescript ````. Inside a list item a code block becomes the item's lines as inline code, and in a comment it stays inline code.
- **Tables** are GitHub pipe tables: a header row, a delimiter row (`| --- | --- |`), then a line per row, with a blank line before and after. At most 20 columns (more is refused: exit `2`, `invalid_markdown`). A cell is one line: separate its lines with `<br>`, and write a `|` in it as `\|`; `docs read` writes them the same way. A table without a header row reads back with an empty one (`|  |  |`), and an empty header row means none. Alignment colons are accepted and ignored. A `replace` stays inside one cell (one that spans two is `target_spans_blocks`); fill an empty cell with a `set_cell` operation in `edit --operations` (above); to add or remove rows or columns, rewrite the table with `docs write`. A pipe table in a comment stays its text.
- **Not supported, and what becomes of it:** an **image by URL** becomes a link to it (only an `attachment:<uuid>` of this document stays an attachment: add pictures with `docs attach`); a **link** that is not `http`, `https`, `mailto`, `tel` or relative (`javascript:`, `data:`, another document's `attachment:`) keeps its words and loses the link; **raw HTML** other than the tags above becomes its text, while angle brackets around anything that is not an HTML tag stay as written (`<placeholder>`, `List<String>`); footnotes and definition lists are not markdown here at all.

**Suggest with `--suggest`** on `replace`, `insert`, `delete-text` and `edit` (the commenter role is enough). The change is not made: it shows in the editor as a suggestion, with a card people accept or reject. **Prefer suggesting over editing when the user asked you to review, propose, improve or tighten a document someone else will read, or when you only have the commenter role**; edit outright when the user asked you to make the change, or the document is theirs alone to write.
- What it would take out stays, marked for removal, and what it brings in is added, marked. A `replace` that keeps the words and only adds formatting (`"Item one"` → `"**Item one**"`) is suggested as a change of formatting, `{==**Item one**==}{>>s1<<}`. Quotes, `--occurrence`, `--before`, `--after` and `--base-revision` work as for an edit.
- **Each change is its own suggestion**, decided on its own, and `edit --suggest` makes one per operation. Keep each one a single reviewable change: suggest a sentence rewrite as one `replace`, not as a `delete` plus an `insert`.
- **Say why with `--comment <markdown>`** (in `edit --operations`, a `"comment"` field on each operation). It is the first message on the suggestion's card. Do it whenever the reason is not obvious from the change itself.
- A `delete-text --suggest` of a whole paragraph takes its break too, so accepting it leaves no empty line.
- It prints the document after it, then each new suggestion with its `[s1]` reference and uuid (`--json`: `suggestions` holds the new uuids, one per operation, in order).
- `write` cannot suggest; neither can `edit` with `set_document` (exit `2`, `not_suggestible`). Suggest the parts that change instead. Text already suggested for removal is `nothing_to_suggest`.
- **Deciding:** `suggestions accept` makes the change and `suggestions reject` drops it, both closing the suggestion (editor role, `docs.write`). Only accept or reject other people's suggestions when the user asked you to. `suggestions withdraw` takes back one of yours; `comments delete` on a suggestion does the same. Suggestion uuids are in `docs read --comments` (and `--json`).

**Don't start a new document with an `# H1`.** The title (`docs create --title`, or `docs rename`) is the document's heading, shown above the body. Put it there and begin the body with the content itself. Repeating the title as an H1 shows it twice.

**Comment with `docs comments`** (the commenter role is enough). Comment when you want to question or flag something without proposing words for it; when you know what it should say, suggest the change instead.
- `comments add --on <quote>` marks the comment on those words, matched like an edit's quote (`--occurrence`, `--before`, `--after`); without `--on` it is on the whole document. The body is markdown.
- Comment UUIDs are in `docs read --comments` (and `--json`, which also has each message's UUID). Every command prints the comment after it.
- You can only edit or delete your own words; deleting someone else's comment needs the manager or owner role. A suggestion (`[s1]`) is not resolved: it is accepted or rejected (`docs suggestions`).

**What you may do depends on your role on the document**, which `docs list` and `docs get` show:
- a viewer can only read it, and a commenter can also comment and suggest;
- an editor can also edit and rename it, and accept or reject suggestions;
- trashing and restoring need the owner or a manager.

A refusal exits `4` with the reason. An untitled document has a null `title` in `--json` and shows as "Untitled document" in text.

Reads need the `docs.read` scope, writes `docs.write`, and public links `docs.share`. A session created before those scopes existed fails with exit code `4` and a hint: run `cirrux logout && cirrux login` to re-grant.

## Search

`cirrux contacts search` is a separate, much simpler thing — a plain substring match over an addressbook, documented above. `cirrux drive search` speaks this same language with Drive's own operators, documented under Drive. Everything below is about mail.

`cirrux thread search "<query>"` and `cirrux email search "<query>"` both hit the same search engine — the difference is the grouping of results. Use `thread search` when the user cares about conversations, `email search` when they care about individual messages (e.g. "find every email with an attachment").

**Scope every search you can.** When the user mentions a mailbox (by address, alias, or any identifier in the request), resolve it via `cirrux mailbox list` and pass `--mailbox-uuid <uuid>` on the search. Unscoped search returns results across every mailbox the user can access — fine for genuinely cross-mailbox queries ("everything unread from Alice"), but noise when the user clearly meant one inbox.

```bash
cirrux thread search "<query>" --mailbox-uuid <uuid>   # restrict to one mailbox (preferred)
cirrux thread search "<query>" --label Receipts        # only results carrying a label (name or label UUID)
cirrux thread search "<query>" --limit 50              # 1-100 (default 25)
cirrux thread search "<query>" --cursor <cur>          # pagination cursor from the previous response
```

Supported query operators (ANDed by default, prefix with `-` to negate):

| Operator                      | Example                                                                      |
| ----------------------------- | ---------------------------------------------------------------------------- |
| `from:`                       | `from:alice@example.com`                                                     |
| `to:` / `cc:` / `bcc:`        | `to:me@example.com`                                                          |
| `subject:`                    | `subject:"quarterly review"`                                                 |
| `body:`                       | `body:invoice`                                                               |
| `is:read` / `is:unread`       | `is:unread`                                                                  |
| `is:starred` / `is:unstarred` | `is:starred`                                                                 |
| `is:replied`                  | `is:replied`                                                                 |
| `has:attachment`              | `has:attachment`                                                             |
| `in:`                         | `in:inbox`, `in:sent`, `in:drafts`, `in:scheduled`, `in:archive`, `in:trash`, `in:spam`, `in:snoozed`, `in:starred` |
| `label:`                      | `label:Receipts`, `label:"Project X"`, `label:project-x`, `-label:done`      |
| `after:` / `before:`          | `after:2026-01-01 before:2026-04-01`                                         |
| `larger:` / `smaller:`        | `larger:10M`, `smaller:500K` (the message's size; K, M, G)                   |
| `priority:`                   | `priority:urgent`, `priority:high`, `priority:any`, `priority:none` (the conversation's) |
| Bare term                     | `invoice` (full-text)                                                        |
| Phrase                        | `"monthly report"`                                                           |
| Negate                        | `-from:noreply@example.com`, `-(from:a@example.com OR from:b@example.com)`   |
| Either (uppercase `OR`)       | `from:alice OR from:bob`, `invoice OR receipt`                               |
| Group                         | `(from:alice OR from:bob) has:attachment`                                    |

Results exclude trash and junk unless the query asks for them with `in:trash` or `in:spam`. Quote the whole query when it contains spaces or shell metacharacters: `cirrux thread search "from:alice is:unread"`.

**`OR` binds tighter than the implicit AND**, as in Gmail: `invoice OR receipt is:unread` means `(invoice OR receipt) AND is:unread`. Only uppercase `OR` is an operator; a lowercase `or` is an ordinary word. Use brackets to group differently. A dangling `OR`, empty `()` or unbalanced brackets are rejected with exit code `2` and a message saying what to fix.

**Custom labels go through `label:` (or `--label`), never `in:`.** `in:` only knows the system folders; `in:Receipts` is rejected with exit code `2`. A label name matches case-insensitively, with hyphens standing in for spaces or slashes, and it matches the label of that name in *every* mailbox searched, so scope with `--mailbox-uuid` when the user means one account. A name that matches no label returns zero results, not an error: when a label search comes back empty, check the name with `cirrux mailbox labels list <mailbox-uuid>`. `--label <label-uuid>` targets exactly one label and limits the search to that label's mailbox. `label:inbox` and the other system folder names work the same as `in:`.

**Every operator needs a value.** `before:` on its own is rejected with exit code `2`; write the whole pair or leave it out.

**Dates only ever reach search through `after:` / `before:`, written as `YYYY-MM-DD`.** A month name or a loose date is a bare term matched against the message *text*, not against its date. `after:` includes the whole day you name, `before:` excludes it, so "everything from April 2023" is `after:2023-04-01 before:2023-05-01` — not `April 2023`, and not those two dates as bare terms.

**Priority is the user's own.** Threads and emails carry `priority` (`urgent`, `high`, `medium`, `low`, or `null`): how the user ranks the mail, which the mail app can sort the inbox by. It is not the sender's priority and never leaves Cirrux. A thread's priority is the most urgent of its messages, and `thread priority` puts it on the latest message and takes it off the others. To work through an inbox in batches, take what has none yet, `cirrux thread search "in:inbox priority:none" --json`, and set each with `cirrux thread priority`. Only prioritize when the user asked you to.

**Sizes are `size_bytes`.** Each email in search results carries `size_bytes`: what it takes up in the user's storage, attachments included, the size `larger:` and `smaller:` compare. A thread's `size_bytes` is the sum of its messages. `larger:` tests each message, so `larger:10M` finds the threads that hold a message over 10 MB. Results always come newest first, so to show the user what takes the most space, filter with `larger:` and sort the JSON yourself:

```bash
cirrux email search "larger:5M" --limit 100 --json | jq -r '.data | sort_by(-.size_bytes)[] | "\(.size_bytes)\t\(.subject)"'
```

## Common workflows

**Show the latest inbox threads for the user's first mailbox:**

```bash
mb=$(cirrux mailbox list --quiet | head -1)
cirrux thread list "$mb" --label inbox --limit 10
```

**Show what is on the user's calendar today:**

```bash
cirrux calendar events list --today
```

**Find the next meeting with someone:**

```bash
cirrux calendar events list --query "with:jan@example.com" --days 90 --limit 1
```

**Book a meeting on the user's default calendar:**

```bash
cal=$(cirrux calendar list --json | jq -r '.data[] | select(.is_default and .can_write) | .calendar_uuid' | head -1)

# --quiet gives back the new event's id, which is what update and delete take.
id=$(cirrux calendar events create "$cal" --title "Design review" \
  --start 2026-09-02T14:00 --end 2026-09-02T15:00 --timezone Europe/Amsterdam \
  --attendee "Jane <jane@example.com>" --quiet)

cirrux calendar events update "$cal" "$id" --location "Room 2"
```

**Accept a meeting the user was invited to:**

```bash
# Find the invitation by title, then answer it. The organizer gets the reply by email.
ev=$(cirrux calendar events list "$cal" --days 14 --json \
  | jq -r '.data[] | select(.title == "Quarterly planning") | .id' | head -1)

cirrux calendar events rsvp "$cal" "$ev" --status accepted
```

**Move one instance of a repeating meeting without touching the rest:**

```bash
# Take the occurrence id straight from the listing; do not build one by hand.
occ=$(cirrux calendar events list "$cal" --days 14 --json \
  | jq -r '.data[] | select(.title == "Standup") | .id' | sed -n 2p)

cirrux calendar events update "$cal" "$occ" \
  --start 2026-09-09T11:00 --end 2026-09-09T11:30 --timezone Europe/Amsterdam
```

**Find someone's email address:**

```bash
cirrux contacts search "jane" --quiet | head -1 | xargs cirrux contacts get
```

**Add a phone number without losing the ones a contact already has:**

```bash
uuid=$(cirrux contacts search "jane doe" --quiet | head -1)
cirrux contacts get "$uuid" --json \
  | jq '.phones += [{"phone": "+31 6 1234 5678", "types": ["cell"]}]' \
  | cirrux contacts update "$uuid" --from-json -
```

The same edit-the-JSON pattern adds an address (`.addresses += [{"street": "...", "city": "..."}]`) or a link (`.links += [{"kind": "url", "url": "https://...", "label": "Homepage"}]`).

**Pull a week as JSON, keeping only the timed meetings the user has to attend:**

```bash
cal=$(cirrux calendar list --json | jq -r '.data[] | select(.is_default) | .calendar_uuid' | head -1)

# Recurring series come back already expanded, so this is every actual meeting in the week —
# no RRULE interpretation needed.
cirrux calendar events list "$cal" --days 7 --json \
  | jq -r '.data[] | select(.all_day | not) | "\(.start.date_time)  \(.title)"'
```

**Find a single email by subject in a specific mailbox and apply a verb:**

```bash
# Resolve the mailbox UUID (look it up by address, not by guessing).
mb=$(cirrux mailbox list --json | jq -r '.data[] | select(.primary_address == "demo@example.com") | .uuid')

# Scope the search to that mailbox and require it's still in the inbox.
uuid=$(cirrux email search "subject:\"welcome\" in:inbox" --mailbox-uuid "$mb" --quiet | head -1)

# Apply a verb (archive, trash, spam, untrash, unspam, unarchive, or move).
cirrux email archive "$uuid"
```

**Read the full body of every email in a thread:**

```bash
cirrux thread get <thread-uuid> --quiet | while read email_uuid; do
  cirrux email content "$email_uuid" body
done
```

**Save every attachment from an email:**

```bash
cirrux email get <email-uuid> --json \
  | jq -r '.attachments[] | "\(.uuid)\t\(.filename // "attachment-\(.uuid)")"' \
  | while IFS=$'\t' read uuid name; do
      cirrux attachment download "$uuid" > "$name"
    done
```

**Download every file in a Drive folder to the current directory:**

```bash
cirrux drive list <folder-uuid> --json \
  | jq -r '.files[] | "\(.uuid)\t\(.name)"' \
  | while IFS=$'\t' read uuid name; do
      cirrux drive download "$uuid" > "$name"
    done
```

**Find unread mail from a specific sender and print each body:**

```bash
cirrux thread search "from:alice@example.com is:unread" --quiet \
  | while read thread_uuid; do
      cirrux thread get "$thread_uuid" --quiet | while read email_uuid; do
        cirrux email content "$email_uuid" body
      done
    done
```

**Mark every unread email from a sender as read:**

```bash
cirrux email search "from:newsletter@example.com is:unread" --quiet \
  | xargs -I {} cirrux email read {}
```

**Compose and send a reply to an email:**

The server derives the recipient, the `Re:` subject and the address to send from, and quotes the original below your text.

```bash
parent="<email-uuid>"
mb=$(cirrux email get "$parent" --json | jq -r '.mailbox_uuid')

cat > /tmp/reply.md <<'EOF'
Thanks Alice, let's **circle back** next week.

A few quick thoughts:
- The Q1 numbers look solid
- I'll send the deck on Monday
EOF

draft=$(cirrux draft create --mailbox-uuid "$mb" --in-reply-to "$parent" \
  --markdown /tmp/reply.md --quiet)

cirrux draft send "$draft"
```

Drop the final `cirrux draft send` if you want to leave the draft for the user to review and send themselves. Add `--reply-all` to answer everyone on the original (To and Cc, minus the user's own addresses), and `--from <address>` to answer from a different alias than the one the original was sent to.

**Forward an email with a note:**

```bash
original="<email-uuid>"
mb=$(cirrux email get "$original" --json | jq -r '.mailbox_uuid')

printf 'Bob, see below. Can you pick this up?\n' > /tmp/note.md

cirrux draft create --mailbox-uuid "$mb" --forward "$original" \
  --markdown /tmp/note.md --to bob@example.com
```

The subject becomes `Fwd: <original subject>` and the original's attachments come along.

**The same reply as raw MIME** (only when markdown can't express it). It gets no signature. You write every header yourself:

```bash
parent="<email-uuid>"
mb=$(cirrux email get "$parent" --json | jq -r '.mailbox_uuid')

draft=$(cat <<EOF | cirrux draft create --mailbox-uuid "$mb" --in-reply-to "$parent" --quiet
From: me@example.com
To: alice@example.com
Subject: Re: Quarterly review

Thanks Alice, let's circle back next week.

--
Me
EOF
)
```

### Snooze everything from a sender until Monday

```bash
mb=$(cirrux mailbox list --quiet | head -1)
cirrux thread search "from:alice@example.com in:inbox" --mailbox-uuid "$mb" --quiet \
  | while read -r thread; do
      cirrux thread snooze "$thread" --until "monday" --quiet
    done
```

### Send a nudge and remind yourself if it goes unanswered

```bash
mb=$(cirrux mailbox list --quiet | head -1)
draft=$(cirrux draft create --mailbox-uuid "$mb" --markdown /tmp/nudge.md \
  --subject "Following up" --to alice@example.com --quiet)
cirrux draft send "$draft" --remind-at "+3d" --remind-if-no-reply
```

If Alice replies within three days the reminder is dropped silently; otherwise the sent message comes back to the inbox.

### Review what's waiting to come back

```bash
mb=$(cirrux mailbox list --quiet | head -1)
cirrux thread list "$mb" --label snoozed --json | jq -r '.data[] | "\(.snooze_until)\t\(.uuid)"'
```

## Tips for agents

- Always inspect `cirrux <command> --help` before guessing flags — the CLI is self-documenting and new flags land there first.
- Prefer `--json` when you need to extract specific fields, and `--quiet` when you're piping UUIDs into the next call.
- UUIDs are opaque strings — never try to construct or mutate them.
- For big batch loops (bulk uploads, mass mutations), let the CLI pace itself — it absorbs `429`s by waiting and retrying. Don't add your own tight retry-on-nonzero-exit loop; if a command exits `6` (`rate_limited`), the limit is genuinely saturated, so pause before continuing rather than hammering.
- When the user asks about "the latest email" or "this thread", resolve the UUID by listing first (e.g. `thread list --limit 1`) rather than assuming one.
- For anything finding-by-content ("emails from X", "unread invoices", "that thread about the contract"), reach for `thread search` / `email search` before listing — search is faster than paginating `thread list`.
- **Resolve the mailbox before searching.** When the user names a mailbox (an address, an alias, or any identifier in their request), run `cirrux mailbox list` first and pass `--mailbox-uuid <uuid>` on every subsequent search. Unscoped search across mailboxes the user can access wastes a call and returns noise. The only time to skip this is when the user explicitly asks across mailboxes ("anything unread anywhere from Alice").
- Mutations available today: `email read` / `unread` / `flag` / `unflag`, the move verbs (`email archive` / `unarchive` / `trash` / `untrash` / `spam` / `unspam` / `move`), `email delete` / `thread delete` to delete mail permanently, which can't be undone (a draft is refused, use `draft delete`), `email labels add` / `labels remove` for custom labels, the same verbs for whole conversations (`thread archive` / `unarchive` / `trash` / `untrash` / `spam` / `unspam` / `read` / `unread` / `flag` / `unflag` / `move`, `thread labels add` / `remove`), `mailbox labels create` / `update` / `delete` for managing the labels themselves, `mailbox addresses create` / `update` / `delete` for a mailbox's addresses (aliases), `mailbox filters create` / `update` / `delete` for server-side filter rules, `email snooze` / `unsnooze` and `thread snooze` / `unsnooze` for wake-ups, `draft create` / `draft update` / `draft delete` / `draft send` for drafts (both `create` and `send` accept `--remind-at`), and for Drive: `drive upload` / `replace` / `trash` / `delete` / `rename` / `move` for files, `drive folder create` / `get` / `rename` / `move` / `trash` / `delete` for folders, and `drive share create` / `get` / `revoke` for public links, `calendar events create` / `update` / `delete` for calendar events, `docs create` / `rename` / `trash` / `restore` for documents, and `docs replace` / `insert` / `delete-text` / `write` / `edit` for their content, `docs comments add` / `reply` / `edit` / `resolve` / `reopen` / `delete` for comments, `--suggest` on the content commands with `docs suggestions accept` / `reject` / `withdraw` for suggestions, `tasks create` / `update` / `complete` / `reopen` / `delete` for tasks and `tasks lists create` / `update` / `delete` for task lists, and `contacts create` / `update` / `delete` for contacts.
