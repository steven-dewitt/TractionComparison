# Traction Rig Test Comparison

A browser version of `Traction_Comparison.xlsm`. It shows the same comparison as the
workbook's **Comparisons** sheet (test details, the five charts and the sortable test
list) without Excel, macros or any other software.

The workbook stays the place where test data lives. The page reads its `tstdata`
sheet directly, so you keep adding tests there exactly as before.

## Using it

1. Copy `Traction_Comparison.html` anywhere: your desktop, a shared drive, or an email
   attachment. It's a single file with no external libraries and needs no internet
   connection.
2. Double-click it. It opens in Chrome, Edge, Firefox or Safari (any recent version).
3. Click **Open data file…** (or drag the file onto the page) and choose
   `Traction_Comparison.xlsm`, or a CSV with the same columns as `tstdata`. The file is
   read inside the browser and **never uploaded anywhere**.
4. Pick tests:
   * Type a test number into a slot (*Test 1* to *Test 5*), or pick one from the
     drop-down suggestions, the same as the *Select Data* cells; or
   * Click a test in the **Test list** on the right to put it in the highlighted slot.
     Click it again to take it out.
   * **+ Add test** adds slots, up to 8 tests.
5. Sort the test list with the **TEST, GRADE, BASE MATERIAL, IMPREG 1, IMPREG 2, LSO**
   buttons. Click the same button again to reverse the order. The filter box narrows the
   list (for example `T959`, `42D` or `GE752`).
6. **Print / PDF** prints the comparison (landscape). **⬇ CSV** saves every recorded value
   for the selected tests.

The page remembers the data file and the selected tests on that computer, so next time
it opens ready to go. Click **Open data file…** again after adding tests to the workbook.
The selected tests are also kept in the page address (`…html#tests=19-24,19-30`), so a
bookmark reopens the same comparison.

## What it shows

| Workbook | Browser version |
|---|---|
| Grade, LSO No, Traction Motor, General Comments | *Test details* table. **All recorded values** expands to every `tstdata` column. |
| Average Incremental Brush Life | Same chart: Low / Mid / High Speed, Miles Per 1/8 Inch |
| Maximum Brush Temperature (GE Only) | Same chart, Temperature (°C). EMD tests show *n/a*. |
| 500 KW Black Band Width | Same chart, Amps (2 decimals) |
| Speed Weighted Average Brush Life | Same chart, Miles Per 1/8 Inch |
| Coast Down Time From High Speed | Same chart, Seconds |
| Sort macros (`SortByTest`, `SortByGrade`, …) | Sort buttons above the test list |

Each test keeps its own colour in every chart. Hover over a bar to see the test, grade
and value. Values that are blank or text in the workbook (`NA`, a space, `#N/A`) show as
*n/a* instead of a zero-height bar.

### Differences from the workbook

* **Low-speed brush life for Test 4 and Test 5.** In the workbook, the hidden *Control*
  sheet's cells `J5` and `K5` point at `W6` and `X6` (Test 3's mid- and high-speed life)
  instead of `V7` and `V8`. So the *Average Incremental Brush Life* chart shows the wrong
  low-speed bar for the 4th and 5th tests. The browser version uses each test's own value.
* **Duplicate test numbers.** `VLOOKUP` only ever finds the first row with a test number.
  If a number appears twice in `tstdata` (19-20 does today), the second run is listed as
  `19-20 (2)` so either can be compared, and a note says so.
* **Sorting** puts numbers in numeric order (`15-2, 15-3 … 15-10`), where Excel sorts
  them as text (`15-10 … 15-2`), and always lists blanks last.

## Developer notes

This repository is public, so `.gitignore` keeps workbooks and CSV exports out of it.
Don't commit real test data.

The end-to-end check runs the page in headless Chromium against a made-up workbook:

```bash
python tests/make_sample.py /tmp/sample.xlsx
```

```bash
node tests/check.cjs /tmp/sample.xlsx
```

It needs Python with `openpyxl`, and Node with `playwright`.
