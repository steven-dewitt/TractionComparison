"""Write a small made-up workbook laid out like the tstdata sheet of Traction_Comparison.xlsm.

usage: python make_sample.py OUT.xlsx [--extra]
--extra adds a fifth test (90-20), to stand in for the workbook after new results were added.
The values are invented; they only exercise the page (layout, gaps, text, duplicates).
"""
import sys

import openpyxl

HEADERS = ['Test #', 'Grade', 'Base material', 'Impregnant 1', 'Impregnant 2', 'LSO#', 'Motor',
           'Brush Holder Type', 'Low Speed', 'Med Speed', 'High Speed', 'Low Avg Life', 'Med Avg Life',
           'High Avg Life', 'Low MBTB', 'Med MBTB', 'High MBTB', 'Low BTB Loc', 'Med BTB Loc', 'High BTB Loc',
           'Low Max Temp', 'Med Max Temp', 'High Max Temp', 'Low Max Temp Loc', 'Med Max Temp Loc',
           'High Max Temp Loc', 'Low HC Amp stability', 'Med HC Amp stability', 'High HC Amp stability',
           'Low Comm Appearance', 'Med Comm Appearance', 'High Comm Appearance', 'Coast Down Time',
           'Speed Weighted Avg', '500KW BB Width', 'General Comments']


def row(test, grade, base, imp1, imp2, lso, motor, life, temp, coast, swa, bb, comment):
    return [test, grade, base, imp1, imp2, lso, motor, 'Reaction', 25.1, 43.2, 63.3, *life, 0.4, 0.2, 0.1,
            '1-2', '3-4', '5-6', *temp, '6C', '6C', '6R', 0.5, 0.6, 0.7, 'even', 'even', 'even',
            coast, swa, bb, comment]


ROWS = [
    row('90-2', 'ZX100', 234, '42D', 'DT1', 9000002, 'GE752', (30000.4, 31000.6, 32000.2), (120, 80, 75), 350, 31500, 50.0, 'baseline'),
    row('90-10', 'AB200', 591, '31', 0, 9000010, 'GE752', (20000, 25000, 26000), (130, 90, 85), 300, 24000, 37.5, 'second'),
    row('90-3', 'MM300', 'QH1', '1D', None, 'L-5-1', 'EMD-D90', (15000, 'NA', 18000), ('NA', 'NA', 'NA'), ' ', 'NA', 0, 'emd'),
    row('90-10', 'AB200', 591, '31', 0, 9000011, 'GE752', (21000, 26000, 27000), (128, 88, 84), 310, 25000, 40.0, 'rerun'),
]


EXTRA = row('90-20', 'NEW500', 234, '42D', 'DT2', 9000020, 'GE752', (33000, 34000, 35000), (110, 70, 65), 360, 34000, 45.0, 'added later')


def main(out, extra=False):
    wb = openpyxl.Workbook()
    wb.active.title = 'Comparisons'
    ws = wb.create_sheet('tstdata')
    ws.append(HEADERS)
    ws.append(list(range(1, len(HEADERS) + 1)))  # the column-number row the VLOOKUPs use
    for r in ROWS + ([EXTRA] if extra else []):
        ws.append(r)
    wb.save(out)


if __name__ == '__main__':
    main(sys.argv[1], '--extra' in sys.argv[2:])
