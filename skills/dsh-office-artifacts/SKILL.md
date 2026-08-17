---
name: dsh-office-artifacts
description: Create, repair, transform, or verify XLSX, DOCX, PPTX, and PDF deliverables with format-specific checks and source-traceable content. Use when asked to produce or modify office documents, spreadsheets, presentations, or PDFs.
whenToUse: The requested result is a binary office artifact that must open correctly and preserve formulas, layout, or document semantics.
metadata:
  author: dsh-portable-skill-pack
  version: 0.1.0
---

# DSH Office Artifacts

Treat an office file as a deliverable, not just text in a container. Preserve
the source data, formatting intent, and verification evidence needed to trust
the result.

## Intake

Identify the required output format, target reader, source files, template,
required sections or sheets, data freshness, style constraints, and how the
recipient will open or consume the artifact.

Never overwrite an original unless the user explicitly requests it. Write a
new output path by default and preserve source files unchanged.

## General Procedure

1. Inspect the available source files and installed tools before selecting a
   library or command. Use established project tooling where available.
2. Extract or model content as structured data before laying it out. Keep
   source references for claims, calculations, and externally supplied data.
3. Create or modify the artifact with a format-aware tool. Avoid editing OOXML
   archives through raw string replacement except for a narrowly understood,
   tested repair.
4. Validate the saved output by reopening it with a parser or native-capable
   library. Render or open it visually when layout, pagination, charts, or
   slides matter.
5. Report the output path, source inputs, checks performed, known limitations,
   and anything that needs human review.

## XLSX Rules

- Preserve formulas as formulas; do not replace them with displayed values
  unless explicitly requested.
- Use cells for data, formulas, and labels. Do not paste tables as images.
- Keep dates as dates and numbers as numeric values with suitable formats.
- Check formulas, sheet names, named ranges, filters, frozen panes, and chart
  references after reopening the workbook.
- Flag formula recalculation limits when the available library cannot evaluate
  formulas. Use a compatible spreadsheet engine for final recalculation when
  required.

## DOCX Rules

- Use document styles for headings, body copy, lists, tables, headers, and
  footers instead of manual visual spacing.
- Preserve heading hierarchy, link targets, lists, table semantics, citations,
  and page-break intent.
- Reopen the document and inspect representative pages after rendering when
  pagination, images, or tables are important.

## PPTX Rules

- Start from the provided template when one exists. Preserve theme, masters,
  layout names, and speaker-note requirements.
- Keep each slide focused on one message. Check text overflow, contrast,
  image crops, chart labels, and reading order after rendering.
- Do not claim exported animations, fonts, video, or embedded media work
  unless validated in a compatible presentation viewer.

## PDF Rules

- Determine whether the task is text extraction, form filling, merging,
  splitting, annotation, conversion, or new document generation before
  modifying files.
- Keep original PDFs intact. Confirm output page count, page order, text
  extraction or OCR quality, links, form values, and redactions as applicable.
- A visual black rectangle is not a verified redaction. Confirm that sensitive
  underlying text and metadata are removed before claiming redaction.

## Completion Criteria

The output must exist at the stated path, reopen without parser errors, and
meet the requested content requirements. For layout-sensitive work, report
whether a rendered visual inspection was completed. Clearly distinguish
validated facts from items that require the recipient's native application.
