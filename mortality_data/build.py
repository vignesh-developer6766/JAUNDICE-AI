"""Convert WHO GHE workbooks to a normalized cirrhosis dataset."""
import csv
import hashlib
import json
import math
import re
from pathlib import Path

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[1] / 'data/mortality'
YEARS = [2000, 2010, 2015, 2019, 2020, 2021, 2022, 2023]
AGES = ['All ages', '0-4', '5-14', '15-29', '30-49', '50-59', '60-69', '70+']
SEX = {'Persons': 'Both sexes', 'Males': 'Male', 'Females': 'Female'}
CAUSE_CODE = 1230
FIELDS = ['year', 'country', 'iso3', 'age_group', 'sex', 'deaths', 'population',
          'crude_rate', 'age_standardized_rate']


def read_sheet(sheet):
    """Read country columns and the selected cause and population rows."""
    sheet.reset_dimensions()
    names, codes, populations, deaths = {}, {}, {}, {}
    for index, row in enumerate(sheet.iter_rows(max_row=650, max_col=210, values_only=True), 1):
        if index == 7:
            names = {i: v for i, v in enumerate(row) if i >= 7 and isinstance(v, str)}
        elif index == 8:
            codes = {i: v for i, v in enumerate(row) if i in names and isinstance(v, str)
                     and re.fullmatch(r'[A-Z]{3}', v)}
        elif row[0] in SEX and 'Population' in str(row[3]):
            populations[SEX[row[0]]] = row
        elif row[0] in SEX and row[1] == CAUSE_CODE:
            if 'Cirrhosis of the liver' not in row[:7]:
                raise ValueError('Unexpected GHE cause label')
            deaths[SEX[row[0]]] = row
    if len(codes) < 100 or set(deaths) != set(SEX.values()):
        raise ValueError(f'Incomplete WHO sheet: {sheet.title}')
    return names, codes, populations, deaths


def number(value):
    if isinstance(value, (int, float)) and math.isfinite(value) and value >= 0:
        return float(value)
    return None


def build():
    output = ROOT / 'processed'
    if output.exists() and any(output.iterdir()):
        raise FileExistsError('Inspect existing processed files before rebuilding')
    standard = load_workbook(ROOT / 'raw/age_standardized.xlsx', read_only=True, data_only=True)
    rates = {}
    try:
        for year in YEARS:
            _, codes, _, deaths = read_sheet(standard[f'ASDR {year}'])
            for sex, row in deaths.items():
                for i, code in codes.items():
                    rates[year, code, sex] = number(row[i])
    finally:
        standard.close()
    records, manifest = [], []
    for year in YEARS:
        path = ROOT / f'raw/deaths_{year}.xlsx'
        manifest.append({'file': path.name, 'sha256': hashlib.sha256(path.read_bytes()).hexdigest()})
        book = load_workbook(path, read_only=True, data_only=True)
        try:
            for age in AGES:
                names, codes, populations, deaths = read_sheet(book[age])
                if set(populations) != set(SEX.values()):
                    raise ValueError(f'Missing population rows for {year}, {age}')
                for sex, row in deaths.items():
                    for i, code in codes.items():
                        d, p = number(row[i]), number(populations[sex][i])
                        if d is None or p is None or p == 0:
                            continue
                        records.append([year, names[i], code, age, sex, d * 1000, p * 1000,
                                        d / p * 100000, rates.get((year, code, sex)) if age == 'All ages' else None])
        finally:
            book.close()
    standard_path = ROOT / 'raw/age_standardized.xlsx'
    manifest.append({'file': standard_path.name, 'sha256': hashlib.sha256(standard_path.read_bytes()).hexdigest()})
    output.mkdir(parents=True, exist_ok=True)
    with (output / 'cirrhosis.csv').open('w', newline='', encoding='utf-8') as file:
        writer = csv.writer(file)
        writer.writerow(FIELDS)
        writer.writerows(records)
    (output / 'manifest.json').write_text(json.dumps({'source': 'WHO GHE 2023', 'cause_code': CAUSE_CODE,
        'cause': 'Cirrhosis of the liver', 'years': YEARS, 'rows': len(records), 'files': manifest}, indent=2), encoding='utf-8')
    print(f'Wrote {len(records)} aggregate rows.')


if __name__ == '__main__':
    build()

