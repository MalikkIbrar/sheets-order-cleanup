# Order sheet cleanup (Google Apps Script)

A demo with made-up data, not client work.

![Before and after](docs/before-after.png)

The image is drawn by `make_image.py` from the output of the cleaning functions; it is not a Google Sheets screenshot.

Turns a messy "Orders" tab into three tabs without touching the original:

- **Clean**: tidy names and emails, one date format, numeric amounts
- **Problems**: duplicates, bad dates, emails and amounts, with the row number
- **Summary**: orders and total per month

Columns in "Orders": Order ID, Date, Customer, Email, Amount.
Dates: a date cell, YYYY-MM-DD or DD/MM/YYYY (day first).

## Use
1. In a Google Sheet open Extensions, then Apps Script.
2. Paste `Code.gs`, save, and reload the sheet.
3. Choose **Order tools > Clean orders**.

## Test
`node test.js` checks the cleaning rules. The spreadsheet functions are not covered by it,
and the script has not yet been run inside a real Google Sheet.
