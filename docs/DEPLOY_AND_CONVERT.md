# Deploy and Convert: Running Blade2React on Live Systems

This guide explains how to use the smart conversion pipeline on a live Laravel project, test it thoroughly, and feed learnings back into this repository for continuous improvement.

## Overview

The `deploy-and-convert` script automates the full workflow:
1. ✅ Checks for existing dependencies (skips redundant installs)
2. ✅ Validates the environment before conversion
3. ✅ Runs the blade2react converter with optional AI agent support
4. ✅ Documents learnings and issues for future reference
5. ✅ Creates comprehensive reports

## Quick Start

### 1. Dry Run (No Changes)

Always start with a dry run to see what would happen:

```bash
npm run deploy-and-convert -- /path/to/laravel-app --dry-run
```

This shows:
- What views would be converted
- How many have TODO items
- Which PHP files would be updated
- No files are modified

### 2. Full Conversion

Once you're confident, run the full pipeline:

```bash
npm run deploy-and-convert -- /path/to/laravel-app --document
```

### 3. With AI Agent (Auto-fix TODOs)

Have Claude, Copilot, or Codex automatically finish remaining TODOs:

```bash
npm run deploy-and-convert -- /path/to/laravel-app --write --agent claude --document
```

## Command Reference

```bash
npm run deploy-and-convert -- <path> [options]

Options:
  --dry-run              Show what would happen without making changes
  --agent <name>         Auto-finish TODOs: claude, copilot, codex, or grok
  --only <view>          Convert only one view or folder (e.g. --only admin.users)
  --document             Create a learnings document (enabled by default)
  --force                Allow uncommitted changes (not recommended)
  --help                 Show this help message
```

## Workflow Examples

### Example 1: Convert a Single Feature

Convert just the admin users pages to test the pipeline:

```bash
npm run deploy-and-convert -- /path/to/app --dry-run --only admin.users
npm run deploy-and-convert -- /path/to/app --only admin.users --document
```

### Example 2: Full App with Agent

Convert everything and have Claude finish TODOs:

```bash
npm run deploy-and-convert -- /path/to/app \
  --write \
  --agent claude \
  --limit 5 \
  --document
```

The `--limit 5` means Claude processes 5 pages at a time (avoid overwhelming the agent).

### Example 3: Incremental Conversion

Convert one folder, test it, then convert the next:

```bash
npm run deploy-and-convert -- /path/to/app --only admin --document
npm run deploy-and-convert -- /path/to/app --only invoices --document
npm run deploy-and-convert -- /path/to/app --only reports --document
```

## Understanding the Learnings Document

After each run, a `BLADE2REACT_LEARNINGS_<DATE>.md` file is created containing:

### Pipeline Steps Table
Shows every action taken and its outcome:
- Environment check results
- Dependencies installed or skipped
- Conversion results
- Issues encountered

### Key Learnings
Automatically recorded from the conversion:
- Number of Blade files found
- Conversion statistics
- Performance metrics
- Patterns that worked well

### Issues & Suggestions
Problems encountered with recommended solutions:
- Missing dependencies
- Uncommitted changes
- Build failures
- Parsing errors

## Feeding Learnings Back to the Repository

After running conversions on live systems, document what you learned:

### 1. Create a Learnings Entry

After each significant conversion, commit the learnings file to version control:

```bash
cd /path/to/laravel-app
git add BLADE2REACT_LEARNINGS_*.md
git commit -m "docs: blade2react learnings from Eldridge conversion"
```

### 2. Update the Repository

Copy important learnings back to this repo:

```bash
# Copy the learnings doc
cp /path/to/app/BLADE2REACT_LEARNINGS_*.md /home/codeslayer/Documents/ui/docs/learnings/

# Add to git
git add docs/learnings/
git commit -m "docs: add learnings from live Eldridge conversion"
```

### 3. Create a Learnings Index

Maintain `docs/learnings/INDEX.md` to track all conversions:

```markdown
# Blade2React Conversion Projects

## Eldridge (Dec 2026)
- **Status:** In progress
- **Views:** 45 Blade files
- **Issues:** 3 TODOs
- **Agent:** Claude
- **Result:** See BLADE2REACT_LEARNINGS_2026-12-08.md
```

## Troubleshooting

### "Uncommitted changes" error

The pipeline requires a clean git state (to allow rollback if needed):

```bash
# Option 1: Commit your changes
git add . && git commit -m "Work in progress"

# Option 2: Stash temporarily
git stash
npm run deploy-and-convert -- /path/to/app
git stash pop

# Option 3: Force if you really know what you're doing
npm run deploy-and-convert -- /path/to/app --force
```

### "React setup failed" error

The pipeline couldn't install Inertia or React:

```bash
# Manual fix
cd /path/to/app
composer require inertiajs/inertia-laravel tightenco/ziggy
npm install @inertiajs/react react react-dom ziggy-js
npm install -D @vitejs/plugin-react
```

### Conversion produces many TODOs

This is normal for real apps. TODOs appear when:
- Blade components can't be automatically mapped to React
- Complex PHP logic isn't converted
- Partials have missing context
- Custom helpers aren't recognized

**Solution:** Finish TODOs manually or use an AI agent:

```bash
npm run deploy-and-convert -- /path/to/app --agent claude --write
```

### Agent can't connect

Make sure you've authenticated with the agent:

```bash
# For Claude
claude auth login

# For Copilot in VS Code
# Just run the command inside VS Code's integrated terminal
```

## Best Practices

### 1. Start Small

Don't convert 100 views at once. Test with 5–10 first:

```bash
npm run deploy-and-convert -- /path/to/app --only admin --document
```

### 2. Test Each Step

After conversion, test the generated React pages:

```bash
cd /path/to/app
npm run build
npm run dev
# Visit each converted page and test forms, navigation, etc.
```

### 3. Review the Report

Always check `blade2react-report.md` after conversion:
- It lists all switched pages
- Shows PHP changes required
- Explains what manual work remains
- Provides setup instructions

### 4. Commit Frequently

After converting and testing each section:

```bash
git add resources/js/Pages resources/js/Layouts app/Http/Controllers app/Http/Requests
git commit -m "feat: convert admin.users to React"
```

### 5. Document Issues

If you encounter a pattern that's hard to convert, add a note to the learnings:

```markdown
## Issue: Complex Form Validation

Custom Blade validation using @error directives with PHP logic.
Solution: Use useForm hook and manually map error handling.
Example: PaymentForm.blade.php lines 45-67
```

## Integration with CI/CD

Add conversion checks to your GitHub Actions workflow:

```yaml
# .github/workflows/check-blade.yml
name: Check Blade Views

on: [push, pull_request]

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 22
      - run: npm install
      - run: npm run deploy-and-convert -- . --dry-run
```

This ensures new Blade views are always convertible.

## Monorepo Strategy

If you manage multiple Laravel apps:

```bash
# Create a scripts directory
mkdir -p scripts/conversions
cd scripts/conversions

# Log each conversion
npm run deploy-and-convert -- ~/projects/app1 --document
npm run deploy-and-convert -- ~/projects/app2 --document
npm run deploy-and-convert -- ~/projects/app3 --document

# Archive learnings
git add *.md
git commit -m "docs: conversions from Dec 2026"
```

## Performance Tuning

### Faster Builds

Skip tests during conversion:

```bash
# Temporarily
npm run deploy-and-convert -- /path/to/app --only admin

# Then build in separate step
cd /path/to/app && npm run build
```

### Large Apps

Convert in batches:

```bash
# Day 1: Admin
npm run deploy-and-convert -- /path/to/app --only admin --document

# Day 2: Reports
npm run deploy-and-convert -- /path/to/app --only reports --document

# Day 3: Everything else
npm run deploy-and-convert -- /path/to/app --document
```

## Collecting Metrics

Track conversions over time in `docs/learnings/METRICS.md`:

```markdown
# Blade2React Conversion Metrics

| Project | Date | Views | TODOs | With Agent | Time | Notes |
|---------|------|-------|-------|-----------|------|-------|
| Eldridge | Dec 8, 2026 | 45 | 12 | Claude | 2h | First full run |
| Eldridge | Dec 9, 2026 | 45 | 3 | - | 1.5h | Manual fixes |
```

Use this to improve estimation and agent configuration for future projects.

## Next Steps

1. Run your first dry run: `npm run deploy-and-convert -- /path --dry-run`
2. Review `blade2react-report.md` for detailed results
3. Test the converted pages in development
4. Create a learnings document with findings
5. Share learnings with the team
6. Update this repository with patterns that worked well
