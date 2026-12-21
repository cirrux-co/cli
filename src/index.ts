#!/usr/bin/env node

import { Command } from 'commander'
import { setExplicitCoAuthor } from './api.js'
import { setExplicitApiKey } from './api-key.js'
import { loginCommand } from './commands/login.js'
import { logoutCommand } from './commands/logout.js'
import { mailboxListCommand } from './commands/mailbox/list.js'
import { mailboxGetCommand } from './commands/mailbox/get.js'
import {
  mailboxLabelsCreateCommand,
  mailboxLabelsDeleteCommand,
  mailboxLabelsListCommand,
  mailboxLabelsUpdateCommand,
} from './commands/mailbox/labels.js'
import {
  mailboxFiltersCreateCommand,
  mailboxFiltersDeleteCommand,
  mailboxFiltersGetCommand,
  mailboxFiltersListCommand,
  mailboxFiltersUpdateCommand,
} from './commands/mailbox/filters.js'
import {
  mailboxAddressesCreateCommand,
  mailboxAddressesDeleteCommand,
  mailboxAddressesListCommand,
  mailboxAddressesUpdateCommand,
} from './commands/mailbox/addresses.js'
import {
  mailboxSignaturesCreateCommand,
  mailboxSignaturesDeleteCommand,
  mailboxSignaturesListCommand,
  mailboxSignaturesUpdateCommand,
} from './commands/mailbox/signatures.js'
import { threadListCommand } from './commands/thread/list.js'
import { threadGetCommand } from './commands/thread/get.js'
import { threadSearchCommand } from './commands/thread/search.js'
import { emailGetCommand } from './commands/email/get.js'
import { emailContentCommand } from './commands/email/content.js'
import { emailSearchCommand } from './commands/email/search.js'
import {
  emailReadCommand,
  emailUnreadCommand,
  emailFlagCommand,
  emailUnflagCommand,
} from './commands/email/update.js'
import {
  emailLabelsAddCommand,
  emailLabelsRemoveCommand,
} from './commands/email/labels.js'
import {
  emailArchiveCommand,
  emailUnarchiveCommand,
  emailTrashCommand,
  emailUntrashCommand,
  emailSpamCommand,
  emailUnspamCommand,
  emailMoveCommand,
} from './commands/email/transitions.js'
import { emailDeleteCommand } from './commands/email/delete.js'
import { emailSnoozeCommand, emailUnsnoozeCommand } from './commands/email/snooze.js'
import { threadSnoozeCommand, threadUnsnoozeCommand } from './commands/thread/snooze.js'
import { emailPriorityCommand, threadPriorityCommand } from './commands/email/priority.js'
import {
  threadLabelsAddCommand,
  threadLabelsRemoveCommand,
  threadMoveCommand,
  threadVerbCommand,
  type ThreadVerb,
} from './commands/thread/actions.js'
import { threadDeleteCommand } from './commands/thread/delete.js'
import { collectAddress, draftCreateCommand } from './commands/draft/create.js'
import { draftDeleteCommand } from './commands/draft/delete.js'
import { draftSendCommand } from './commands/draft/send.js'
import { draftUpdateCommand } from './commands/draft/update.js'
import { attachmentGetCommand } from './commands/attachment/get.js'
import { attachmentDownloadCommand } from './commands/attachment/download.js'
import { driveListCommand } from './commands/drive/list.js'
import { driveGetCommand } from './commands/drive/get.js'
import { driveSearchCommand } from './commands/drive/search.js'
import { driveDownloadCommand } from './commands/drive/download.js'
import { driveUploadCommand } from './commands/drive/upload.js'
import { collectUuid } from './file-references.js'
import { driveReplaceCommand } from './commands/drive/replace.js'
import { driveTrashCommand } from './commands/drive/trash.js'
import { driveDeleteCommand } from './commands/drive/delete.js'
import { driveRenameCommand } from './commands/drive/rename.js'
import { driveMoveCommand } from './commands/drive/move.js'
import { driveFolderCreateCommand } from './commands/drive/folder/create.js'
import { driveFolderGetCommand } from './commands/drive/folder/get.js'
import { driveFolderRenameCommand } from './commands/drive/folder/rename.js'
import { driveFolderMoveCommand } from './commands/drive/folder/move.js'
import { driveFolderTrashCommand } from './commands/drive/folder/trash.js'
import { driveFolderDeleteCommand } from './commands/drive/folder/delete.js'
import { driveShareCreateCommand } from './commands/drive/share/create.js'
import { driveShareGetCommand } from './commands/drive/share/get.js'
import { driveShareRevokeCommand } from './commands/drive/share/revoke.js'
import { calendarListCommand } from './commands/calendar/list.js'
import { calendarEventsListCommand } from './commands/calendar/events/list.js'
import { calendarEventsCreateCommand } from './commands/calendar/events/create.js'
import { calendarEventsUpdateCommand } from './commands/calendar/events/update.js'
import { calendarEventsDeleteCommand } from './commands/calendar/events/delete.js'
import { calendarEventsRsvpCommand } from './commands/calendar/events/rsvp.js'
import {
  schedulingPagesCreateCommand,
  schedulingPagesDeleteCommand,
  schedulingPagesGetCommand,
  schedulingPagesListCommand,
  schedulingPagesSlotsCommand,
  schedulingPagesUpdateCommand,
} from './commands/scheduling/pages.js'
import { tasksListCommand } from './commands/tasks/list.js'
import {
  tasksCompleteCommand,
  tasksCreateCommand,
  tasksDeleteCommand,
  tasksReopenCommand,
  tasksUpdateCommand,
} from './commands/tasks/write.js'
import { tasksListsListCommand } from './commands/tasks/lists/list.js'
import {
  tasksListsCreateCommand,
  tasksListsDeleteCommand,
  tasksListsUpdateCommand,
} from './commands/tasks/lists/write.js'
import { contactsAddressbooksCommand } from './commands/contacts/addressbooks.js'
import { contactsListCommand } from './commands/contacts/list.js'
import { contactsGetCommand } from './commands/contacts/get.js'
import { contactsSearchCommand } from './commands/contacts/search.js'
import { contactsCreateCommand, contactsDeleteCommand, contactsUpdateCommand } from './commands/contacts/write.js'
import {
  docsCommentsAddCommand,
  docsCommentsDeleteCommand,
  docsCommentsEditCommand,
  docsCommentsReplyCommand,
  docsCommentsStatusCommand,
} from './commands/docs/comments.js'
import { docsAttachCommand } from './commands/docs/attach.js'
import { docsCreateCommand } from './commands/docs/create.js'
import { docsDownloadCommand } from './commands/docs/download.js'
import type { OutputOptions } from './output.js'
import {
  docsDeleteTextCommand,
  docsEditCommand,
  docsInsertCommand,
  docsReplaceCommand,
  docsWriteCommand,
} from './commands/docs/edit.js'
import { docsSuggestionsDecideCommand, docsSuggestionsWithdrawCommand } from './commands/docs/suggestions.js'
import { docsGetCommand } from './commands/docs/get.js'
import { docsListCommand } from './commands/docs/list.js'
import { docsReadCommand } from './commands/docs/read.js'
import { docsRenameCommand } from './commands/docs/rename.js'
import { docsRestoreCommand } from './commands/docs/restore.js'
import { docsTrashCommand } from './commands/docs/trash.js'
import { docsShareCreateCommand } from './commands/docs/share/create.js'
import { docsShareGetCommand } from './commands/docs/share/get.js'
import { docsShareRevokeCommand } from './commands/docs/share/revoke.js'
import { whoamiCommand } from './commands/whoami.js'
import { feedbackCommand } from './commands/feedback.js'
import { skillInstallCommand, skillPrintCommand, skillUninstallCommand } from './commands/skill.js'
import { doctorCommand } from './commands/doctor.js'
import { refreshSkillAfterUpgrade } from './skill.js'
import { checkForUpdate } from './update-check.js'
import { CLI_VERSION } from './version.js'
import { commanderExitCode } from './exit-codes.js'
import { guardApiKey } from './session.js'

const program = new Command()

program
  .name('cirrux')
  .description('Cirrux CLI')
  .version(CLI_VERSION)
  // Set before any subcommand is added: each one copies it when it is created.
  .exitOverride((error) => process.exit(commanderExitCode(error)))
  .option(
    '--co-author <name>',
    'Tag mutations with a co-author (overrides CIRRUX_CO_AUTHOR; auto-set to "claude" inside Claude Code)',
  )
  .option(
    '--api-key <key>',
    'Use a workspace API key instead of the login (overrides CIRRUX_API_KEY; mail commands only)',
  )
  .hook('preAction', (thisCommand, actionCommand) => {
    setExplicitCoAuthor(thisCommand.opts().coAuthor as string | undefined)
    setExplicitApiKey(thisCommand.opts().apiKey as string | undefined)
    guardApiKey(commandPath(actionCommand), actionCommand.opts() as OutputOptions)
  })

function commandPath(command: Command): string[] {
  const path: string[] = []
  for (let current: Command | null = command; current?.parent; current = current.parent) {
    path.unshift(current.name())
  }
  return path
}

program
  .command('login')
  .description('Authenticate with Cirrux via browser')
  .option('--no-browser', 'Sign in without a local browser (for headless/remote machines)')
  .option(
    '--scopes <scopes>',
    'Limit this login to these scopes, comma-separated (e.g. drive.create,drive.read). Other logins keep theirs',
  )
  .option('--json', 'Emit machine-readable JSON events (device code, then result) on stdout')
  .action(loginCommand)

program
  .command('logout')
  .description('Log out of the current workspace')
  .action(logoutCommand)

program
  .command('whoami')
  .description('Show current user and workspace')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the username (for piping)')
  .action(whoamiCommand)

program
  .command('feedback')
  .description('Send feedback about Cirrux or this CLI to the team')
  .argument('[message]', 'Your feedback (omit to read it from stdin)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only "ok" on success (for piping)')
  .action(feedbackCommand)

const mailbox = program
  .command('mailbox')
  .description('Manage mailboxes')

mailbox
  .command('list')
  .description('List your mailboxes')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only mailbox IDs, one per line (for piping)')
  .action(mailboxListCommand)

mailbox
  .command('get')
  .description('Get details for a mailbox')
  .argument('<id>', 'Mailbox ID (UUID)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the mailbox ID (for piping)')
  .action(mailboxGetCommand)

const mailboxLabels = mailbox
  .command('labels')
  .description('Manage labels for a mailbox')

mailboxLabels
  .command('list')
  .description('List labels (system + custom) for a mailbox')
  .argument('<mailbox-uuid>', 'Mailbox UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only label UUIDs, one per line (for piping)')
  .action(mailboxLabelsListCommand)

mailboxLabels
  .command('create')
  .description('Create a custom label for a mailbox')
  .argument('<mailbox-uuid>', 'Mailbox UUID')
  .requiredOption('--name <name>', 'Label name')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the new label UUID (for piping)')
  .addHelpText('after', '\nExample:\n  $ cirrux mailbox labels create <mailbox-uuid> --name "Receipts"')
  .action(mailboxLabelsCreateCommand)

mailboxLabels
  .command('update')
  .description('Rename a custom label (system labels cannot be changed)')
  .argument('<mailbox-uuid>', 'Mailbox UUID')
  .argument('<label-uuid>', 'Label UUID (from `cirrux mailbox labels list`)')
  .requiredOption('--name <name>', 'New label name')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the label UUID (for piping)')
  .addHelpText('after', '\nExample:\n  $ cirrux mailbox labels update <mailbox-uuid> <label-uuid> --name "Invoices"')
  .action(mailboxLabelsUpdateCommand)

mailboxLabels
  .command('delete')
  .description('Delete a custom label (system labels cannot be deleted)')
  .argument('<mailbox-uuid>', 'Mailbox UUID')
  .argument('<label-uuid>', 'Label UUID (from `cirrux mailbox labels list`)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the deleted label UUID (for piping)')
  .addHelpText('after', '\nExample:\n  $ cirrux mailbox labels delete <mailbox-uuid> <label-uuid>')
  .action(mailboxLabelsDeleteCommand)

const mailboxSignatures = mailbox
  .command('signatures')
  .description('Manage the signatures of a mailbox')

mailboxSignatures
  .command('list')
  .description('List the signatures of a mailbox')
  .argument('<mailbox-uuid>', 'Mailbox UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only signature UUIDs, one per line (for piping)')
  .addHelpText(
    'after',
    `
Examples:
  $ cirrux mailbox signatures list <mailbox-uuid>
  $ cirrux draft create --mailbox-uuid <mailbox-uuid> --markdown note.md --signature <signature-uuid>

Pass a uuid, or 'default' for the one marked default, to draft create --signature.`,
  )
  .action(mailboxSignaturesListCommand)

mailboxSignatures
  .command('create')
  .description('Create a signature, from markdown or HTML')
  .argument('<mailbox-uuid>', 'Mailbox UUID')
  .requiredOption('--name <name>', 'Signature name, e.g. "Work"')
  .option('--markdown <path>', 'Markdown file with the signature, or - for stdin (a rich signature, editable in the app; no images)')
  .option('--html <path>', 'HTML file with the signature, or - for stdin (an HTML signature: for a logo, a table layout, colours)')
  .option('--default', "Make it the mailbox's default signature (the first one always is)")
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the new signature UUID (for piping)')
  .addHelpText(
    'after',
    `
Examples:
  $ cirrux mailbox signatures create <mailbox-uuid> --name Work --markdown signature.md
  $ printf 'Kind regards,  \\n**Rick**' | cirrux mailbox signatures create <mailbox-uuid> --name Short --markdown -
  $ cirrux mailbox signatures create <mailbox-uuid> --name Branded --html signature.html --default`,
  )
  .action(mailboxSignaturesCreateCommand)

mailboxSignatures
  .command('update')
  .description('Change a signature: its name, its content, or make it the default')
  .argument('<mailbox-uuid>', 'Mailbox UUID')
  .argument('<signature-uuid>', 'Signature UUID (from `cirrux mailbox signatures list`)')
  .option('--name <name>', 'New name')
  .option('--markdown <path>', 'Replace the content with this markdown file, or - for stdin (makes it a rich signature)')
  .option('--html <path>', 'Replace the content with this HTML file, or - for stdin (makes it an HTML signature)')
  .option('--default', "Make it the mailbox's default signature (the previous default stops being one)")
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the signature UUID (for piping)')
  .addHelpText(
    'after',
    `
Examples:
  $ cirrux mailbox signatures update <mailbox-uuid> <signature-uuid> --markdown signature.md
  $ cirrux mailbox signatures update <mailbox-uuid> <signature-uuid> --default

The default only moves: make another signature the default to change it.`,
  )
  .action(mailboxSignaturesUpdateCommand)

mailboxSignatures
  .command('delete')
  .description('Delete a signature (drafts already signed keep it; the next one becomes the default)')
  .argument('<mailbox-uuid>', 'Mailbox UUID')
  .argument('<signature-uuid>', 'Signature UUID (from `cirrux mailbox signatures list`)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the deleted signature UUID (for piping)')
  .addHelpText('after', '\nExample:\n  $ cirrux mailbox signatures delete <mailbox-uuid> <signature-uuid>')
  .action(mailboxSignaturesDeleteCommand)

const mailboxFilters = mailbox
  .command('filters')
  .description('Manage email filter rules for a mailbox')

const conditionAstHelp =
  'condition_ast node types: and/or ({"children":[...]}), not ({"child":{}}), ' +
  'contains/equals ({"field","value"}; contains fields: from,to,cc,bcc,subject,body,message_id,text; ' +
  'equals fields: from,to,cc,bcc,subject,body), dateafter/datebefore ({"field":"received_at"|"created_at","value":"<date>"}), ' +
  'flag ({"field":"seen"|"answered"|"flagged"|"deleted","value":<bool>}), all, ' +
  'hasattachment/isreply/isnewsletter/fromcontact ({"value":<bool>}), sizegreaterthan/sizelessthan ({"bytes":<int>}), ' +
  'fromcontactgroup ({"contact_group_uuid":"..."}).\n' +
  'action types: add_label ({"label_uuid"}), skip_inbox, mark_read (opt value), flag (opt value), ' +
  'archive, auto_archive, delete, destroy, forward ({"forwarding_address_uuid"}), never_mark_as_spam.\n' +
  'forward: one action per address, each at most once; the address must belong to this mailbox, and one ' +
  'still pending verification is accepted (forwards once verified).'

mailboxFilters
  .command('list')
  .description('List filter rules for a mailbox (ordered by priority)')
  .argument('<mailbox-uuid>', 'Mailbox UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only filter UUIDs, one per line (for piping)')
  .action(mailboxFiltersListCommand)

mailboxFilters
  .command('get')
  .description('Show a single filter rule, including its full condition_ast and actions')
  .argument('<mailbox-uuid>', 'Mailbox UUID')
  .argument('<filter-uuid>', 'Filter UUID (from `cirrux mailbox filters list`)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the filter UUID (for piping)')
  .addHelpText('after', '\nExample:\n  $ cirrux mailbox filters get <mailbox-uuid> <filter-uuid> --json')
  .action(mailboxFiltersGetCommand)

mailboxFilters
  .command('create')
  .description('Create a filter rule for a mailbox')
  .argument('<mailbox-uuid>', 'Mailbox UUID')
  .requiredOption('--name <name>', 'Filter name')
  .requiredOption('--condition-ast <json>', 'Condition tree as JSON')
  .option('--actions <json>', 'Actions as a JSON array (default [])')
  .option('--description <text>', 'Optional description')
  .option('--status <status>', 'active or inactive (default active)')
  .option('--priority <n>', 'Priority integer; lower runs first (default 0)')
  .option('--stop-processing', 'Stop evaluating further rules once this one matches')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the new filter UUID (for piping)')
  .addHelpText(
    'after',
    '\nExample:\n' +
      '  $ cirrux mailbox filters create <mailbox-uuid> \\\n' +
      '      --name "Invoices" \\\n' +
      '      --condition-ast \'{"type":"contains","field":"from","value":"@billing.example.com"}\' \\\n' +
      '      --actions \'[{"type":"add_label","label_uuid":"<label-uuid>"},{"type":"skip_inbox"}]\'\n\n' +
      conditionAstHelp,
  )
  .action(mailboxFiltersCreateCommand)

mailboxFilters
  .command('update')
  .description('Update a filter rule (send only the fields you want to change)')
  .argument('<mailbox-uuid>', 'Mailbox UUID')
  .argument('<filter-uuid>', 'Filter UUID (from `cirrux mailbox filters list`)')
  .option('--name <name>', 'New name')
  .option('--condition-ast <json>', 'New condition tree as JSON')
  .option('--actions <json>', 'New actions as a JSON array')
  .option('--description <text>', 'New description')
  .option('--status <status>', 'active or inactive')
  .option('--priority <n>', 'Priority integer; lower runs first')
  .option('--stop-processing', 'Stop evaluating further rules once this one matches')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the filter UUID (for piping)')
  .addHelpText(
    'after',
    '\nExample:\n  $ cirrux mailbox filters update <mailbox-uuid> <filter-uuid> --status inactive\n\n' +
      conditionAstHelp,
  )
  .action(mailboxFiltersUpdateCommand)

mailboxFilters
  .command('delete')
  .description('Delete a filter rule')
  .argument('<mailbox-uuid>', 'Mailbox UUID')
  .argument('<filter-uuid>', 'Filter UUID (from `cirrux mailbox filters list`)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the deleted filter UUID (for piping)')
  .addHelpText('after', '\nExample:\n  $ cirrux mailbox filters delete <mailbox-uuid> <filter-uuid>')
  .action(mailboxFiltersDeleteCommand)

const mailboxAddresses = mailbox
  .command('addresses')
  .alias('aliases')
  .description('Manage the addresses (aliases) that deliver to a mailbox')

const addressArgHelp = 'Address UUID or the email address itself (from `cirrux mailbox addresses list`)'

mailboxAddresses
  .command('list')
  .description('List the addresses of a mailbox, the primary one first (deactivated ones included)')
  .argument('<mailbox-uuid>', 'Mailbox UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only address UUIDs, one per line (for piping)')
  .action(mailboxAddressesListCommand)

mailboxAddresses
  .command('create')
  .description('Add an address to a mailbox (workspace admins, or members when the workspace allows it)')
  .argument('<mailbox-uuid>', 'Mailbox UUID')
  .argument('<address>', 'The full email address, on one of the workspace\'s domains')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the new address UUID (for piping)')
  .addHelpText(
    'after',
    '\nExample:\n  $ cirrux mailbox addresses create <mailbox-uuid> newsletters@example.com\n\n' +
      'Plus addressing needs no address of its own: once newsletters@example.com exists,\n' +
      'mail to newsletters+anything@example.com arrives too.',
  )
  .action(mailboxAddressesCreateCommand)

mailboxAddresses
  .command('update')
  .description('Deactivate, reactivate or make an address primary')
  .argument('<mailbox-uuid>', 'Mailbox UUID')
  .argument('<address>', addressArgHelp)
  .option('--deactivate', 'Stop delivering mail sent to this address (it stays reserved)')
  .option('--activate', 'Deliver mail sent to this address again')
  .option('--primary', 'Make this the address the mailbox sends from by default')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the address UUID (for piping)')
  .addHelpText(
    'after',
    '\nExamples:\n' +
      '  $ cirrux mailbox addresses update <mailbox-uuid> newsletters@example.com --deactivate\n' +
      '  $ cirrux mailbox addresses update <mailbox-uuid> hello@example.com --activate --primary',
  )
  .action(mailboxAddressesUpdateCommand)

mailboxAddresses
  .command('delete')
  .description('Remove an address from a mailbox (the primary address cannot be deleted)')
  .argument('<mailbox-uuid>', 'Mailbox UUID')
  .argument('<address>', addressArgHelp)
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the deleted address UUID (for piping)')
  .addHelpText(
    'after',
    '\nMail to a deleted address stops arriving and anyone in the workspace can take the address.\n' +
      'Use `update --deactivate` to switch it off but keep it reserved.\n\n' +
      'Example:\n  $ cirrux mailbox addresses delete <mailbox-uuid> newsletters@example.com',
  )
  .action(mailboxAddressesDeleteCommand)

const thread = program
  .command('thread')
  .description('Manage email threads')

thread
  .command('list')
  .description('List threads for a mailbox')
  .argument('<mailbox-uuid>', 'Mailbox UUID')
  .option('--limit <n>', 'Number of threads to return (1-100)')
  .option('--cursor <cursor>', 'Pagination cursor from a previous response')
  .option('--label <label>', 'Filter by label (e.g. inbox, sent, archive)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only thread UUIDs, one per line (for piping)')
  .action(threadListCommand)

thread
  .command('get')
  .description('Get a thread with its non-deleted emails')
  .argument('<uuid>', 'Thread UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the email UUIDs, one per line (for piping)')
  .action(threadGetCommand)

thread
  .command('search')
  .description('Search threads across the user\'s mailboxes')
  .argument('<query>', 'Search query (e.g. "from:alice is:unread subject:\\"quarterly review\\"")')
  .option('--mailbox-uuid <uuid>', 'Restrict results to a single mailbox')
  .option('--label <uuid-or-name>', 'Only threads with this label: a label UUID, or a name matched in every mailbox')
  .option('--limit <n>', 'Number of threads to return (1-100, default 25)')
  .option('--cursor <cursor>', 'Pagination cursor from a previous response')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only thread UUIDs, one per line (for piping)')
  .addHelpText(
    'after',
    '\nExamples:\n' +
      '  $ cirrux thread search "invoice" --label Receipts\n' +
      '  $ cirrux thread search "invoice" --label <label-uuid>\n' +
      '  $ cirrux thread search \'invoice label:"Project X" -label:done\'\n' +
      '  $ cirrux thread search "from:alice OR from:bob"\n' +
      '  $ cirrux thread search "(invoice OR receipt) has:attachment"',
  )
  .action(threadSearchCommand)

thread
  .command('snooze')
  .description('Snooze a thread until a given time (snoozes every message in it)')
  .argument('<uuid>', 'Thread UUID')
  .requiredOption('--until <when>', "Wake-up time: '+2d', 'tomorrow 9am', 'monday', '3 hours', 'mar 20', or an ISO 8601 timestamp")
  .option('--if-no-reply', 'Only bring the thread back if nobody has replied by then')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the thread UUID (for piping)')
  .addHelpText(
    'after',
    `
Examples:
  $ cirrux thread snooze <uuid> --until "monday"
  $ cirrux thread snooze <uuid> --until "+3d" --if-no-reply
  $ cirrux thread list <mailbox-uuid> --label snoozed

Times are resolved in this machine's local timezone.`,
  )
  .action(threadSnoozeCommand)

thread
  .command('unsnooze')
  .description('Cancel a thread\'s snooze and bring it back to the inbox (idempotent)')
  .argument('<uuid>', 'Thread UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the thread UUID (for piping)')
  .addHelpText(
    'after',
    `
Examples:
  $ cirrux thread unsnooze <uuid>

Every snoozed message in the thread follows the same rules as
'cirrux email unsnooze'.`,
  )
  .action(threadUnsnoozeCommand)

thread
  .command('priority')
  .description('Set your priority for a thread (urgent, high, medium, low), or clear it with none')
  .argument('<uuid>', 'Thread UUID')
  .argument('<level>', 'urgent, high, medium, low or none')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the thread UUID (for piping)')
  .addHelpText(
    'after',
    `
Examples:
  $ cirrux thread priority <uuid> high
  $ cirrux thread priority <uuid> none

The priority goes on the latest message and comes off the others, so the thread
shows what you set. It is your own priority, which the mail app can sort the
inbox by, not the sender's. Find mail without one with
'cirrux thread search "in:inbox priority:none"'.`,
  )
  .action(threadPriorityCommand)

const threadVerbs: [ThreadVerb, string][] = [
  ['archive', 'Archive a thread (every message in it)'],
  ['unarchive', 'Move a thread\'s messages back to the inbox, archived or filed under a label; sent mail stays in Sent'],
  ['trash', 'Move a thread to the trash (drafts are left alone)'],
  ['untrash', 'Restore a thread from the trash to where it was'],
  ['spam', 'Mark a thread as spam (only mail you received, never your own sent mail)'],
  ['unspam', 'Remove a thread from spam (back to where it was)'],
  ['read', 'Mark every message in a thread as read'],
  ['unread', 'Mark a thread as unread (its last received message, as the app does)'],
  ['flag', 'Star a thread (its latest message, as the app does)'],
  ['unflag', 'Unstar every message in a thread'],
]

for (const [verb, description] of threadVerbs) {
  thread
    .command(verb)
    .description(description)
    .argument('<uuid>', 'Thread UUID')
    .option('--json', 'Output as JSON')
    .option('--quiet', 'Output only the thread UUID (for piping)')
    .action(threadVerbCommand(verb))
}

thread
  .command('delete')
  .description('Permanently delete every message in a thread except drafts, skipping the trash')
  .argument('<uuid>', 'Thread UUID')
  .option('--yes', 'Skip the confirmation prompt (required when not running in a terminal)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the deleted thread UUID (for piping)')
  .addHelpText(
    'after',
    '\nThe thread goes with its messages unless it still holds a draft. This can\'t be undone, so it\n' +
      'confirms first unless --yes is passed.\n' +
      '\nExample:\n  $ cirrux thread delete <uuid> --yes',
  )
  .action(threadDeleteCommand)

thread
  .command('move')
  .description('Move a thread\'s messages to a target label (system type or custom label); sent mail stays in Sent')
  .argument('<uuid>', 'Thread UUID')
  .option('--type <type>', 'System label type (inbox, archive, trash, junk)')
  .option('--label-uuid <uuid>', 'Custom label UUID (from `cirrux mailbox labels list`)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the thread UUID (for piping)')
  .action(threadMoveCommand)

const threadLabels = thread
  .command('labels')
  .description('Add or remove labels on a whole thread')

threadLabels
  .command('add')
  .description('Add a label to every received message in a thread that lacks it (idempotent)')
  .argument('<uuid>', 'Thread UUID')
  .option('--type <type>', 'System label type (inbox, archive, trash, junk, auto_archive)')
  .option('--label-uuid <uuid>', 'Custom label UUID (from `cirrux mailbox labels list`)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the thread UUID (for piping)')
  .action(threadLabelsAddCommand)

threadLabels
  .command('remove')
  .description('Remove a label from every message in a thread that has it (idempotent)')
  .argument('<uuid>', 'Thread UUID')
  .option('--type <type>', 'System label type (inbox, archive, trash, junk, auto_archive)')
  .option('--label-uuid <uuid>', 'Custom label UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the thread UUID (for piping)')
  .action(threadLabelsRemoveCommand)

const email = program
  .command('email')
  .description('Manage emails')

email
  .command('get')
  .description('Get email metadata')
  .argument('<uuid>', 'Email UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the email UUID (for piping)')
  .action(emailGetCommand)

email
  .command('content')
  .description('Get email content (raw MIME or HTML body)')
  .argument('<uuid>', 'Email UUID')
  .argument('<format>', 'Content format: "raw" or "body"')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the content (for piping)')
  .action(emailContentCommand)

email
  .command('search')
  .description('Search individual emails across the user\'s mailboxes')
  .argument('<query>', 'Search query (e.g. "has:attachment after:2026-01-01", "from:alice OR from:bob")')
  .option('--mailbox-uuid <uuid>', 'Restrict results to a single mailbox')
  .option('--label <uuid-or-name>', 'Only emails with this label: a label UUID, or a name matched in every mailbox')
  .option('--limit <n>', 'Number of emails to return (1-100, default 25)')
  .option('--cursor <cursor>', 'Pagination cursor from a previous response')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only email UUIDs, one per line (for piping)')
  .action(emailSearchCommand)

email
  .command('read')
  .description('Mark an email as read')
  .argument('<uuid>', 'Email UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the email UUID (for piping)')
  .action(emailReadCommand)

email
  .command('unread')
  .description('Mark an email as unread')
  .argument('<uuid>', 'Email UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the email UUID (for piping)')
  .action(emailUnreadCommand)

email
  .command('flag')
  .description('Flag an email')
  .argument('<uuid>', 'Email UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the email UUID (for piping)')
  .action(emailFlagCommand)

email
  .command('unflag')
  .description('Unflag an email')
  .argument('<uuid>', 'Email UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the email UUID (for piping)')
  .action(emailUnflagCommand)

email
  .command('priority')
  .description('Set your priority for an email (urgent, high, medium, low), or clear it with none')
  .argument('<uuid>', 'Email UUID')
  .argument('<level>', 'urgent, high, medium, low or none')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the email UUID (for piping)')
  .action(emailPriorityCommand)

email
  .command('archive')
  .description('Archive an email (add archive, remove inbox)')
  .argument('<uuid>', 'Email UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the email UUID (for piping)')
  .action(emailArchiveCommand)

email
  .command('unarchive')
  .description('Move an email back to the inbox')
  .argument('<uuid>', 'Email UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the email UUID (for piping)')
  .action(emailUnarchiveCommand)

email
  .command('trash')
  .description('Move an email to the trash')
  .argument('<uuid>', 'Email UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the email UUID (for piping)')
  .action(emailTrashCommand)

email
  .command('untrash')
  .description('Restore an email from the trash to where it was')
  .argument('<uuid>', 'Email UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the email UUID (for piping)')
  .action(emailUntrashCommand)

email
  .command('delete')
  .description('Permanently delete an email, skipping the trash (drafts: `cirrux draft delete`)')
  .argument('<uuid>', 'Email UUID')
  .option('--yes', 'Skip the confirmation prompt (required when not running in a terminal)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the deleted email UUID (for piping)')
  .addHelpText(
    'after',
    '\nThe email and its attachments leave every folder at once; it does not have to be in the trash.\n' +
      'This can\'t be undone, so it confirms first unless --yes is passed.\n' +
      '\nExample:\n  $ cirrux email delete <uuid> --yes',
  )
  .action(emailDeleteCommand)

email
  .command('spam')
  .description('Mark an email as spam')
  .argument('<uuid>', 'Email UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the email UUID (for piping)')
  .action(emailSpamCommand)

email
  .command('unspam')
  .description('Remove an email from spam (back to where it was)')
  .argument('<uuid>', 'Email UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the email UUID (for piping)')
  .action(emailUnspamCommand)

email
  .command('move')
  .description('Move an email to a target label (system type or custom label)')
  .argument('<uuid>', 'Email UUID')
  .option('--type <type>', 'System label type (inbox, archive, trash, junk)')
  .option('--label-uuid <uuid>', 'Custom label UUID (from `cirrux mailbox labels list`)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the email UUID (for piping)')
  .action(emailMoveCommand)

email
  .command('snooze')
  .description('Snooze an email until a given time')
  .argument('<uuid>', 'Email UUID')
  .requiredOption('--until <when>', "Wake-up time: '+2d', 'tomorrow 9am', 'monday', '3 hours', 'mar 20', or an ISO 8601 timestamp")
  .option('--if-no-reply', 'Only bring the email back if nobody has replied by then')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the email UUID (for piping)')
  .addHelpText(
    'after',
    `
Examples:
  $ cirrux email snooze <uuid> --until "tomorrow 9am"
  $ cirrux email snooze <uuid> --until "+1w" --if-no-reply

Snoozing removes the email from the inbox and brings it back, unread, at the
given time. With --if-no-reply the wake-up is cancelled if the other party
replies first. Times are resolved in this machine's local timezone.`,
  )
  .action(emailSnoozeCommand)

email
  .command('unsnooze')
  .description('Cancel an email\'s snooze and bring it back to the inbox (idempotent)')
  .argument('<uuid>', 'Email UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the email UUID (for piping)')
  .addHelpText(
    'after',
    `
Examples:
  $ cirrux email unsnooze <uuid>

Drops the wake-up and returns the email to the inbox, taking it out of the
archive if it was archived when it was snoozed. A message that already lives
somewhere else stays there: a sent message stays in Sent, a trashed or junked
one stays where it is. Unsnoozing something that isn't snoozed is a no-op.`,
  )
  .action(emailUnsnoozeCommand)

const emailLabels = email
  .command('labels')
  .description('Add or remove labels on an email (use email archive/trash/move for system locations)')

emailLabels
  .command('add')
  .description('Add a label to an email (idempotent)')
  .argument('<uuid>', 'Email UUID')
  .option('--type <type>', 'System label type (inbox, archive, trash, junk, auto_archive)')
  .option('--label-uuid <uuid>', 'Custom label UUID (from `cirrux mailbox labels list`)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the email UUID (for piping)')
  .action(emailLabelsAddCommand)

emailLabels
  .command('remove')
  .description('Remove a label from an email (idempotent)')
  .argument('<uuid>', 'Email UUID')
  .option('--type <type>', 'System label type (inbox, archive, trash, junk, auto_archive)')
  .option('--label-uuid <uuid>', 'Custom label UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the email UUID (for piping)')
  .action(emailLabelsRemoveCommand)

const draft = program
  .command('draft')
  .description('Manage email drafts')

draft
  .command('create')
  .description('Create a draft from MIME (file/stdin) or markdown with structured headers')
  .requiredOption('--mailbox-uuid <uuid>', 'Mailbox the draft belongs to')
  .option('--file <path>', 'Path to a .eml file containing the MIME message (read from stdin if omitted)')
  .option('--markdown <path>', 'Path to a markdown file used as the draft body, or - for stdin (mutually exclusive with --file)')
  .option('--subject <subject>', 'Subject line (markdown mode only; a reply defaults to "Re: ...", a forward to "Fwd: ...")')
  .option('--to <addr>', '`Name <addr>` or `addr` (repeatable, markdown mode only; a reply defaults to whoever you are replying to)', collectAddress, [])
  .option('--cc <addr>', '`Name <addr>` or `addr` (repeatable, markdown mode only)', collectAddress, [])
  .option('--bcc <addr>', '`Name <addr>` or `addr` (repeatable, markdown mode only)', collectAddress, [])
  .option('--from <address>', "Address to send from, one of the mailbox's addresses, one of those with a +tag, or an address set up under Send as in its settings (markdown mode only; defaults to the address a reply's original was sent to, else the mailbox's active address)")
  .option('--in-reply-to <email-uuid>', "Link this draft as a reply to an existing email (--mailbox-uuid must be that email's mailbox)")
  .option('--reply-all', 'Reply to everyone on the original: derive To and Cc, minus your own addresses (markdown mode only, needs --in-reply-to)')
  .option('--forward <email-uuid>', 'Forward this email: your markdown, then the forwarded message and its attachments (markdown mode only)')
  .option('--attachment <uuid>', 'Attach an attachment of any email you can read, copied on the server (repeatable)', collectUuid, [])
  .option('--drive-file <uuid>', 'Attach a Drive file, copied on the server (repeatable)', collectUuid, [])
  .option(
    '--no-quote-original',
    'Do not quote the original email below your reply (markdown replies quote it by default)',
  )
  .option('--signature <uuid|default>', "Sign with one of the mailbox's signatures: a uuid from 'cirrux mailbox signatures list', or 'default' (markdown mode only; unsigned without it)")
  .option('--remind-at <when>', "Set a reminder that fires after sending. Wake-up time: '+2d', 'tomorrow 9am', 'monday', '3 hours', 'mar 20', or an ISO 8601 timestamp")
  .option('--remind-if-no-reply', 'Only remind if nobody has replied by then')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the new draft UUID (for piping)')
  .addHelpText(
    'after',
    `
Examples:
  $ cirrux draft create --mailbox-uuid <uuid> --markdown body.md --subject "Hi" --to alice@example.com
  $ cirrux draft create --mailbox-uuid <uuid> --markdown reply.md --in-reply-to <email-uuid>
  $ cirrux draft create --mailbox-uuid <uuid> --markdown reply.md --in-reply-to <email-uuid> --reply-all
  $ cirrux draft create --mailbox-uuid <uuid> --markdown note.md --forward <email-uuid> --to bob@example.com
  $ cirrux draft create --mailbox-uuid <uuid> --markdown body.md --to alice@example.com --from sales@example.com
  $ cirrux draft create --mailbox-uuid <uuid> --markdown body.md --to alice@example.com --drive-file <file-uuid>
  $ cirrux draft create --mailbox-uuid <uuid> --markdown body.md --to alice@example.com --signature default
  $ cirrux draft create --mailbox-uuid <uuid> --file message.eml

A markdown reply derives what you leave out: To (or To and Cc with --reply-all),
the "Re:" subject, and the address to send from. Anything you pass explicitly wins.
--forward and --in-reply-to can't be combined.

--attachment and --drive-file attach files that are already in Cirrux, up to 25 MB
each and 35 MB together. The server copies them, so nothing is downloaded. To attach a
file from your computer, upload it with 'cirrux drive upload' first.

A markdown draft is unsigned unless you pass --signature: 'default' for the
mailbox's default signature, or a uuid ('cirrux mailbox signatures list' shows
them). It goes below your text, above the quoted original of a reply, so leave
your own sign-off out of the body then.`,
  )
  .action(draftCreateCommand)

draft
  .command('update')
  .description('Change the body, subject or recipients of a draft')
  .argument('<uuid>', 'Draft UUID')
  .option('--markdown <path>', 'Markdown file with the new body, or - for stdin (replaces what you wrote; the signature and a quoted or forwarded original stay)')
  .option('--subject <subject>', 'New subject line')
  .option('--to <addr>', '`Name <addr>` or `addr` (repeatable; replaces the To list)', collectAddress, [])
  .option('--cc <addr>', '`Name <addr>` or `addr` (repeatable; replaces the Cc list)', collectAddress, [])
  .option('--bcc <addr>', '`Name <addr>` or `addr` (repeatable; replaces the Bcc list)', collectAddress, [])
  .option('--clear-cc', 'Remove every Cc recipient')
  .option('--clear-bcc', 'Remove every Bcc recipient')
  .option('--add-attachment <uuid>', 'Attach an attachment of any email you can read (repeatable)', collectUuid, [])
  .option('--add-drive-file <uuid>', 'Attach a Drive file (repeatable)', collectUuid, [])
  .option('--remove-attachment <uuid>', "Take one of the draft's attachments off (repeatable)", collectUuid, [])
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the draft UUID (for piping)')
  .addHelpText(
    'after',
    `
Examples:
  $ cirrux draft update <uuid> --markdown body.md
  $ cat body.md | cirrux draft update <uuid> --markdown -
  $ cirrux draft update <uuid> --subject "Updated plan" --to alice@example.com --to "Bob <bob@example.com>"
  $ cirrux draft update <uuid> --clear-cc
  $ cirrux draft update <uuid> --add-drive-file <file-uuid> --remove-attachment <attachment-uuid>

Only what you pass changes. A recipient flag replaces that whole list, so pass
every address you want to keep. --markdown replaces the part you wrote and keeps
the signature and the quoted original of a reply or the forwarded message.
Attachments are added and removed, never replaced, so the draft keeps the rest.
The draft lists its attachments with their uuids.

A draft that is scheduled to send, or is being sent, can't be updated: cancel
the scheduled send in the app first.`,
  )
  .action(draftUpdateCommand)

draft
  .command('delete')
  .description('Delete a draft')
  .argument('<uuid>', 'Draft UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the deleted draft UUID (for piping)')
  .action(draftDeleteCommand)

draft
  .command('send')
  .description('Send a draft now, or schedule it for later with --at')
  .argument('<uuid>', 'Draft UUID')
  .option('--at <when>', "Schedule the send for later instead of now. '+2h', 'tomorrow 9am', 'monday', 'mar 20 17:00', or an ISO 8601 timestamp (must be in the future)")
  .option('--remind-at <when>', "Set a reminder that fires after sending. Wake-up time: '+2d', 'tomorrow 9am', 'monday', '3 hours', 'mar 20', or an ISO 8601 timestamp")
  .option('--remind-if-no-reply', 'Only remind if nobody has replied by then')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the sent (or scheduled) draft UUID (for piping)')
  .addHelpText(
    'after',
    `
Examples:
  $ cirrux draft send <uuid>
  $ cirrux draft send <uuid> --at "+2h"
  $ cirrux draft send <uuid> --at "tomorrow 9am"
  $ cirrux draft send <uuid> --remind-at "+3d" --remind-if-no-reply

With --at, the draft is scheduled and goes out at that time; the response is the
scheduled draft. Sending again with a new --at reschedules it. A reminder passed
here overrides one set when the draft was created.`,
  )
  .action(draftSendCommand)

const attachment = program
  .command('attachment')
  .description('Manage email attachments')

attachment
  .command('get')
  .description('Get attachment metadata')
  .argument('<uuid>', 'Attachment UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the attachment UUID (for piping)')
  .action(attachmentGetCommand)

attachment
  .command('download')
  .description('Download attachment content')
  .argument('<uuid>', 'Attachment UUID')
  .option('--json', 'Output as JSON (base64url-encoded data)')
  .option('--quiet', 'Output only the base64url-encoded data (for piping)')
  .action(attachmentDownloadCommand)

const calendar = program
  .command('calendar')
  .description('Read and change calendars and their events')

calendar
  .command('list')
  .description('List calendars the user can see')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only calendar UUIDs, one per line (for piping)')
  .action(calendarListCommand)

const calendarEvents = calendar
  .command('events')
  .description('Read and change events on a calendar')

calendarEvents
  .command('list')
  .description(
    'List events in a time window, with recurring series expanded into occurrences. Without a calendar, lists every calendar',
  )
  .argument('[calendar-uuid]', 'Calendar UUID (from `cirrux calendar list`). Omit for all calendars')
  .option('--query <q>', 'Search in the calendar search syntax (e.g. "with:jan@example.com", "title:standup")')
  .option('--today', "Just today, in the window's timezone (not the next 24 hours)")
  .option('--on <date>', 'Just one calendar day, as YYYY-MM-DD')
  .option('--from <date>', 'Start of the window (ISO-8601 or YYYY-MM-DD). Defaults to now')
  .option('--to <date>', 'End of the window (ISO-8601 or YYYY-MM-DD). Defaults to 31 days after --from')
  .option('--days <n>', 'Window length in days from --from. Alternative to --to')
  .option('--timezone <tz>', "IANA timezone for the window and all-day events (default: the user's own)")
  .option('--limit <n>', 'Occurrences per page, 1-2500 (default 250)')
  .option('--cursor <cursor>', 'Pagination cursor from a previous response')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only occurrence IDs, one per line (for piping)')
  .action(calendarEventsListCommand)

calendarEvents
  .command('create')
  .description('Create an event')
  .argument('<calendar-uuid>', 'Calendar UUID (from `cirrux calendar list`)')
  .requiredOption('--title <title>', 'Event title')
  .requiredOption('--start <when>', 'Start: 2026-09-02T09:00 (timed) or 2026-09-02 (with --all-day)')
  .requiredOption('--end <when>', 'End. For an all-day event this date is EXCLUSIVE')
  .option('--all-day', 'All-day event; --start and --end are YYYY-MM-DD dates')
  .option('--timezone <iana>', "IANA timezone for a timed event. Defaults to this machine's")
  .option('--location <location>', 'Where it happens')
  .option('--description <text>', 'Longer description')
  .option('--url <url>', 'Associated URL')
  .option('--transparency <value>', 'Busy or free: opaque | transparent. All-day events default to transparent')
  .option('--recurrence <rrule>', 'Repeat rule, e.g. "FREQ=WEEKLY;BYDAY=WE"')
  .option('--attendee <email...>', 'Guest, as an email or "Name <email>". Guests are emailed an invite')
  .option('--send-updates <value>', 'Email guests about it: all (default) | none')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the new event ID (for piping)')
  .addHelpText(
    'after',
    '\nExamples:\n' +
      '  $ cirrux calendar events create <calendar-uuid> --title "Coffee" \\\n' +
      '      --start 2026-09-02T10:00 --end 2026-09-02T10:30\n' +
      '  $ cirrux calendar events create <calendar-uuid> --title "Offsite" --all-day \\\n' +
      '      --start 2026-09-02 --end 2026-09-04   # end date is exclusive\n' +
      '  $ cirrux calendar events create <calendar-uuid> --title "Standup" \\\n' +
      '      --start 2026-09-02T09:00 --end 2026-09-02T09:15 --recurrence "FREQ=WEEKLY;BYDAY=WE"',
  )
  .action(calendarEventsCreateCommand)

calendarEvents
  .command('update')
  .description('Change an event, or one occurrence of a repeating one')
  .argument('<calendar-uuid>', 'Calendar UUID (from `cirrux calendar list`)')
  .argument(
    '<event-id>',
    'Event UUID for the whole event, or an occurrence ID from `events list` for just that one',
  )
  .option('--title <title>', 'Event title')
  .option('--start <when>', 'New start. Must be given together with --end')
  .option('--end <when>', 'New end. Must be given together with --start')
  .option('--all-day', 'Make it all-day; --start and --end are YYYY-MM-DD dates')
  .option('--timezone <iana>', "IANA timezone for a timed event. Defaults to this machine's")
  .option('--location <location>', 'Where it happens')
  .option('--description <text>', 'Longer description')
  .option('--url <url>', 'Associated URL')
  .option('--transparency <value>', 'Busy or free: opaque | transparent')
  .option('--recurrence <rrule>', 'Repeat rule. Pass "" to stop it repeating')
  .option('--attendee <email...>', 'Replace the whole guest list with these people')
  .option('--send-updates <value>', 'Email guests about it: all (default) | none')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the event ID (for piping)')
  .addHelpText(
    'after',
    '\nThe ID decides the scope: an event UUID changes the whole event (every occurrence, if it\n' +
      'repeats), while an occurrence ID changes only that one and splits it out of the series.\n' +
      '\nExamples:\n' +
      '  $ cirrux calendar events update <calendar-uuid> <event-uuid> --location "Room 2"\n' +
      '  $ cirrux calendar events update <calendar-uuid> <uuid>_20260909T070000Z --title "Long standup"',
  )
  .action(calendarEventsUpdateCommand)

calendarEvents
  .command('rsvp')
  .description('Answer an invitation: accept, decline or tentatively accept')
  .argument('<calendar-uuid>', 'Calendar UUID (from `cirrux calendar list`)')
  .argument(
    '<event-id>',
    'Event UUID for the whole event, or an occurrence ID from `events list` for just that one',
  )
  .requiredOption('--status <status>', 'Your answer: accepted | declined | tentative')
  .option('--comment <text>', 'A short note to the organizer, sent with your answer')
  .option('--send-updates <value>', 'Email the organizer your answer: all (default) | none')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the event ID (for piping)')
  .addHelpText(
    'after',
    '\nThe organizer is emailed your answer, exactly as answering in the calendar app would. A new\n' +
      'answer replaces the previous one, so leaving out --comment clears an earlier note.\n' +
      'An event UUID answers for the whole event (every occurrence, if it repeats); an occurrence\n' +
      'ID answers for only that one.\n' +
      '\nExamples:\n' +
      '  $ cirrux calendar events rsvp <calendar-uuid> <event-uuid> --status accepted\n' +
      '  $ cirrux calendar events rsvp <calendar-uuid> <uuid>_20260909T070000Z --status declined \\\n' +
      '      --comment "Out that week"',
  )
  .action(calendarEventsRsvpCommand)

calendarEvents
  .command('delete')
  .description('Delete an event, or cancel one occurrence of a repeating one')
  .argument('<calendar-uuid>', 'Calendar UUID (from `cirrux calendar list`)')
  .argument(
    '<event-id>',
    'Event UUID for the whole event, or an occurrence ID from `events list` for just that one',
  )
  .option('--yes', 'Skip the confirmation prompt (required when not running in a terminal)')
  .option('--send-updates <value>', 'Email guests about it: all (default) | none')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the deleted event ID (for piping)')
  .addHelpText(
    'after',
    '\nOn an event you organize, guests are emailed a cancellation. On one you were invited to,\n' +
      'your copy is removed and the organizer is told you declined. --send-updates none emails\n' +
      'nobody. Either way this confirms first unless --yes is passed.\n' +
      '\nExamples:\n' +
      '  $ cirrux calendar events delete <calendar-uuid> <event-uuid> --yes\n' +
      '  $ cirrux calendar events delete <calendar-uuid> <uuid>_20260909T070000Z --yes',
  )
  .action(calendarEventsDeleteCommand)

const scheduling = program
  .command('scheduling')
  .description('Scheduling pages: booking links people use to book time with you')

const schedulingPages = scheduling
  .command('pages')
  .description('Make and change scheduling pages, and preview the times they offer')

const PAGE_WRITE_HELP =
  '\nTimes:\n' +
  '  --hours takes days and times, and can be given more than once: "mon-fri 09:00-17:00",\n' +
  '  "mon,wed 09:00-12:00,13:00-17:00", "weekdays 10:00-16:00", "daily 09:00-12:00". A day never named\n' +
  '  is off. Hours are read in the page\'s --timezone. Instead of hours, a page can offer set windows\n' +
  '  (--window <start>/<end>) or set start times (--slot <start>), each with a UTC offset. --hold\n' +
  '  blocks those windows or slots in the calendar it books into with "Hold" events while the page\n' +
  '  keeps offering them, so nothing else lands there; the first booking removes them.\n' +
  '\nLengths (--duration, --notice) take minutes or a length: 30, 45m, 1h, 1h30m, 2d.\n'

schedulingPages
  .command('list')
  .description('List the scheduling pages you can see: yours, and those booking into calendars you see')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only page UUIDs, one per line (for piping)')
  .addHelpText('after', '\nExample:\n  $ cirrux scheduling pages list')
  .action(schedulingPagesListCommand)

schedulingPages
  .command('get')
  .description('Show one scheduling page: its link, hours, rules and calendars')
  .argument('<page-uuid>', 'Page UUID (from `cirrux scheduling pages list`)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the page link')
  .addHelpText('after', '\nExample:\n  $ cirrux scheduling pages get <page-uuid>')
  .action(schedulingPagesGetCommand)

schedulingPages
  .command('create')
  .description('Create a scheduling page. Its link takes bookings as soon as it exists, unless --off')
  .requiredOption('--title <title>', 'What the meeting is, e.g. "Intro call"')
  .requiredOption('--duration <length>', 'How long a meeting is: 30, 45m, 1h (a multiple of 5 minutes)')
  .option('--slug <slug>', 'The end of the link, book.cirrux.co/s/<slug> (default: made from the title)')
  .option('--description <text>', 'Shown on the page and in the invitation')
  .option('--location <text>', 'Where the meeting happens: an address, or a video link')
  .option('--timezone <iana>', 'The zone its hours are read in (default: yours)')
  .option('--hours <days-and-times...>', 'Weekly hours, repeatable (default: your working hours)')
  .option('--window <start/end...>', 'A set window to offer instead of weekly hours, repeatable')
  .option('--slot <start...>', 'A set start time to offer instead of weekly hours, repeatable')
  .option('--notice <length>', 'How soon a booking may start, e.g. 4h (default 4h)')
  .option('--days-ahead <days>', 'How far ahead people can book (default 60)')
  .option('--off', 'Create it switched off, so its link takes no bookings yet')
  .option('--hold', 'Block its --window or --slot times in the calendar until the first booking')
  .option('--mailbox <uuid>', 'Whose page it is: invitations come from this mailbox (default: yours)')
  .option('--book-into <calendar-uuid>', "Calendar bookings land in (default: the mailbox's default calendar)")
  .option('--busy-calendar <calendar-uuid...>', 'A calendar whose events block time, repeatable (default: all of the host\'s)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the new page UUID (for piping)')
  .addHelpText(
    'after',
    PAGE_WRITE_HELP +
      '\nCalendar UUIDs are the calendar_uuid values from `cirrux calendar list`. A page belongs to the\n' +
      "mailbox of its --book-into calendar, so --mailbox is rarely needed.\n" +
      '\nExamples:\n' +
      '  $ cirrux scheduling pages create --title "Intro call" --duration 30\n' +
      '  $ cirrux scheduling pages create --title "Office hours" --duration 20m --slug office-hours \\\n' +
      '      --hours "tue,thu 14:00-17:00" --notice 1d --days-ahead 14\n' +
      '  $ cirrux scheduling pages create --title "Launch demo" --duration 30 --hold \\\n' +
      '      --slot 2026-12-03T10:00:00+01:00 --slot 2026-12-03T14:00:00+01:00 --slot 2026-12-04T09:30:00+01:00',
  )
  .action(schedulingPagesCreateCommand)

schedulingPages
  .command('update')
  .description('Change a scheduling page. Only what you pass changes')
  .argument('<page-uuid>', 'Page UUID (from `cirrux scheduling pages list`)')
  .option('--title <title>', 'New title')
  .option('--duration <length>', 'New meeting length')
  .option('--slug <slug>', 'New end of the link (the old link stops working)')
  .option('--description <text>', 'New description; "" clears it')
  .option('--location <text>', 'New location; "" clears it')
  .option('--timezone <iana>', 'New zone for its hours')
  .option('--hours <days-and-times...>', 'Replace the weekly hours, repeatable')
  .option('--window <start/end...>', 'Replace what it offers with set windows, repeatable')
  .option('--slot <start...>', 'Replace what it offers with set start times, repeatable')
  .option('--notice <length>', 'How soon a booking may start')
  .option('--days-ahead <days>', 'How far ahead people can book')
  .option('--on', 'Switch it on: its link takes bookings')
  .option('--off', 'Switch it off: its link shows but takes no bookings')
  .option('--hold', 'Block its windows or slots in the calendar until the first booking')
  .option('--no-hold', 'Stop holding its times: the hold events are deleted')
  .option('--mailbox <uuid>', 'Move it to another mailbox you manage')
  .option('--book-into <calendar-uuid>', 'Calendar bookings land in')
  .option('--busy-calendar <calendar-uuid...>', 'Replace the calendars whose events block time, repeatable')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the page UUID (for piping)')
  .addHelpText(
    'after',
    PAGE_WRITE_HELP +
      '\nExamples:\n' +
      '  $ cirrux scheduling pages update <page-uuid> --off\n' +
      '  $ cirrux scheduling pages update <page-uuid> --hours "mon-fri 09:00-12:00" --notice 1d',
  )
  .action(schedulingPagesUpdateCommand)

schedulingPages
  .command('delete')
  .description('Delete a scheduling page; its link stops working at once')
  .argument('<page-uuid>', 'Page UUID (from `cirrux scheduling pages list`)')
  .option('--yes', 'Skip the confirmation prompt (required when not running in a terminal)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the deleted page UUID (for piping)')
  .addHelpText(
    'after',
    '\nBookings already made stay on the calendar, and their cancel links keep working.\n' +
      '\nExample:\n  $ cirrux scheduling pages delete <page-uuid> --yes',
  )
  .action(schedulingPagesDeleteCommand)

schedulingPages
  .command('slots')
  .description('Preview the times a page offers right now: exactly what its link shows')
  .argument('<page-uuid>', 'Page UUID (from `cirrux scheduling pages list`)')
  .option('--from <date>', "First day, YYYY-MM-DD in the page's time zone (default: today)")
  .option('--to <date>', 'Last day, YYYY-MM-DD (default: two weeks from today; at most 62 days)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the start times, one per line')
  .addHelpText(
    'after',
    '\nExamples:\n' +
      '  $ cirrux scheduling pages slots <page-uuid>\n' +
      '  $ cirrux scheduling pages slots <page-uuid> --from 2026-12-01 --to 2026-12-07',
  )
  .action(schedulingPagesSlotsCommand)

const tasks = program
  .command('tasks')
  .description('Read and change tasks, and the task lists they live on')

tasks
  .command('list')
  .description('List tasks, earliest due first, on every task list or one')
  .option('--list <task-list-uuid>', 'Only this task list (from `cirrux tasks lists list`)')
  .option('--status <status>', 'open (default), completed, or all')
  .option('--due-before <date-or-time>', 'Only tasks due before this (YYYY-MM-DD, or an ISO-8601 time)')
  .option('--timezone <iana>', "Timezone for a date --due-before (default: the user's own)")
  .option('--limit <n>', 'Tasks per page, 1-100 (default 50)')
  .option('--cursor <cursor>', 'Pagination cursor from a previous response')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only task UUIDs, one per line (for piping)')
  .addHelpText(
    'after',
    '\nExamples:\n' +
      '  $ cirrux tasks list\n' +
      '  $ cirrux tasks list --due-before 2026-11-02\n' +
      '  $ cirrux tasks list --list <task-list-uuid> --status all',
  )
  .action(tasksListCommand)

tasks
  .command('create')
  .description('Create a task on a task list')
  .requiredOption('--list <task-list-uuid>', 'Task list to add it to (from `cirrux tasks lists list`)')
  .requiredOption('--title <title>', 'What there is to do')
  .option('--notes <notes>', 'Free text notes')
  .option('--due <date-or-time>', 'Due date (YYYY-MM-DD) or time (YYYY-MM-DDTHH:MM, in --timezone)')
  .option('--timezone <iana>', "Timezone for a --due time without an offset (default: the user's own)")
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the new task UUID (for piping)')
  .addHelpText(
    'after',
    '\nExamples:\n' +
      '  $ cirrux tasks create --list <task-list-uuid> --title "Pay rent" --due 2026-11-01\n' +
      '  $ cirrux tasks create --list <task-list-uuid> --title "Call Jan" --due 2026-10-30T09:00',
  )
  .action(tasksCreateCommand)

tasks
  .command('update')
  .description('Change a task (only what you pass)')
  .argument('<task-uuid>', 'Task UUID (from `cirrux tasks list`)')
  .option('--title <title>', 'New title')
  .option('--notes <notes>', 'New notes (an empty string clears them)')
  .option('--due <date-or-time>', 'New due date (YYYY-MM-DD) or time (YYYY-MM-DDTHH:MM, in --timezone)')
  .option('--no-due', 'Remove the due date')
  .option('--timezone <iana>', "Timezone for a --due time without an offset (default: the user's own)")
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the task UUID (for piping)')
  .addHelpText('after', '\nExample:\n  $ cirrux tasks update <task-uuid> --title "Pay the rent" --no-due')
  .action(tasksUpdateCommand)

tasks
  .command('complete')
  .description('Mark a task done')
  .argument('<task-uuid>', 'Task UUID (from `cirrux tasks list`)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the task UUID (for piping)')
  .action(tasksCompleteCommand)

tasks
  .command('reopen')
  .description('Mark a done task as still to do')
  .argument('<task-uuid>', 'Task UUID (from `cirrux tasks list --status completed`)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the task UUID (for piping)')
  .action(tasksReopenCommand)

tasks
  .command('delete')
  .description('Delete a task')
  .argument('<task-uuid>', 'Task UUID (from `cirrux tasks list`)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the deleted task UUID (for piping)')
  .action(tasksDeleteCommand)

const tasksLists = tasks
  .command('lists')
  .description('Task lists: where tasks live, one or more per mailbox')

tasksLists
  .command('list')
  .description('List the task lists the user can see')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only task list UUIDs, one per line (for piping)')
  .addHelpText('after', '\nExample:\n  $ cirrux tasks lists list')
  .action(tasksListsListCommand)

tasksLists
  .command('create')
  .description('Create a task list in one of your own mailboxes')
  .requiredOption('--name <name>', 'Task list name')
  .option('--color <hex>', 'A #RRGGBB color (default: one from the palette)')
  .option('--mailbox-uuid <uuid>', 'Mailbox to put it in (default: your own mailbox in this workspace)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the new task list UUID (for piping)')
  .addHelpText('after', '\nExample:\n  $ cirrux tasks lists create --name "Groceries" --color "#4cb782"')
  .action(tasksListsCreateCommand)

tasksLists
  .command('update')
  .description("Rename a task list or change its color, in one of your mailboxes")
  .argument('<task-list-uuid>', 'Task list UUID (from `cirrux tasks lists list`)')
  .option('--name <name>', 'New name')
  .option('--color <hex>', 'New #RRGGBB color')
  .option('--mailbox-uuid <uuid>', 'Which mailbox, when the list is in more than one of yours')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the task list UUID (for piping)')
  .addHelpText('after', '\nExample:\n  $ cirrux tasks lists update <task-list-uuid> --name "Errands"')
  .action(tasksListsUpdateCommand)

tasksLists
  .command('delete')
  .description('Delete a task list and every task on it (owner only)')
  .argument('<task-list-uuid>', 'Task list UUID (from `cirrux tasks lists list`)')
  .option('--yes', 'Skip the confirmation prompt (required when not running in a terminal)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the deleted task list UUID (for piping)')
  .addHelpText(
    'after',
    '\nThe tasks on it are deleted for everyone it is shared with, so this confirms first unless --yes is passed.\n' +
      '\nExample:\n  $ cirrux tasks lists delete <task-list-uuid> --yes',
  )
  .action(tasksListsDeleteCommand)

const contacts = program
  .command('contacts')
  .description('Look up, create, change and delete contacts')

contacts
  .command('addressbooks')
  .description('List your addressbooks (a contact lives in one)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only addressbook UUIDs, one per line (for piping)')
  .addHelpText('after', '\nExample:\n  $ cirrux contacts addressbooks')
  .action(contactsAddressbooksCommand)

contacts
  .command('list')
  .description('List the contacts in one addressbook')
  .argument('<addressbook-uuid>', 'Addressbook UUID (from `cirrux contacts addressbooks`)')
  .option('--limit <n>', 'Contacts per page, 1-100 (default 25)')
  .option('--cursor <cursor>', 'Pagination cursor from a previous response')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only contact UUIDs, one per line (for piping)')
  .addHelpText(
    'after',
    '\nExample:\n  $ cirrux contacts list $(cirrux contacts addressbooks --quiet | head -1)',
  )
  .action(contactsListCommand)

contacts
  .command('search')
  .description('Search contacts by name, company or email address')
  .argument('<query>', 'Search term, matched anywhere in the field')
  .option('--addressbook-uuid <uuid>', 'Only contacts in this addressbook')
  .option('--limit <n>', 'Contacts per page, 1-100 (default 25)')
  .option('--cursor <cursor>', 'Pagination cursor from a previous response')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only contact UUIDs, one per line (for piping)')
  .addHelpText(
    'after',
    '\nExamples:\n' +
      '  $ cirrux contacts search "acme"\n' +
      '  $ cirrux contacts search "jane" --addressbook-uuid <addressbook-uuid> --json\n' +
      '  $ cirrux contacts search "acme" --quiet | head -1 | xargs cirrux contacts get',
  )
  .action(contactsSearchCommand)

contacts
  .command('get')
  .description('Show one contact with its email addresses, phone numbers, addresses and links')
  .argument('<uuid>', 'Contact UUID (from `cirrux contacts search`)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the contact UUID (for piping)')
  .addHelpText('after', '\nExample:\n  $ cirrux contacts get <contact-uuid> --json')
  .action(contactsGetCommand)

const collect = (value: string, previous: string[] | undefined): string[] => [...(previous ?? []), value]

/** The field flags create and update share. */
function contactFieldOptions(command: Command): Command {
  return command
    .option('--name <name>', 'Full name as shown (derived from --given and --family when left out)')
    .option('--given <name>', 'Given (first) name')
    .option('--family <name>', 'Family (last) name')
    .option('--additional <name>', 'Additional (middle) names')
    .option('--prefix <prefix>', 'Honorific prefix, such as dr.')
    .option('--suffix <suffix>', 'Honorific suffix')
    .option('--nickname <nickname>', 'Nickname')
    .option('--company <company>', 'Company')
    .option('--title <title>', 'Job title')
    .option('--role <role>', 'Role')
    .option('--notes <notes>', 'Free text notes')
    .option('--kind <kind>', 'individual, organization, group, location or application')
    .option('--birthday <date>', 'Birthday as YYYY-MM-DD, or MM-DD without a year')
    .option(
      '--email <[types:]address>',
      'An email address, optionally typed (work:jane@acme.example). Repeat for several; replaces them all',
      collect,
    )
    .option(
      '--phone <[types:]number>',
      'A phone number, optionally typed (cell:+31 6 1234 5678). Repeat for several; replaces them all',
      collect,
    )
    .option('--from-json <file>', 'The whole contact as JSON (as `contacts get --json` prints), or - for stdin')
    .option('--json', 'Output as JSON')
}

contactFieldOptions(
  contacts
    .command('create')
    .description('Create a contact in an addressbook')
    .argument('<addressbook-uuid>', 'Addressbook UUID (from `cirrux contacts addressbooks`)'),
)
  .option('--quiet', 'Output only the new contact UUID (for piping)')
  .addHelpText(
    'after',
    '\nAddresses and links (web, chat, social) go in --from-json. An empty string clears a field.\n' +
      '\nExamples:\n' +
      '  $ cirrux contacts create <addressbook-uuid> --given Jane --family Doe --email work:jane@acme.example\n' +
      '  $ cirrux contacts create <addressbook-uuid> --company "Acme BV" --phone +31201234567 --quiet\n' +
      '  $ cirrux contacts create <addressbook-uuid> --from-json jane.json',
  )
  .action(contactsCreateCommand)

contactFieldOptions(
  contacts
    .command('update')
    .description('Change a contact (only the fields you pass)')
    .argument('<uuid>', 'Contact UUID (from `cirrux contacts search`)'),
)
  .option('--no-birthday', 'Remove the birthday')
  .option('--quiet', 'Output only the contact UUID (for piping)')
  .addHelpText(
    'after',
    '\n--email and --phone replace every email address or phone number the contact has: pass them all,\n' +
      'or edit `contacts get --json` and send it back with --from-json, which also changes addresses and\n' +
      'links. `--email ""` clears the list, and an empty string clears any other field.\n' +
      '\nExamples:\n' +
      '  $ cirrux contacts update <uuid> --title CFO --company "Acme Holding"\n' +
      '  $ cirrux contacts get <uuid> --json | jq \'.phones += [{"phone": "+31 6 1234 5678"}]\' \\\n' +
      '      | cirrux contacts update <uuid> --from-json -',
  )
  .action(contactsUpdateCommand)

contacts
  .command('delete')
  .description('Delete a contact')
  .argument('<uuid>', 'Contact UUID (from `cirrux contacts search`)')
  .option('--yes', 'Skip the confirmation prompt (required when not running in a terminal)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the deleted contact UUID (for piping)')
  .addHelpText(
    'after',
    '\nIt is deleted from every device the contacts sync to and can\'t be undone, so this confirms first\n' +
      'unless --yes is passed.\n' +
      '\nExample:\n  $ cirrux contacts delete <uuid> --yes',
  )
  .action(contactsDeleteCommand)

const docs = program
  .command('docs')
  .description('Find, read, edit, attach and download files of, comment on, create, rename and trash Cirrux Docs documents')

docs
  .command('list')
  .description('List your documents and the ones shared with you, newest first')
  .option('--query <q>', 'Only documents whose title contains this')
  .option('--trashed', 'List the documents in Trash instead')
  .option('--limit <n>', 'Documents per page, 1-100 (default 25)')
  .option('--cursor <cursor>', 'Pagination cursor from a previous response')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only document UUIDs, one per line (for piping)')
  .addHelpText(
    'after',
    '\nExamples:\n' +
      '  $ cirrux docs list\n' +
      '  $ cirrux docs list --query "roadmap" --json\n' +
      '  $ cirrux docs list --trashed',
  )
  .action(docsListCommand)

docs
  .command('get')
  .description("Show a document's title, owner, your role and its link")
  .argument('<document>', 'Document UUID, or a link like https://docs.cirrux.co/d/<uuid>')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the document UUID (for piping)')
  .addHelpText(
    'after',
    '\nExamples:\n' +
      '  $ cirrux docs get https://docs.cirrux.co/d/<uuid>\n' +
      '  $ cirrux docs get <uuid> --json',
  )
  .action(docsGetCommand)

docs
  .command('read')
  .description('Print a document as markdown, with suggestions marked inline')
  .argument('<document>', 'Document UUID, or a link like https://docs.cirrux.co/d/<uuid>')
  .option('--comments', 'Add the open comments and suggestions after the document')
  .option('--json', 'Output as JSON, with revision and threads')
  .option('--quiet', 'Output only the revision the document was read at')
  .addHelpText(
    'after',
    '\nSuggestions are CriticMarkup followed by their reference: {++added++}{>>s1<<},\n' +
      '{--removed--}{>>s1<<}, {~~old~>new~~}{>>s1<<}, {==restyled==}{>>s1<<}, and\n' +
      '{++¶++}/{--¶--}/{==¶==} at the start of a block for a suggested break or block type.\n' +
      "Attachments link to attachment:<uuid>; download one with 'cirrux docs download'.\n" +
      '\nExamples:\n' +
      '  $ cirrux docs read https://docs.cirrux.co/d/<uuid>\n' +
      '  $ cirrux docs read <uuid> --comments\n' +
      '  $ cirrux docs read <uuid> --json',
  )
  .action(docsReadCommand)

const EDIT_HELP =
  '\nQuote text exactly as `cirrux docs read` prints it (or as it reads, without markup). A quote that is\n' +
  'not there, or is there more than once without --occurrence, --before or --after, changes nothing.\n' +
  'Prints the document after the edit. Needs the editor role.\n' +
  '\nWith --suggest the change is a suggestion instead, which people accept or reject in Docs: what it\n' +
  'would take out stays, marked, and what it brings in is added, marked. The commenter role is enough.\n' +
  'Say why with --comment; it is the first message on the suggestion.'

const MARKDOWN_HELP =
  '\nA document holds paragraphs, headings, bullet and numbered lists (nested), checklists as task lists\n' +
  '(- [ ] open, - [x] done), quotes, horizontal rules, bold, italic, <u>underline</u>, ~~strikethrough~~,\n' +
  '`inline code`, links and line breaks (end the line with a backslash or two spaces), and its\n' +
  'attachments: ![name](attachment:<uuid>) alone on a line.\n' +
  'Tables are GitHub pipe tables: a header row, a delimiter row (| --- | --- |), then rows; at most 20\n' +
  'columns. A cell is one line: put <br> between its lines, and write a | in it as \\|. A table without a\n' +
  'header row is written with an empty one.\n' +
  'Text color and highlight are <span data-color="red">red</span> and <mark data-color="yellow">marked</mark>,\n' +
  'in gray, red, orange, yellow, green, teal, blue, purple or pink; any other color is dropped.\n' +
  'A fenced code block is kept as a code block with its language (```ts is stored as typescript).\n' +
  'It has no images from elsewhere: an image by URL becomes a link to it. Attach one with\n' +
  "'cirrux docs attach'."

const SUGGEST_OPTION = 'Suggest the change instead of making it (commenter role is enough)'
const COMMENT_OPTION = 'With --suggest: why, as markdown, the first message on the suggestion'

docs
  .command('replace')
  .description('Replace text inside one paragraph, heading or list item')
  .argument('<document>', 'Document UUID or link')
  .argument('<find>', 'The text to replace, quoted from the document')
  .argument('<with>', 'What replaces it, as inline markdown ("" removes it)')
  .option('--occurrence <n>', 'Which match, when the text is there more than once: a number, first or last')
  .option('--before <text>', 'Only the match with this text right before it')
  .option('--after <text>', 'Only the match with this text right after it')
  .option('--suggest', SUGGEST_OPTION)
  .option('--comment <markdown>', COMMENT_OPTION)
  .option('--base-revision <n>', 'Refuse the edit if the document has changed since this revision')
  .option('--json', 'Output the document after the edit as JSON')
  .option('--quiet', 'Output only the new revision')
  .addHelpText(
    'after',
    `${EDIT_HELP}\n\nA replacement keeps the formatting of the text it replaces, plus any it writes itself:\n` +
      'replacing Monday in **Monday** with Friday stays bold.\n' +
      '\nExamples:\n' +
      '  $ cirrux docs replace <uuid> "Monday" "Friday"\n' +
      '  $ cirrux docs replace <uuid> "the plan" "the **new** plan" --occurrence last\n' +
      '  $ cirrux docs replace <uuid> "ship" "sail" --before "They"\n' +
      '  $ cirrux docs replace <uuid> "Monday" "Friday" --suggest --comment "The invite says Friday."',
  )
  .action(docsReplaceCommand)

docs
  .command('insert')
  .description('Insert markdown before or after a block, or at the start or end')
  .argument('<document>', 'Document UUID or link')
  .argument('[markdown]', 'What to insert (or use --file, or stdin)')
  .option('--after <anchor>', 'After the block this text is in, or heading:Title, section:Title, end')
  .option('--before <anchor>', 'Before the block this text is in, or heading:Title, section:Title, start')
  .option('--at <place>', 'start or end of the document')
  .option('--file <path>', 'Read the markdown from a file')
  .option('--occurrence <n>', 'Which match of --after/--before: a number, first or last')
  .option('--suggest', SUGGEST_OPTION)
  .option('--comment <markdown>', COMMENT_OPTION)
  .option('--base-revision <n>', 'Refuse the edit if the document has changed since this revision')
  .option('--json', 'Output the document after the edit as JSON')
  .option('--quiet', 'Output only the new revision')
  .addHelpText(
    'after',
    `${EDIT_HELP}\n\nA quote anchors to the top-level block it is in, and a list inserted next to a list item joins\n` +
      'that list. heading:Title is the heading itself; section:Title runs to the next heading as high or higher.\n' +
      `${MARKDOWN_HELP}\n` +
      '\nExamples:\n' +
      '  $ cirrux docs insert <uuid> "## Risks" --at end\n' +
      '  $ cirrux docs insert <uuid> "A new risk." --after "section:Risks"\n' +
      '  $ cirrux docs insert <uuid> "- Check the numbers" --after "Write the post"\n' +
      '  $ cat notes.md | cirrux docs insert <uuid> --after "## Notes"',
  )
  .action(docsInsertCommand)

docs
  .command('delete-text')
  .description('Delete text; a paragraph whose whole text goes is removed')
  .argument('<document>', 'Document UUID or link')
  .argument('<find>', 'The text to delete, quoted from the document (may span paragraphs)')
  .option('--occurrence <n>', 'Which match, when the text is there more than once: a number, first or last')
  .option('--before <text>', 'Only the match with this text right before it')
  .option('--after <text>', 'Only the match with this text right after it')
  .option('--suggest', SUGGEST_OPTION)
  .option('--comment <markdown>', COMMENT_OPTION)
  .option('--base-revision <n>', 'Refuse the edit if the document has changed since this revision')
  .option('--json', 'Output the document after the edit as JSON')
  .option('--quiet', 'Output only the new revision')
  .addHelpText(
    'after',
    `${EDIT_HELP}\n\nWith --suggest, a paragraph whose whole text is suggested for removal goes with its break once\n` +
      'the suggestion is accepted.\n' +
      '\nExamples:\n' +
      '  $ cirrux docs delete-text <uuid> "We may slip."\n' +
      '  $ cirrux docs delete-text <uuid> "We may slip." --suggest --comment "We will not."',
  )
  .action(docsDeleteTextCommand)

docs
  .command('write')
  .description('Replace the whole document with markdown')
  .argument('<document>', 'Document UUID or link')
  .option('--file <path>', 'Read the markdown from a file (stdin otherwise)')
  .option('--base-revision <n>', 'Refuse the edit if the document has changed since this revision')
  .option('--json', 'Output the document after the edit as JSON')
  .option('--quiet', 'Output only the new revision')
  .addHelpText(
    'after',
    '\nOnly the blocks that differ change; the rest keep their place, so people working in the document\n' +
      'lose nothing that was not rewritten. For small changes, replace, insert and delete-text say more\n' +
      'plainly what changed.\n' +
      `${MARKDOWN_HELP}\n` +
      '\nExample:\n  $ cirrux docs write $(cirrux docs create --title "Retro" --quiet) --file retro.md',
  )
  .action(docsWriteCommand)

docs
  .command('edit')
  .description('Make several edits at once, as a JSON list of operations')
  .argument('<document>', 'Document UUID or link')
  .requiredOption('--operations <file>', 'JSON file with the operations, or - for stdin')
  .option('--suggest', 'Suggest the operations instead of making them, each a suggestion of its own')
  .option('--base-revision <n>', 'Refuse the edit if the document has changed since this revision')
  .option('--json', 'Output the document after the edit as JSON')
  .option('--quiet', 'Output only the new revision')
  .addHelpText(
    'after',
    '\nThe operations apply in order, each to the document the ones before it left, and land as one\n' +
      'revision, or nothing changes. Each is a flat object with a "type" field:\n' +
      '  {"type": "replace", "find": "...", "with": "...", "occurrence": 1 | "first" | "last", "before"?, "after"?}\n' +
      '  {"type": "insert", "markdown": "...", "after" | "before": "<quote>" | "heading:Title" | "section:Title" | "start" | "end"}\n' +
      '  {"type": "delete", "find": "...", "occurrence"?, "before"?, "after"?}\n' +
      '  {"type": "set_document", "markdown": "..."}\n' +
      '\nWith --suggest, each operation becomes a suggestion of its own, and may carry a "comment" (markdown)\n' +
      'saying why. set_document cannot be suggested.\n' +
      `${MARKDOWN_HELP}\n` +
      '\nExample:\n' +
      `  $ echo '[{"type":"replace","find":"Monday","with":"Friday"}]' | cirrux docs edit <uuid> --operations -`,
  )
  .action(docsEditCommand)

docs
  .command('attach')
  .description('Attach a file or image to a document, and place it')
  .argument('<document>', 'Document UUID or link')
  .argument('<file>', 'The file to attach')
  .option('--name <filename>', 'The name it shows with (default: the file name)')
  .option('--after <anchor>', 'Place it after the block this text is in, or heading:Title, section:Title, end')
  .option('--before <anchor>', 'Place it before the block this text is in, or heading:Title, section:Title, start')
  .option('--at <place>', 'Place it at the start or end of the document')
  .option('--occurrence <n>', 'Which match of --after/--before: a number, first or last')
  .option('--base-revision <n>', 'Refuse to place it if the document has changed since this revision')
  .option('--json', 'Output as JSON: the attachment, or the document after placing it with the attachment')
  .option('--quiet', 'Output only the attachment UUID')
  .addHelpText(
    'after',
    '\nA PNG, JPEG, GIF or WebP image shows in the document; anything else is a file people download. The\n' +
      'type is read from the file itself. Needs the editor role.\n' +
      '\nWith --after, --before or --at the file is uploaded and placed as one more edit, and the document\n' +
      'after it is printed. Without one it is only uploaded, and its markdown is printed: put that, alone\n' +
      "on its own line, anywhere an edit takes markdown ('cirrux docs insert', 'write' or 'edit').\n" +
      'Attaching the same file twice gives the same attachment.\n' +
      '\nExamples:\n' +
      '  $ cirrux docs attach <uuid> chart.png --after "section:Results"\n' +
      '  $ cirrux docs attach <uuid> minutes.pdf --at end\n' +
      '  $ cirrux docs attach <uuid> chart.png --quiet',
  )
  .action(docsAttachCommand)

docs
  .command('download')
  .description("Download an attachment's file (raw bytes to stdout, or --output)")
  .argument('<document>', 'Document UUID or link')
  .argument('<attachment>', "Attachment UUID, or the attachment:<uuid> link 'cirrux docs read' prints")
  .option('--output <path>', 'Write the file to this path')
  .option('--json', 'Output as JSON: the attachment, with its file base64url-encoded in data')
  .option('--quiet', 'Output only the base64url-encoded file (with --output: the path)')
  .addHelpText(
    'after',
    "\nAttachments are the ![name](attachment:<uuid>) and [name](attachment:<uuid>) lines of 'cirrux docs read'.\n" +
      'The viewer role is enough.\n' +
      '\nExamples:\n' +
      '  $ cirrux docs download <uuid> attachment:<attachment-uuid> --output chart.png\n' +
      '  $ cirrux docs download <uuid> <attachment-uuid> > minutes.pdf',
  )
  .action(docsDownloadCommand)

const docsComments = docs
  .command('comments')
  .description("Comment on a document: add, reply, edit, resolve, reopen and delete (commenter role)")
  .addHelpText(
    'after',
    "\nList the open comments with 'cirrux docs read <document> --comments'; add --json for message UUIDs.",
  )

docsComments
  .command('add')
  .description('Comment on quoted text, or on the whole document')
  .argument('<document>', 'Document UUID or link')
  .argument('[body]', 'The comment, as markdown (or use --file)')
  .option('--on <quote>', 'The text the comment is on, quoted from the document (without it: the whole document)')
  .option('--occurrence <n>', 'Which match of --on: a number, first or last')
  .option('--before <text>', 'Only the match of --on with this text right before it')
  .option('--after <text>', 'Only the match of --on with this text right after it')
  .option('--file <path>', 'Read the comment from a file')
  .option('--json', 'Output the comment as JSON')
  .option('--quiet', 'Output only the comment UUID')
  .addHelpText(
    'after',
    '\nThe comment is marked on the quoted words, so people see it beside them in Docs.\n' +
      '\nExamples:\n' +
      '  $ cirrux docs comments add <uuid> "Is Monday firm?" --on "Monday"\n' +
      '  $ cirrux docs comments add <uuid> "Reads well overall."',
  )
  .action(docsCommentsAddCommand)

docsComments
  .command('reply')
  .description('Reply to a comment')
  .argument('<document>', 'Document UUID or link')
  .argument('<comment>', 'Comment UUID')
  .argument('[body]', 'The reply, as markdown (or use --file)')
  .option('--file <path>', 'Read the reply from a file')
  .option('--json', 'Output the comment as JSON')
  .option('--quiet', 'Output only the comment UUID')
  .action(docsCommentsReplyCommand)

docsComments
  .command('edit')
  .description('Change the words of one of your messages in a comment')
  .argument('<document>', 'Document UUID or link')
  .argument('<comment>', 'Comment UUID')
  .argument('[body]', 'The new words, as markdown (or use --file)')
  .option('--message <uuid>', 'Which message (default: your latest one in the comment)')
  .option('--file <path>', 'Read the new words from a file')
  .option('--json', 'Output the comment as JSON')
  .option('--quiet', 'Output only the comment UUID')
  .action(docsCommentsEditCommand)

docsComments
  .command('resolve')
  .description('Resolve a comment')
  .argument('<document>', 'Document UUID or link')
  .argument('<comment>', 'Comment UUID')
  .option('--json', 'Output the comment as JSON')
  .option('--quiet', 'Output only the comment UUID')
  .action((document: string, comment: string, options: OutputOptions) =>
    docsCommentsStatusCommand(document, comment, 'resolved', options),
  )

docsComments
  .command('reopen')
  .description('Reopen a resolved comment')
  .argument('<document>', 'Document UUID or link')
  .argument('<comment>', 'Comment UUID')
  .option('--json', 'Output the comment as JSON')
  .option('--quiet', 'Output only the comment UUID')
  .action((document: string, comment: string, options: OutputOptions) =>
    docsCommentsStatusCommand(document, comment, 'open', options),
  )

docsComments
  .command('delete')
  .description('Delete a comment with its replies and marks, or one reply with --message')
  .argument('<document>', 'Document UUID or link')
  .argument('<comment>', 'Comment UUID')
  .option('--message <uuid>', 'Delete only this reply')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the deleted UUID')
  .addHelpText(
    'after',
    "\nYour own comments and replies, or anyone's if you manage or own the document. Deleting a suggestion\n" +
      "withdraws it, as 'cirrux docs suggestions withdraw' does.",
  )
  .action(docsCommentsDeleteCommand)

const docsSuggestions = docs
  .command('suggestions')
  .description('Decide suggestions: accept and reject (editor role), or withdraw your own')
  .addHelpText(
    'after',
    "\nMake suggestions with --suggest on 'cirrux docs replace', 'insert', 'delete-text' and 'edit'.\n" +
      "List the open ones with 'cirrux docs read <document> --comments'; add --json for their UUIDs.",
  )

docsSuggestions
  .command('accept')
  .description('Accept a suggestion: make the change it suggests')
  .argument('<document>', 'Document UUID or link')
  .argument('<suggestion>', 'Suggestion UUID')
  .option('--json', 'Output the document after it as JSON')
  .option('--quiet', 'Output only the new revision')
  .action((document: string, suggestion: string, options: OutputOptions) =>
    docsSuggestionsDecideCommand(document, suggestion, 'accept', options),
  )

docsSuggestions
  .command('reject')
  .description('Reject a suggestion: leave the document as it was')
  .argument('<document>', 'Document UUID or link')
  .argument('<suggestion>', 'Suggestion UUID')
  .option('--json', 'Output the document after it as JSON')
  .option('--quiet', 'Output only the new revision')
  .action((document: string, suggestion: string, options: OutputOptions) =>
    docsSuggestionsDecideCommand(document, suggestion, 'reject', options),
  )

docsSuggestions
  .command('withdraw')
  .description('Take back a suggestion of yours, and delete it')
  .argument('<document>', 'Document UUID or link')
  .argument('<suggestion>', 'Suggestion UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the withdrawn UUID')
  .addHelpText('after', "\nYour own suggestions, or anyone's if you manage or own the document.")
  .action(docsSuggestionsWithdrawCommand)

docs
  .command('create')
  .description('Create an empty document')
  .option('--title <title>', 'Title (omit for an untitled document)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the new document UUID (for piping)')
  .addHelpText('after', '\nExample:\n  $ cirrux docs create --title "Launch plan"')
  .action(docsCreateCommand)

docs
  .command('rename')
  .description('Rename a document (needs the editor role)')
  .argument('<document>', 'Document UUID or link')
  .argument('<title>', 'New title; an empty string makes it untitled')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the document UUID (for piping)')
  .addHelpText('after', '\nExample:\n  $ cirrux docs rename <uuid> "Launch plan v2"')
  .action(docsRenameCommand)

docs
  .command('trash')
  .description('Move a document to Trash (needs the owner or manager role)')
  .argument('<document>', 'Document UUID or link')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the document UUID (for piping)')
  .addHelpText(
    'after',
    '\nA trashed document is deleted for good after 30 days. Undo with `cirrux docs restore`.\n' +
      '\nExample:\n  $ cirrux docs trash <uuid>',
  )
  .action(docsTrashCommand)

docs
  .command('restore')
  .description('Take a document out of Trash (needs the owner or manager role)')
  .argument('<document>', 'Document UUID or link')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the document UUID (for piping)')
  .addHelpText('after', '\nExample:\n  $ cirrux docs restore $(cirrux docs list --trashed --quiet | head -1)')
  .action(docsRestoreCommand)

const docsShare = docs
  .command('share')
  .description('Manage the public link anyone can read a document at without signing in')
  .addHelpText(
    'after',
    '\nReaders see the text as it is when they open the link, without comments or pending suggestions.',
  )

docsShare
  .command('create')
  .description('Create a public link for a document (owner or manager role, and a paid workspace)')
  .argument('<document>', 'Document UUID or link')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the public link URL (for piping)')
  .action(docsShareCreateCommand)

docsShare
  .command('get')
  .description('Show sharing settings (grants + public link) for a document')
  .argument('<document>', 'Document UUID or link')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the public link URL, if any (for piping)')
  .action(docsShareGetCommand)

docsShare
  .command('revoke')
  .description("Revoke a document's public link; creating another gives a new URL")
  .argument('<document>', 'Document UUID or link')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the document UUID (for piping)')
  .action(docsShareRevokeCommand)

const drive = program
  .command('drive')
  .description('Manage Drive folders and files')

drive
  .command('list')
  .description('List folders and files in a folder (or the root)')
  .argument('[folder-uuid]', 'Folder UUID to list (omit for the root)')
  .option('--limit <n>', 'Folders and files per page (default 250, max 1000)')
  .option('--cursor <cursor>', 'Pagination cursor from a previous page')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only folder/file UUIDs, one per line (for piping)')
  .action(driveListCommand)

drive
  .command('search')
  .description(
    'Search file and folder names and document titles, with the same operators as mail search: type:pdf, ' +
      'owner:me, is:shared, in:trash, after:/before:, larger:/smaller:, OR, -. An empty query lists a folder ' +
      '(or the top level)',
  )
  .argument('<query>', 'Search query (quote it when it has spaces)')
  .option('--folder <uuid>', 'Search this folder and everything under it')
  .option('--limit <n>', 'Items per page, 1-100 (default 25)')
  .option('--cursor <cursor>', 'Pagination cursor from a previous response')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only item UUIDs, one per line (for piping)')
  .action(driveSearchCommand)

drive
  .command('get')
  .description('Get metadata for a file')
  .argument('<uuid>', 'Drive file UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the file UUID (for piping)')
  .action(driveGetCommand)

drive
  .command('download')
  .description('Download a file (decrypts locally; writes raw bytes to stdout — pipe with `> out` or use --output)')
  .argument('<uuid>', 'Drive file UUID')
  .option('--output <path>', 'Write the decrypted file to this path (streamed; recommended for large files)')
  .option('--json', 'Output as JSON (base64url-encoded data)')
  .option('--quiet', 'Output only the base64url-encoded data (for piping)')
  .action(driveDownloadCommand)

drive
  .command('upload')
  .description('Upload a file (encrypts locally; 4000 GB max), or save an email attachment to Drive')
  .argument('[folder-uuid]', 'Destination folder UUID (omit to upload to the root)')
  .option('--file <path>', 'Path to the file to upload')
  .option('--attachment <uuid>', 'Save an email attachment instead of a local file (copied on the server)')
  .option('--name <name>', "Override the stored filename (defaults to the file's basename or the attachment's name)")
  .option('--content-type <type>', "MIME type (defaults to application/octet-stream, or the attachment's type)")
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the new file UUID (for piping)')
  .action(driveUploadCommand)

drive
  .command('replace')
  .description("Replace a file's contents in place, keeping its UUID (encrypts locally; 4000 GB max)")
  .argument('<uuid>', 'Drive file UUID')
  .requiredOption('--file <path>', 'Path to the replacement file')
  .option('--content-type <type>', 'Override the MIME type (defaults to keeping the existing one)')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the file UUID (for piping)')
  .action(driveReplaceCommand)

drive
  .command('trash')
  .description('Move a file to the trash (reversible, idempotent)')
  .argument('<uuid>', 'Drive file UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the file UUID (for piping)')
  .action(driveTrashCommand)

drive
  .command('delete')
  .description('Delete a file (idempotent)')
  .argument('<uuid>', 'Drive file UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the deleted file UUID (for piping)')
  .action(driveDeleteCommand)

drive
  .command('rename')
  .description('Rename a file')
  .argument('<uuid>', 'Drive file UUID')
  .argument('<new-name>', 'New filename')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the file UUID (for piping)')
  .action(driveRenameCommand)

drive
  .command('move')
  .description('Move a file into another folder (or to the root)')
  .argument('<uuid>', 'Drive file UUID')
  .option('--to <folder-uuid>', 'Destination folder UUID')
  .option('--root', 'Move the file to the root')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the file UUID (for piping)')
  .action(driveMoveCommand)

const driveFolder = drive
  .command('folder')
  .description('Manage Drive folders')

driveFolder
  .command('create')
  .description('Create a folder (at the root, or inside --parent)')
  .requiredOption('--name <name>', 'Folder name')
  .option('--parent <folder-uuid>', 'Parent folder UUID (omit to create at the root)')
  .option('--color <color>', 'Folder color')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the new folder UUID (for piping)')
  .action(driveFolderCreateCommand)

driveFolder
  .command('get')
  .description('Get metadata for a folder')
  .argument('<uuid>', 'Drive folder UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the folder UUID (for piping)')
  .action(driveFolderGetCommand)

driveFolder
  .command('rename')
  .description('Rename a folder')
  .argument('<uuid>', 'Drive folder UUID')
  .argument('<new-name>', 'New folder name')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the folder UUID (for piping)')
  .action(driveFolderRenameCommand)

driveFolder
  .command('move')
  .description('Move a folder under another folder (or to the root)')
  .argument('<uuid>', 'Drive folder UUID')
  .option('--to <folder-uuid>', 'Destination parent folder UUID')
  .option('--root', 'Move the folder to the root')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the folder UUID (for piping)')
  .action(driveFolderMoveCommand)

driveFolder
  .command('trash')
  .description('Move a folder to the trash (reversible, idempotent)')
  .argument('<uuid>', 'Drive folder UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the folder UUID (for piping)')
  .action(driveFolderTrashCommand)

driveFolder
  .command('delete')
  .description('Delete a folder (idempotent)')
  .argument('<uuid>', 'Drive folder UUID')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the deleted folder UUID (for piping)')
  .action(driveFolderDeleteCommand)

const driveShare = drive
  .command('share')
  .description('Manage public download links for files and folders')

driveShare
  .command('create')
  .description('Create a public download link for a file (or a folder with --folder)')
  .argument('<uuid>', 'Drive file or folder UUID')
  .option('--folder', 'Target a folder instead of a file')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the public link URL (for piping)')
  .action(driveShareCreateCommand)

driveShare
  .command('get')
  .description('Show sharing settings (grants + public link) for a file (or a folder with --folder)')
  .argument('<uuid>', 'Drive file or folder UUID')
  .option('--folder', 'Target a folder instead of a file')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the public link URL, if any (for piping)')
  .action(driveShareGetCommand)

driveShare
  .command('revoke')
  .description('Revoke the public link for a file (or a folder with --folder)')
  .argument('<uuid>', 'Drive file or folder UUID')
  .option('--folder', 'Target a folder instead of a file')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the resource UUID (for piping)')
  .action(driveShareRevokeCommand)

program
  .command('doctor')
  .description('Check the install, sign-in and coding agent setup')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only "ok" or "issues" (for piping)')
  .action(doctorCommand)

const skill = program
  .command('skill')
  .description('Agent skill that makes AI coding assistants fluent in this CLI')

skill
  .command('install')
  .description('Install the Cirrux skill and connect the coding agents on this machine (Claude Code, Codex)')
  .option('--project', 'Install into ./.agents/skills/cirrux/ (linked from ./.claude/skills/) instead of your home directory')
  .option('--force', 'Replace a skill the Cirrux CLI did not install')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the installed path (for piping)')
  .action(skillInstallCommand)

skill
  .command('uninstall')
  .description('Remove the Cirrux skill and its agent links (leaves skills it did not install alone)')
  .option('--project', 'Uninstall from the current directory instead of your home directory')
  .option('--json', 'Output as JSON')
  .option('--quiet', 'Output only the removed paths, one per line (for piping)')
  .action(skillUninstallCommand)

skill
  .command('print')
  .description('Print the bundled SKILL.md contents to stdout')
  .option('--json', 'Wrap the content in a JSON object')
  .option('--quiet', 'Alias for printing the raw content')
  .action(skillPrintCommand)

program.parse()

refreshSkillAfterUpgrade()

await checkForUpdate(CLI_VERSION)
