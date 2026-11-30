# Contributing to TallyOss

Thanks for your interest. This project is in its earliest stage, which means a few things are true at once:
there is a lot of room to shape it, very little is settled, and discussion is currently more useful than code.

## Before you write code

**Open an issue first.** For anything beyond a typo or a broken link, describe what you want to change and
why before you start. This is not bureaucracy — at this stage, two people can easily build the same thing
in incompatible ways, and a five-minute comment thread prevents a wasted weekend.

Good first contributions right now:

- Reviewing the scope and roadmap in the [README](README.md) and arguing with it
- Domain corrections from accountants, CAs, and bookkeepers
- Test cases for accounting edge cases, especially rounding, period close, and reversing entries
- Documentation of statutory requirements (GST return formats, TDS rates, HSN/SAC structure)

## Domain accuracy matters more than code style

This is accounting software. A bug here is not a cosmetic glitch; it is someone's books not tying, or a
return filed with the wrong numbers. If you are implementing something statutory, link to the authoritative
source — the relevant CGST/SGST rule, the GSTN return schema, the Income Tax Act section — in the pull
request description.

If you are not sure whether something is correct, say so in the pull request. "I think this is right but I
am not a CA" is far more useful than quiet confidence.

## Non-negotiable technical rules

These exist because violating them produces bugs that are very expensive to find later.

1. **Never represent money as a floating point number.** Use integers in the smallest currency unit
   (paise). `0.1 + 0.2 !== 0.3` in binary floating point, and in accounting that difference compounds
   until a trial balance does not tie.
2. **Never mutate a posted voucher.** Corrections are made with new reversing entries. The audit trail is
   append-only.
3. **Every voucher must balance.** Total debits must equal total credits, enforced at the point of posting,
   not in the UI layer.
4. **Keep I/O out of the domain core.** Database, filesystem, and network access belong in the persistence
   and application layers.

## Pull requests

- **One concern per pull request.** A PR that renames files *and* adds a feature *and* fixes a bug is hard
  to review and hard to revert.
- **Write a description that explains why**, not just what. The diff already shows what changed.
- **Include tests** for any behaviour change in the domain or reporting layers.
- **Link the issue** the PR addresses.
- Mark it as a draft if you want early feedback on an unfinished approach.

### Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add reversing entry support to journal vouchers
fix: correct rounding on inclusive-of-tax line items
docs: document the GSTR-3B field mapping
test: cover period-close with unposted vouchers
refactor: extract balance computation from the voucher repository
chore: add editorconfig
```

## Workflow

```bash
# Fork the repository on GitHub, then:
git clone https://github.com/<your-username>/TallyOss.git
cd TallyOss
git remote add upstream https://github.com/Harsh28kumar/TallyOss.git

# Start from an up-to-date main
git fetch upstream
git checkout -b feat/my-change upstream/main

# ... make changes, commit ...

git push -u origin feat/my-change
# Then open a pull request against Harsh28kumar/TallyOss:main
```

## Reporting bugs and requesting features

Use the issue templates. For bugs, the single most useful thing you can provide is the exact sequence of
entries that reproduces the problem, including amounts — accounting bugs are very often rounding or
ordering bugs that only appear with specific numbers.

## Questions

Open an issue with the question. There is no chat channel yet; keeping discussion in the issue tracker means
it is searchable later.
