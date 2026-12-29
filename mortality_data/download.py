"""Download WHO GHE source workbooks into the project raw directory."""
from urllib.request import urlopen

from .build import ROOT, YEARS

BASE = 'https://cdn.who.int/media/docs/default-source/gho-documents/global-health-estimates'
SPECIAL = 'deaths_bycountry_age_sex_2023_2026-10-01e7663d9c-6384-479a-bb37-b58b127e7288.xlsx'


def main():
    directory = ROOT / 'raw'
    directory.mkdir(parents=True, exist_ok=True)
    files = {f'deaths_{year}.xlsx': (SPECIAL if year == 2023 else f'deaths_bycountry_age_sex_{year}_2026-10-01.xlsx') for year in YEARS}
    files['age_standardized.xlsx'] = 'age-standardized-death-rates-2000-2023_bycountry_2026-10-01.xlsx'
    for local, remote in files.items():
        path = directory / local
        if path.exists():
            print(f'Keeping existing {local}')
            continue
        with urlopen(f'{BASE}/{remote}', timeout=90) as response:
            data = response.read()
        if not data.startswith(b'PK'):
            raise ValueError(f'Unexpected workbook response for {local}')
        with path.open('xb') as file:
            file.write(data)
        print(f'Downloaded {local}')


if __name__ == '__main__':
    main()
