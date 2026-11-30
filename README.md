# TallyOss

An open source, local-first double-entry accounting system for Indian businesses — built so that anyone can use, audit, and extend it.

> **Status: pre-alpha.** The project is being scoped. Nothing is usable yet. See the [roadmap](#roadmap) and
> open issues if you want to help shape it.

## Why

Small businesses in India run their books on proprietary desktop accounting software. That works, but it
leaves owners with:

- **Locked-in data.** Company files are a closed format. Getting your own ledgers out cleanly is hard.
- **Per-seat licensing.** Cost scales with the number of people who need access, not with value.
- **No programmable surface.** Automating entries, syncing a storefront, or wiring up custom reports means
  working around the product rather than with it.
- **No way to verify correctness.** You cannot read the code that computes your balance sheet.

TallyOss aims to provide the same core workflows with an open format, an open codebase, and a
library-first design that other tools can build on.

## Scope

### In scope

- **Double-entry bookkeeping.** Ledgers, account groups, and vouchers with enforced debit/credit balance.
- **An append-only audit trail.** Posted vouchers are immutable; corrections happen via reversing entries.
- **Keyboard-first data entry.** Fast voucher entry without reaching for a mouse. This is the single
  feature that makes existing tools fast, and it is easy to get wrong by defaulting to mouse-driven forms.
- **Core statutory reports.** Trial Balance, Profit & Loss, Balance Sheet, Day Book, Ledger statements.
- **Local-first storage.** Your books live in a file on your machine, in a documented, inspectable format.
- **Inventory.** Stock items, units of measure, and godowns/locations.
- **Indian tax compliance.** GST (GSTR-1, GSTR-3B), HSN/SAC codes, and TDS/TCS.

### Explicitly out of scope, for now

Deferred so the core can be built correctly first. Not rejected — just not milestone 1.

- Payroll (PF/ESI/gratuity)
- E-invoicing and e-Way Bill integration
- Multi-company consolidation and multi-currency reporting
- Mobile apps

## Design principles

1. **Money is never a float.** All amounts are integers in the smallest currency unit (paise). Binary
   floating point cannot represent `0.01`, and accounting software that uses it will eventually produce a
   trial balance that does not tie.
2. **The domain core has no I/O.** Account, voucher, and balance logic is a pure library with no database,
   filesystem, or network dependency. This keeps it fast to test and portable across a desktop app, a
   server, or a script.
3. **Posted vouchers are immutable.** Accounting systems need a defensible audit trail. Edits create new
   entries rather than mutating history.
4. **Correctness is tested, not asserted.** Double-entry invariants, rounding, and period-close behaviour
   are covered by tests. A balance sheet nobody can verify is worth very little.
5. **Open, documented storage format.** Exporting your own books should never require reverse engineering.

## Proposed architecture

```
tallyoss/
├── packages/
│   ├── core/       # Pure domain: groups, ledgers, vouchers, double-entry rules. Zero I/O.
│   ├── store/      # Persistence: SQLite schema, migrations, repositories.
│   └── reports/    # Trial Balance, P&L, Balance Sheet — derived from core.
└── apps/
    ├── desktop/    # Local-first desktop shell (keyboard-first voucher entry).
    └── web/        # Optional hosted/multi-user deployment.
```

**Proposed stack:** TypeScript across the board, with SQLite for local storage.

The reasoning: one language keeps the contributor pool wide and lets the same validated domain core run in
a desktop app, on a server, and in a CLI. SQLite gives a single-file, local-first company file that is
trivially backed up and inspectable with standard tools.

This is a proposal, not a decision. If the maintainer prefers another stack, the scope, principles, and
roadmap above still hold.

## Roadmap

| Milestone | Deliverable |
|-----------|-------------|
| **M0** | Project foundations: contribution guide, issue templates, CI, code style |
| **M1** | Ledger core: account groups, ledgers, vouchers, double-entry validation, Trial Balance |
| **M2** | Persistence: SQLite schema, migrations, company files, import/export |
| **M3** | Reports: Profit & Loss, Balance Sheet, Day Book, Ledger statements |
| **M4** | Desktop shell: keyboard-first voucher entry, account management |
| **M5** | Inventory: stock items, units of measure, godowns |
| **M6** | GST: HSN/SAC, tax ledgers, GSTR-1 and GSTR-3B returns |
| **M7** | TDS/TCS, payroll |

## Contributing

The project is at the stage where scoping discussions matter more than code. If you want to help:

1. Read [CONTRIBUTING.md](CONTRIBUTING.md).
2. Open an issue to discuss what you want to work on before writing a large patch.
3. Keep pull requests small and focused on one thing.

Domain expertise is as valuable as code here. If you are an accountant or a CA and something in this
README is wrong, please open an issue — that feedback is worth more than a feature.

## Trademark

"Tally" is a registered trademark of Tally Solutions Pvt. Ltd. This project is not affiliated with,
endorsed by, or derived from Tally Solutions or any of its products. It is an independent
implementation of standard double-entry accounting practice.

Project maintainers may want to consider a name that does not incorporate a third party's registered
trademark before the project gains wider distribution. See the discussion in the issue tracker.

## License

[MIT](LICENSE)
