# Preprocessing and exploratory analysis

## Implemented

The pipeline in ml/src/preprocessing.py validates the UCI schema, removes exact duplicate rows and maps source target 1 to positive class 1 and source target 2 to class 0.

A stratified split with seed 42 produces 456 training rows and 114 held-out test rows. Split files are written under ml/data/processed. The source file remains unchanged.

The reusable imbalanced-learn pipeline fits median imputation and standard scaling on numeric training features. Gender is encoded as a binary category. SMOTENC preserves categorical values during oversampling and runs only during fitting. Use the complete pipeline inside five-fold stratified cross-validation so each fold fits its own transformations and sampler.

The test partition must remain untouched for model selection. No fitted production model has been saved.

## Exploratory plots

The eight PNG plots in ml/reports/eda describe the training partition only. They cover target, gender, age, missing values, numeric correlations, feature distributions, outliers and class comparisons. Outliers are shown for inspection and are not removed automatically.

## Reproduce

From the repository root with the project environment installed:

    .\.venv\Scripts\python.exe -m ml.src.eda
    .\.venv\Scripts\python.exe -m pytest ml/tests/test_preprocessing.py -q

The environment used Python 3.12.10. Direct dependencies are in ml/requirements.txt and the installed package snapshot is in ml/requirements-lock.txt.

## Limitations

The split seed and categorical-aware sampler are engineering choices. The paper's exact seed and sampler implementation remain unverified because the conference PDF is missing. Duplicate removal cannot establish whether different rows belong to the same person. EDA and resampling do not establish clinical validity.