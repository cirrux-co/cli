# Cirrux CLI

Command-line interface for [Cirrux](https://cirrux.co). Browse mailboxes, read threads and emails, download attachments, and manage Drive files — scriptable from the shell or from an AI coding assistant.

## Install

```bash
brew install cirrux-co/tap/cirrux
```

On Arch Linux or Manjaro, download the package from the latest release and install it:

```bash
curl -fLO https://github.com/cirrux-co/cli/releases/latest/download/cirrux-cli-any.pkg.tar.zst
sudo pacman -U cirrux-cli-any.pkg.tar.zst
```

To update, run the same two commands again.

## Getting started

```bash
cirrux login            # browser-based OAuth
cirrux whoami           # confirm which user and workspace you're on
cirrux mailbox list     # list your mailboxes
cirrux doctor           # check the install, sign-in and coding agent setup
```

When `cirrux login` runs in a terminal and finds Claude Code or Codex on the machine, it offers to connect them (see [AI coding assistants](#ai-coding-assistants)).

### Logging in on a headless or remote machine

`cirrux login` opens a browser and waits for a redirect to a local port — which works on your own
machine, but not on a server you've SSH'd into (the browser would be on your laptop, not the server).
For those cases use the device flow:

```bash
cirrux login --no-browser
```

It prints a verification URL and a short code:

```
To sign in, open this URL in a browser on any device:

    https://auth.cirrux.co/device

and enter the code:

    WXYZ-1234

Waiting for you to authorize...
```

Open the URL on any device (e.g. your laptop), sign in, enter the code, and pick a workspace. The CLI
polls in the background and finishes automatically once you approve. No inbound connection to the
remote machine is needed. The CLI also falls back to this flow automatically when it detects a headless
environment (an SSH session, or no display server).

#### Scripting the device flow (`--json`)

Add `--json` to get machine-readable events instead of prose. The CLI prints one line with the code
**before** it starts blocking, then a second line once you approve:

```bash
cirrux login --no-browser --json
```

```json
{"event":"device_code","user_code":"WXYZ-1234","verification_uri":"https://auth.cirrux.co/device","expires_in":900}
{"event":"logged_in","workspace":{"uuid":"...","name":"Acme"},"user":{"uuid":"...","username":"you@acme.com","first_name":"You","last_name":"Acme"},"scopes":["email.read"]}
```

The single process stays alive between the two lines, so an agent can read the first line, show you the
code, and wait for the same process to exit. In `--json` mode progress notices go to stderr, keeping
stdout to just those two events.

### Limiting what a login can do (`--scopes`)

By default a login can do everything the CLI can. `--scopes` limits one login to the scopes you name,
comma-separated, and the approval screen offers only those (plus your profile, which every login has):

```bash
cirrux login --no-browser --scopes drive.create,drive.read
```

The limit belongs to that login alone. The CLI on your laptop keeps what it has, and logging in there
again never widens what this machine can do. A server signed in like this can upload and read files but
cannot read or send mail, and cannot replace, rename, trash or delete anything, so a stolen token there
cannot touch your existing backups. Each login is listed under Settings, Security, Sessions, where you
can sign it out on its own.

Valid scopes: `user.profile`, `email.read`, `email.write`, `email.send`, `drive.read`, `drive.create`,
`drive.update`, `drive.delete`, `drive.share`, `calendar.read`, `calendar.write`, `tasks.read`, `tasks.write`,
`contacts.read`, `contacts.write`, `docs.read`, `docs.comment`, `docs.write`, `docs.share`. Creating or revoking
a public link needs `drive.share` (Drive) or `docs.share` (Docs). `cirrux whoami` shows what
the current login holds. Without `email.read`, changing or sending mail prints only the uuid of what changed,
and replying to or forwarding an email is refused.

### Using a workspace API key

For a script or server that shouldn't log in, give the CLI a workspace API key instead: in
`CIRRUX_API_KEY`, or with `--api-key <key>` for a single command (the flag wins over the variable). A
workspace admin issues keys at [admin.cirrux.co/api-keys](https://admin.cirrux.co/api-keys).

```bash
export CIRRUX_API_KEY=cxk_...
cirrux whoami                         # shows it's using the key, and what the key works with
cirrux thread list <mailbox-uuid> --label inbox

cirrux --api-key cxk_... mailbox list # just this one command
```

Prefer the variable: a key typed on the command line ends up in your shell history, and anyone who can
list the machine's processes sees it while the command runs.

While a key is given, every command uses it, even if you're also logged in. A key belongs to the
workspace, not to a person, so it only works with the mail commands (`mailbox`, `thread`, `email`,
`draft` and `attachment`), in the mailboxes it was issued for, and with the permissions it was issued
with. Any other command stops with exit code `4` and says so. Unset the variable (and leave out
`--api-key`) to use your login again.

## Usage

```bash
# List recent inbox threads
cirrux thread list <mailbox-uuid> --label inbox --limit 20

# Open a thread and see every non-deleted email in it
cirrux thread get <thread-uuid>

# Search threads or individual emails across your mailboxes
cirrux thread search "from:alice is:unread"
cirrux email search "has:attachment after:2026-01-01" --limit 50
cirrux thread search "invoice" --label Receipts

# Read one email's HTML body or full MIME
cirrux email content <email-uuid> body
cirrux email content <email-uuid> raw > message.eml

# Mark read/unread or flag/unflag
cirrux email read <email-uuid>
cirrux email flag <email-uuid>

# Save an attachment to disk
cirrux attachment download <attachment-uuid> > attachment.pdf
```

### Compose & drafts

```bash
# MIME mode — you assemble the full RFC 5322 message
cirrux draft create --mailbox-uuid <mailbox-uuid> --file message.eml
cat message.eml | cirrux draft create --mailbox-uuid <mailbox-uuid>

# Markdown mode — supply a body plus structured headers
cirrux draft create --mailbox-uuid <mailbox-uuid> --markdown body.md \
  --subject "Hi" --to alice@example.com --cc bob@example.com

# Reply (--mailbox-uuid must be the parent's mailbox). In markdown mode the server
# derives To, the "Re:" subject and the address to send from; --reply-all adds everyone else
cirrux draft create --mailbox-uuid <mailbox-uuid> --markdown reply.md --in-reply-to <email-uuid>
cirrux draft create --mailbox-uuid <mailbox-uuid> --markdown reply.md --in-reply-to <email-uuid> --reply-all

# Forward: your markdown, then the forwarded message, with the original's attachments
cirrux draft create --mailbox-uuid <mailbox-uuid> --markdown note.md --forward <email-uuid> --to bob@example.com

# Send from one of the mailbox's other addresses (aliases)
cirrux draft create --mailbox-uuid <mailbox-uuid> --markdown body.md --to alice@example.com --from sales@example.com

# A MIME reply links with --in-reply-to too, and carries its own headers
cirrux draft create --mailbox-uuid <mailbox-uuid> --file reply.eml --in-reply-to <email-uuid>

# Attach files already in Cirrux by uuid: an email's attachment, a Drive file (repeatable)
cirrux draft create --mailbox-uuid <mailbox-uuid> --markdown body.md --to alice@example.com \
  --attachment <attachment-uuid> --drive-file <file-uuid>

# Sign with the mailbox's default signature, or another of its signatures (unsigned otherwise)
cirrux mailbox signatures list <mailbox-uuid>
cirrux mailbox signatures create <mailbox-uuid> --name Work --markdown signature.md
cirrux draft create --mailbox-uuid <mailbox-uuid> --markdown body.md --to alice@example.com --signature default
cirrux draft create --mailbox-uuid <mailbox-uuid> --markdown body.md --to alice@example.com --signature <signature-uuid>

# Change a draft in place: only what you pass changes, and a recipient flag replaces that list
cirrux draft update <draft-uuid> --markdown body.md --subject "Updated plan"
cirrux draft update <draft-uuid> --to alice@example.com --clear-cc
cirrux draft update <draft-uuid> --add-drive-file <file-uuid> --remove-attachment <attachment-uuid>

cirrux draft send <draft-uuid>
cirrux draft delete <draft-uuid>
```

Anything you pass explicitly (`--to`, `--cc`, `--subject`, `--from`) wins over what the server derives. `--reply-all`, `--forward`, `--from` and `--signature` only work with `--markdown`, and `--forward` can't be combined with `--in-reply-to`.

A markdown draft is unsigned unless you pass `--signature`: `default` for the mailbox's default signature, or a uuid (`cirrux mailbox signatures list` shows them, the default marked). It goes below your text and above the quoted original of a reply, where the app puts it, so leave your own sign-off out of the body.

`--attachment` and `--drive-file` attach files that are already in Cirrux: the server copies them, so nothing is downloaded, up to 25 MB a file and 35 MB together. To attach a file from your computer, `cirrux drive upload` it first.

`draft update` keeps the signature and the quoted original of a reply or the forwarded message when you replace the body with `--markdown` (a path, or `-` for stdin). `--add-attachment`/`--add-drive-file` add files and keep the rest; `--remove-attachment` takes one of the draft's attachments off. A draft that is scheduled to send can't be updated; cancel the scheduled send in the app first.

`draft send` needs the `email.send` OAuth scope (separate from `email.write`); if you logged in before send existed, run `cirrux logout && cirrux login` to re-grant.

### Snooze and reminders

`cirrux email snooze` and `cirrux thread snooze` take an email or conversation out of the inbox and bring it back, unread, at a time you pick. `--until` accepts `+2d`, `+3h`, `tomorrow 9am`, `tonight`, `monday`, `3 hours`, `mar 20`, or an ISO 8601 timestamp, resolved in your machine's local timezone. Add `--if-no-reply` to cancel the wake-up automatically when the other party replies.

```bash
cirrux email snooze <email-uuid> --until "tomorrow 9am"
cirrux thread snooze <thread-uuid> --until "+3d" --if-no-reply
cirrux thread list <mailbox-uuid> --label snoozed
```

The same `--remind-at` / `--remind-if-no-reply` pair works on `draft create` and `draft send`, so you can send a message and have it come back to you if nobody answers. A reminder set at create time stays inert until the message is actually sent.

**Attachments on outgoing mail:** there is no `--attach` flag, and markdown mode cannot carry files of your own (a `--forward` copies the original's attachments, nothing more). The only way to send any other attachment is to build a complete, valid MIME message yourself (a `multipart/mixed` body with each file as a base64-encoded part marked `Content-Disposition: attachment`) and pass it via `--file` or stdin. The backend then decodes and stores those parts, so the draft sends normally. Supply well-formed MIME; a malformed or truncated message may be rejected or drop the part. The `cirrux attachment` commands are download-only and do not add files to a draft.

### Drive

```bash
# List the root, then list a folder
cirrux drive list
cirrux drive list <folder-uuid>
cirrux drive list <folder-uuid> --limit 200

# Find files and folders by name (same operators as mail search, plus type:, owner:, is:shared)
cirrux drive search "acme contract"
cirrux drive search "invoice type:pdf after:2026-01-01" --folder <folder-uuid>

# File metadata
cirrux drive get <file-uuid>

# Download a file (decrypted locally; raw bytes to stdout — pipe to a file)
cirrux drive download <file-uuid> > report.pdf
# ...or stream straight to a path (recommended for large files)
cirrux drive download <file-uuid> --output report.pdf

# Upload a file (4000 GB max); omit the folder to land in the root
cirrux drive upload <folder-uuid> --file ./report.pdf
cirrux drive upload --file ./notes.txt --name renamed.txt --content-type text/plain
cirrux drive upload <folder-uuid> --attachment <attachment-uuid>   # save an email attachment, copied on the server

# Replace a file's contents in place, keeping its UUID (4000 GB max)
cirrux drive replace <file-uuid> --file ./report-v2.pdf

# Trash (reversible) or permanently delete a file
cirrux drive trash <file-uuid>
cirrux drive delete <file-uuid>

# Create a public download link (anyone with the link can download, no login)
cirrux drive share create <file-uuid>
cirrux drive share create <folder-uuid> --folder
cirrux drive share get <file-uuid>
cirrux drive share revoke <file-uuid>

# Calendars (recurring series come back already expanded)
cirrux calendar list
cirrux calendar events list --today                              # every calendar
cirrux calendar events list --query "with:jan@example.com"       # search every calendar
cirrux calendar events list <calendar-uuid> --today
cirrux calendar events list <calendar-uuid> --on 2026-09-02
cirrux calendar events list <calendar-uuid> --from 2026-09-01 --to 2026-09-08
cirrux calendar events create <calendar-uuid> --title "Coffee" --start 2026-09-02T10:00 --end 2026-09-02T10:30
cirrux calendar events create <calendar-uuid> --title "Offsite" --all-day --start 2026-09-02 --end 2026-09-04
cirrux calendar events update <calendar-uuid> <event-uuid> --location "Room 2"
cirrux calendar events update <calendar-uuid> <uuid>_20260909T070000Z --title "Long standup"  # one occurrence
cirrux calendar events delete <calendar-uuid> <event-uuid> --yes
cirrux calendar events delete <calendar-uuid> <event-uuid> --yes --send-updates none  # no cancellation email
cirrux calendar events rsvp <calendar-uuid> <event-uuid> --status accepted

# Scheduling pages (booking links at book.cirrux.co/s/<slug>)
cirrux scheduling pages list
cirrux scheduling pages create --title "Intro call" --duration 30
cirrux scheduling pages create --title "Office hours" --duration 20m --hours "tue,thu 14:00-17:00" --notice 1d
cirrux scheduling pages create --title "Launch demo" --duration 30 \
  --slot 2026-12-03T10:00:00+01:00 --slot 2026-12-03T14:00:00+01:00 --slot 2026-12-04T09:30:00+01:00
cirrux scheduling pages create --title "Contract review" --duration 1h --hold \
  --slot 2026-12-03T10:00:00+01:00 --slot 2026-12-04T14:00:00+01:00   # blocked in your calendar until one is booked
cirrux scheduling pages update <page-uuid> --hours "mon-fri 09:00-12:00"
cirrux scheduling pages update <page-uuid> --off
cirrux scheduling pages slots <page-uuid>                          # the times its link offers now
cirrux scheduling pages delete <page-uuid> --yes

# Tasks and the task lists they live on
cirrux tasks list
cirrux tasks list --due-before 2026-11-02
cirrux tasks create --list <task-list-uuid> --title "Pay rent" --due 2026-11-01
cirrux tasks complete <task-uuid>
cirrux tasks lists list
cirrux tasks lists create --name "Groceries"
cirrux tasks lists update <task-list-uuid> --name "Errands"
cirrux tasks lists delete <task-list-uuid> --yes

# Contacts (a contact lives in an addressbook)
cirrux contacts addressbooks
cirrux contacts list <addressbook-uuid>
cirrux contacts search "acme"
cirrux contacts search "jane" --addressbook-uuid <addressbook-uuid>
cirrux contacts get <contact-uuid>
cirrux contacts create <addressbook-uuid> --given Jane --family Doe --email work:jane@acme.example
cirrux contacts update <contact-uuid> --title CFO
cirrux contacts get <contact-uuid> --json | jq '.phones += [{"phone": "+31 6 1234 5678"}]' | cirrux contacts update <contact-uuid> --from-json -
cirrux contacts delete <contact-uuid> --yes

# Docs (every document argument also takes a docs.cirrux.co link)
cirrux docs list --query "roadmap"
cirrux docs get https://docs.cirrux.co/d/<uuid>
cirrux docs read https://docs.cirrux.co/d/<uuid> --comments
cirrux docs replace <document-uuid> "Monday" "Friday"
cirrux docs insert <document-uuid> "## Risks" --at end
cirrux docs attach <document-uuid> chart.png --after "section:Results"
cirrux docs comments add <document-uuid> "Is this firm?" --on "Monday"
cirrux docs create --title "Launch plan"
cirrux docs rename <document-uuid> "Launch plan v2"
cirrux docs trash <document-uuid>
cirrux docs restore <document-uuid>
cirrux docs share create <document-uuid>
```

### Commands

| Command                                                               | What it does                                                                                         |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `cirrux login` / `cirrux logout` / `cirrux whoami`                    | Browser OAuth (`--no-browser` for headless/remote machines), sign out, show current user + workspace |
| `cirrux feedback [message]`                                           | Send feedback about Cirrux or the CLI to the team (reads stdin if no message)                         |
| `cirrux mailbox list`                                                 | List mailboxes you have access to                                                                    |
| `cirrux mailbox get <mailbox-uuid>`                                   | Mailbox metadata                                                                                     |
| `cirrux mailbox addresses list <mailbox-uuid>`                        | A mailbox's addresses (aliases): primary, deactivated and auto-created ones flagged                  |
| `cirrux mailbox addresses create\|update\|delete ...`                  | Add an alias, `--deactivate`/`--activate` it or make it `--primary`, or remove it                    |
| `cirrux mailbox signatures list <mailbox-uuid>`                       | A mailbox's signatures: uuid, default, mode, name (`--json` adds the `html`)                         |
| `cirrux mailbox signatures create\|update\|delete ...`                 | Make one from `--markdown` or `--html` (a file, or `-` for stdin), change it or make it `--default`, or delete it |
| `cirrux thread list <mailbox-uuid>`                                   | List threads in a mailbox (`--label`, `--limit`, `--cursor`)                                         |
| `cirrux thread get <thread-uuid>`                                     | Thread with all non-deleted emails                                                                   |
| `cirrux thread search <query>`                                        | Search threads across your mailboxes (`--mailbox-uuid`, `--label`, `--limit`, `--cursor`)            |
| `cirrux thread snooze <thread-uuid> --until <when>`                   | Snooze a whole conversation (`--if-no-reply`); `cirrux thread unsnooze` cancels                      |
| `cirrux thread archive\|trash\|spam\|read\|flag <thread-uuid>`        | Act on a whole conversation as the web app would (each has an undo: `unarchive`, `untrash`, ...)    |
| `cirrux thread move <thread-uuid>` / `thread labels add\|remove`      | File a conversation under a label, or label it (`--type` or `--label-uuid`)                          |
| `cirrux email get <email-uuid>`                                       | Email metadata                                                                                       |
| `cirrux email content <email-uuid> body\|raw`                         | Rendered HTML body or full MIME                                                                      |
| `cirrux email search <query>`                                         | Search individual emails across your mailboxes                                                       |
| `cirrux email read <email-uuid>` / `cirrux email unread <email-uuid>` | Mark an email as read or unread                                                                      |
| `cirrux email flag <email-uuid>` / `cirrux email unflag <email-uuid>` | Flag (star) or unflag an email                                                                       |
| `cirrux thread priority <thread-uuid> <level>` / `cirrux email priority <email-uuid> <level>` | Your own priority: `urgent`, `high`, `medium`, `low`, or `none` to clear. Search with `priority:` |
| `cirrux email snooze <email-uuid> --until <when>`                     | Snooze an email until later (`--if-no-reply`); `cirrux email unsnooze` cancels                       |
| `cirrux email delete <email-uuid>` / `cirrux thread delete <thread-uuid>` | Permanently delete an email or a thread, skipping the trash (`--yes` skips the prompt); drafts stay |
| `cirrux draft create --mailbox-uuid <uuid>`                           | Create a draft from a MIME message (`--file`/stdin) or markdown (`--markdown` + headers); `--in-reply-to` links a reply, `--reply-all`, `--forward`, `--from`; `--signature` signs it; `--attachment`/`--drive-file` attach files by uuid |
| `cirrux draft update <draft-uuid>`                                    | Change a draft's body (`--markdown`), subject or recipients; `--clear-cc`/`--clear-bcc` empty a list; `--add-attachment`/`--add-drive-file`/`--remove-attachment` |
| `cirrux draft send <draft-uuid>`                                      | Send a draft immediately (needs the `email.send` scope); `--remind-at <when>` sets a follow-up reminder |
| `cirrux draft delete <draft-uuid>`                                    | Delete a draft                                                                                       |
| `cirrux attachment get <attachment-uuid>`                             | Attachment metadata                                                                                  |
| `cirrux attachment download <attachment-uuid>`                        | Raw bytes to stdout (use `--json` for base64url)                                                     |
| `cirrux drive search <query>`                                         | Find files, folders and documents by name, each with where it sits and its link (`--folder`, `--limit`, `--cursor`) |
| `cirrux drive list [folder-uuid]`                                     | List folders and files in a folder (omit for the root)                                               |
| `cirrux drive get <file-uuid>`                                        | File metadata                                                                                        |
| `cirrux drive download <file-uuid>`                                   | Decrypt locally; raw bytes to stdout (`--output <path>` to stream to a file, `--json` for base64url) |
| `cirrux drive upload [folder-uuid] --file <path>`                     | Encrypt locally and upload, 4000 GB max (`--name`, `--content-type`); `--attachment <uuid>` saves an email attachment instead |
| `cirrux drive replace <file-uuid> --file <path>`                      | Replace a file's contents in place, keeping its UUID; encrypts locally, 4000 GB max (`--content-type`) |
| `cirrux drive trash <file-uuid>`                                      | Move a file to the trash (reversible, idempotent)                                                    |
| `cirrux drive delete <file-uuid>`                                     | Permanently delete a file (idempotent)                                                               |
| `cirrux drive share create <uuid> [--folder]`                         | Create a public download link for a file or folder (anyone with the link, no login)                  |
| `cirrux drive share get <uuid> [--folder]`                            | Show sharing settings (grants + public link) for a file or folder                                    |
| `cirrux drive share revoke <uuid> [--folder]`                         | Revoke the public link for a file or folder                                                          |
| `cirrux calendar list`                                                | List calendars you can see (needs the `calendar.read` scope)                                         |
| `cirrux calendar events list [calendar-uuid]`                         | Events in a window across every calendar, or one; recurring series expanded (`--query`, `--today`, `--on`, `--from`/`--to`, `--days`) |
| `cirrux calendar events create <calendar-uuid>`                       | Create an event (`--title`, `--start`, `--end`, `--all-day`, `--recurrence`, `--attendee`). `--send-updates none` on any write emails nobody |
| `cirrux calendar events update <calendar-uuid> <event-id>`            | Change an event, or one occurrence when given an occurrence ID from `events list`                    |
| `cirrux calendar events delete <calendar-uuid> <event-id>`            | Delete an event, or cancel one occurrence. Emails guests a cancellation (or, as a guest, declines to the organizer), so confirms unless `--yes` |
| `cirrux calendar events rsvp <calendar-uuid> <event-id>`              | Answer an invitation (`--status accepted\|declined\|tentative`, `--comment`). Emails the organizer   |
| `cirrux tasks list`                                                   | Tasks on every list or one, earliest due first (`--list`, `--status`, `--due-before`, `--cursor`)    |
| `cirrux tasks create`                                                 | Add a task (`--list`, `--title`, `--notes`, `--due`, `--timezone`; needs the `tasks.write` scope)    |
| `cirrux tasks update <task-uuid>`                                     | Change a task (`--title`, `--notes`, `--due`, `--no-due`)                                            |
| `cirrux tasks complete\|reopen <task-uuid>`                           | Mark a task done, or open again                                                                      |
| `cirrux tasks delete <task-uuid>`                                     | Delete a task                                                                                        |
| `cirrux tasks lists list`                                             | List the task lists you can see, such as "Reminders" (needs the `tasks.read` scope)                  |
| `cirrux tasks lists create`                                           | Create a task list (`--name`, `--color`, `--mailbox-uuid`; needs the `tasks.write` scope)            |
| `cirrux tasks lists update <task-list-uuid>`                          | Rename a task list or change its color (`--name`, `--color`, `--mailbox-uuid`)                       |
| `cirrux tasks lists delete <task-list-uuid>`                          | Delete a task list and every task on it (owner only). Confirms unless `--yes`                        |
| `cirrux contacts addressbooks`                                        | List your addressbooks (needs the `contacts.read` scope)                                             |
| `cirrux contacts list <addressbook-uuid>`                             | List the contacts in one addressbook (`--limit`, `--cursor`)                                         |
| `cirrux contacts search <query>`                                      | Substring search over contact names, company and email addresses (`--addressbook-uuid`)              |
| `cirrux contacts get <contact-uuid>`                                  | One contact with its email addresses, phone numbers, addresses, links and birthday                   |
| `cirrux contacts create <addressbook-uuid>`                           | Create a contact (`--given`, `--family`, `--company`, `--email`, `--phone`, `--birthday`, ..., or `--from-json`; needs the `contacts.write` scope) |
| `cirrux contacts update <contact-uuid>`                               | Change a contact; `--email`/`--phone` replace the whole list, `--from-json` takes the edited `get --json` |
| `cirrux contacts delete <contact-uuid>`                               | Delete a contact. Confirms unless `--yes`                                                            |
| `cirrux docs list`                                                    | Your documents and the ones shared with you, newest first (`--query`, `--trashed`, `--limit`, `--cursor`) |
| `cirrux docs get <document>`                                          | A document's title, owner, your role and link. Takes a UUID or a docs.cirrux.co link                 |
| `cirrux docs read <document>`                                         | The document as markdown, suggestions marked inline (`--comments` adds the open threads)             |
| `cirrux docs replace <document> <find> <with>`                        | Replace quoted text inside one block (`--occurrence`; editor role)                                   |
| `cirrux docs insert <document> [markdown]`                            | Insert markdown `--after`/`--before` a quote or `--at start\|end` (`--file`, or stdin)               |
| `cirrux docs delete-text <document> <find>`                           | Delete quoted text, across paragraphs if it spans them                                               |
| `cirrux docs write <document>`                                        | Replace the whole document with markdown (`--file`, or stdin)                                        |
| `cirrux docs edit <document> --operations <file>`                     | Several edits as one revision, from a JSON list of operations                                        |
| `cirrux docs attach <document> <file>`                                | Attach a file or image, placed `--after`/`--before` a quote or `--at start\|end` (editor role)       |
| `cirrux docs download <document> <attachment>`                        | Download an attachment's file to stdout or `--output` (takes `attachment:<uuid>` as printed by read) |
| `... replace\|insert\|delete-text\|edit --suggest`                    | Suggest the change instead of making it, for people to accept or reject (`--comment`; commenter role) |
| `cirrux docs suggestions accept\|reject <document> <suggestion>`       | Accept or reject a suggestion (editor role)                                                          |
| `cirrux docs suggestions withdraw <document> <suggestion>`            | Take back a suggestion of yours                                                                      |
| `cirrux docs comments add <document> [body]`                          | Comment on quoted text (`--on`) or the whole document (commenter role)                               |
| `cirrux docs comments reply\|edit\|resolve\|reopen\|delete ...`        | Reply to, edit your words in, resolve, reopen or delete a comment                                    |
| `cirrux docs create`                                                  | Create an empty document (`--title`; needs the `docs.write` scope)                                   |
| `cirrux docs rename <document> <title>`                               | Rename a document (editor role)                                                                      |
| `cirrux docs trash <document>` / `cirrux docs restore <document>`     | Move a document to Trash, or take it out (owner or manager role)                                     |
| `cirrux docs share create\|get\|revoke <document>`                  | A public link anyone can read the document at signed out: create, show or revoke it (owner or manager) |
| `cirrux skill install` / `uninstall` / `print`                        | Connect coding agents to the bundled agent skill, remove it, or preview it                           |
| `cirrux doctor`                                                       | Check the install, sign-in and each detected coding agent                                            |

Search supports `from:`, `to:`, `cc:`, `bcc:`, `subject:`, `body:`, `is:read`/`is:unread`/`is:starred`/`is:unstarred`/`is:replied`, `has:attachment`, `in:inbox`/`in:sent`/`in:drafts`/`in:archive`/`in:trash`/`in:spam`/`in:snoozed`/`in:starred`, `label:<name>` (or `label:"Label name"`), `after:YYYY-MM-DD`, `before:YYYY-MM-DD`, `larger:`/`smaller:` with a size (`larger:10M`, `smaller:500K`; K, M or G), bare terms for full-text, `"phrase match"`, `-` to negate a term or a group, uppercase `OR` between alternatives (`from:alice OR from:bob`) and `( )` to group (`(invoice OR receipt) has:attachment`). Terms are ANDed by default, and `OR` binds tighter than that AND, as in Gmail. Trash and spam are only searched when the query asks for them with `in:trash` or `in:spam`.

Every data-producing command supports three output modes:

| Flag        | What you get                     | When to use it                  |
| ----------- | -------------------------------- | ------------------------------- |
| _(default)_ | Human-readable text              | Reading output at the terminal  |
| `--json`    | Structured JSON                  | Parsing fields programmatically |
| `--quiet`   | Bare identifier(s), one per line | Piping UUIDs into the next call |

Exit codes follow a predictable convention (`0` success, `1` unexpected failure, `2` usage error, `3` not found, `4` not logged in, `5` conflict, `6` rate limited) so scripts can branch on them without parsing error text. See [CLI design principles](docs/cli-design-principles.md) for the full rationale.

### Rate limits

The CLI absorbs the public API's rate limit (600 requests/minute per token) for you: on a `429` it honors the server's `Retry-After` and retries automatically (falling back to exponential backoff), so batch jobs ride out a throttle window instead of failing. Direct-to-S3 chunk transfers retry the same way on transient `503 SlowDown`. Only when a limit stays saturated past the retry budget does the command give up, exiting `6` with a `rate_limited` error (the `--json` shape carries a wait hint). Uploads are durable once they complete: a throttle late in the multi-step upload no longer aborts a file that already landed, so retries won't collide with a "name already exists" conflict.

### Pipe UUIDs between commands

```bash
# Read every email in the latest inbox thread
mb=$(cirrux mailbox list --quiet | head -1)
thread=$(cirrux thread list "$mb" --label inbox --limit 1 --quiet)
cirrux thread get "$thread" --quiet | while read email_uuid; do
  cirrux email content "$email_uuid" body
done
```

## AI coding assistants

`cirrux` ships an agent skill that teaches Claude Code, Codex and other skill-aware assistants how to use this CLI: auth, output modes, the command tree, and common workflows.

```bash
cirrux skill install              # ~/.agents/skills/cirrux, linked from ~/.claude/skills/cirrux
cirrux skill install --project    # the same under the current directory, to check into a repo
cirrux skill uninstall            # remove it again
cirrux skill print                # preview the bundled skill content
cirrux doctor                     # is every detected agent connected?
```

There is one copy of the skill, in `~/.agents/skills/cirrux/`, where Codex and other Agent Skills tools look for it. Claude Code gets a symlink to it from `~/.claude/skills/cirrux` (a copy on systems without symlinks). An interactive `cirrux login` offers to do this for you when it finds an agent that is not connected yet.

The skill follows the CLI: after an upgrade, the first command you run rewrites the installed skill to match the new version, so your assistant never works from instructions for the old one.

The CLI marks every skill directory it writes with a `.managed-by-cirrux-cli` file and never writes, replaces or removes a skill directory without it, so a skill you wrote yourself at one of these paths is safe. Skills installed by releases before 0.39 have no marker; `cirrux doctor` points them out, and `cirrux skill install --force` replaces them.

Once installed, ask your assistant something like _"show me the latest unread thread in my inbox"_ and it'll reach for the CLI.

## Links

- Docs & product: <https://cirrux.co>
- Issues & source: <https://github.com/cirrux-co/cli>
- Homebrew tap: <https://github.com/cirrux-co/homebrew-tap>

## License

The Cirrux CLI is licensed under the [Apache License 2.0](LICENSE). It covers this CLI only, not the Cirrux service, and grants no rights to the Cirrux name or logo.
