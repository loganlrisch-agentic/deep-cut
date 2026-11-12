import sys, csv
import openpyxl
wb = openpyxl.load_workbook(sys.argv[1], read_only=True)
w = csv.writer(open(sys.argv[2], 'w', newline='', encoding='utf-8'))
n = 0; hdr = None
for name in wb.sheetnames:
    ws = wb[name]
    for i, row in enumerate(ws.iter_rows(values_only=True)):
        if i == 0:
            if hdr is None: hdr = row; w.writerow(['week'] + ['' if c is None else c for c in row])
            continue
        w.writerow([name.replace('Week ', '')] + ['' if c is None else c for c in row]); n += 1
print(len(wb.sheetnames), 'weeks', n, 'rows', hdr)
