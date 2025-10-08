# .claude Directory - Shas by Six

This directory contains development documentation and session notes for the Shas by Six project.

## Organization

### Current Documentation

**[CURRENT-STATE.md](./CURRENT-STATE.md)**
- Complete system overview and architecture
- Database schema and API documentation
- How to resume development
- **READ THIS FIRST** for understanding the project

**[resume.md](./resume.md)**
- Quick start guide for continuing work
- Recent changes summary
- Key commands and URLs
- Current status and next steps

### Session Notes

**[notes/](./notes/)**
- Work logs organized by date
- Detailed change documentation
- Session-specific findings and implementations

**Current Session:** `notes/session-2025-10-06/`
- WORK-LOG.md - All changes made
- DATABASE-CLEANUP.md - Duplicate removal details
- URL-RESTRUCTURE.md - Underscore URL pattern
- UI-IMPROVEMENTS.md - UX enhancements

### Archives

**[archive/](./archive/)**
- Historical session documentation
- Explored but not implemented designs
- Organized by date and topic

**Archives:**
- `archive/session-2025-10-03/` - October 3rd validation session
- `archive/design-exploration/` - Inline highlighting design (not implemented)

## Quick Reference

### For Continuing Work
1. Read [resume.md](./resume.md) for quick start
2. Check [CURRENT-STATE.md](./CURRENT-STATE.md) for full context
3. Review latest session notes in `notes/session-2025-10-06/`

### For New Sessions
1. Create new directory: `notes/session-YYYY-MM-DD/`
2. Document changes in a WORK-LOG.md
3. Update [resume.md](./resume.md) at end of session
4. Archive old resume if starting major new work

### For Historical Context
1. Check `archive/` for previous sessions
2. Read session work logs for specific changes
3. Review design explorations for ideas

## File Structure

```
.claude/
├── README.md                    # This file
├── CURRENT-STATE.md             # Complete system documentation
├── resume.md                    # Quick start for current session
├── settings.local.json          # Claude Code settings
├── notes/                       # Session work logs
│   └── session-2025-10-06/      # October 6th session
│       ├── WORK-LOG.md
│       ├── DATABASE-CLEANUP.md
│       ├── URL-RESTRUCTURE.md
│       └── UI-IMPROVEMENTS.md
└── archive/                     # Historical documents
    ├── session-2025-10-03/      # October 3rd validation
    │   ├── resume.md
    │   └── validation/
    └── design-exploration/      # Not implemented
        ├── design-requirements.md
        ├── component-changes.md
        ├── database-changes.md
        └── implementation-roadmap.md
```

## Document Purposes

| Document | Purpose | When to Read |
|----------|---------|--------------|
| CURRENT-STATE.md | Full system documentation | Starting work, understanding architecture |
| resume.md | Quick start guide | Every session start |
| notes/session-*/WORK-LOG.md | Detailed change history | Understanding specific changes |
| archive/* | Historical context | Researching past decisions |

## Best Practices

### During Development
- Document significant changes in session notes
- Keep resume.md updated with current state
- Use descriptive filenames for session-specific docs

### End of Session
- Update resume.md with summary
- Create clear next steps
- Archive old sessions if starting fresh

### Major Milestones
- Update CURRENT-STATE.md
- Archive completed phases
- Create new session directory for next phase

## Current Status

**Last Updated:** October 6, 2025
**System Status:** ✅ Stable, production-ready
**Known Issues:** None

See [resume.md](./resume.md) for details.

---

**Note:** This directory is for development documentation only.
User-facing documentation is in the project root README.md.
