# Order sheet cleanup (Google Apps Script)

A demo with made-up data, not client work.

![Before and after](docs/before-after.png)

The image is drawn by `make_image.py` from the output of the cleaning functions; it is not a Google Sheets screenshot.

Turns a messy "Orders" tab into three tabs without touching the original:

- **Clean**: tidy names and emails, one date format, numeric amounts
- **Problems**: duplicates, bad dates, emails and amounts, with the row number
- **Summary**: orders and total per month

Columns in "Orders": Order ID, Date, Customer, Email, Amount.
Dates: a date cell, YYYY-MM-DD, or DD/MM/YYYY text (day first).
Note: if Google Sheets has already turned what you typed into a date, the sheet's locale decides
its meaning. In a US-locale sheet `05/12/2026` is 12 May, not 5 December (so the image above,
which reads it as text, differs there). Set File > Settings > Locale to match your data first.

## Use
1. In a Google Sheet open Extensions, then Apps Script.
2. Paste `Code.gs`, save, and reload the sheet.
3. Choose **Order tools > Clean orders**.

## Test
`node test.js` checks the cleaning rules. The script was also run once in a real Google Sheet
on the sample rows, from the **Order tools** menu: 3 clean rows and 3 problems, as expected.
