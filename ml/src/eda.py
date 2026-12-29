"""Generate descriptive plots from the training partition only."""
import json
from pathlib import Path

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns

from .preprocessing import ROOT, NUMERIC, SEED, load_data, split_data


def main():
    data = load_data()
    x_train, x_test, y_train, y_test = split_data(data)
    train = x_train.assign(target=y_train)
    output = ROOT / 'ml/reports/eda'
    output.mkdir(parents=True, exist_ok=True)
    processed = ROOT / 'ml/data/processed'
    processed.mkdir(parents=True, exist_ok=True)
    train.to_csv(processed / 'train.csv', index=False)
    x_test.assign(target=y_test).to_csv(processed / 'test.csv', index=False)
    sns.set_theme(style='whitegrid')

    def save(name):
        plt.tight_layout()
        plt.savefig(output / f'{name}.png', dpi=150, bbox_inches='tight')
        plt.close()

    for column in ['target', 'gender']:
        plt.figure(figsize=(6, 4))
        sns.countplot(data=train, x=column)
        plt.title(f'Training partition: {column} distribution')
        save(f'{column}_distribution')
    plt.figure(figsize=(7, 4))
    sns.histplot(data=train, x='age', bins=15)
    plt.title('Training partition: age distribution')
    save('age_distribution')
    plt.figure(figsize=(9, 4))
    train[NUMERIC].isna().sum().plot.bar()
    plt.ylabel('Missing values')
    plt.title('Training partition: missing values')
    save('missing_values')
    plt.figure(figsize=(10, 8))
    sns.heatmap(train[NUMERIC + ['target']].corr(), cmap='vlag', center=0, vmin=-1, vmax=1)
    plt.title('Training partition: numeric correlations')
    save('correlation')
    train[NUMERIC].hist(bins=20, figsize=(12, 10))
    save('feature_distributions')
    fig, axes = plt.subplots(3, 3, figsize=(13, 10))
    for column, ax in zip(NUMERIC, axes.flat):
        sns.boxplot(data=train, y=column, ax=ax)
    fig.suptitle('Training partition: feature box plots')
    save('outlier_analysis')
    fig, axes = plt.subplots(3, 3, figsize=(13, 10))
    for column, ax in zip(NUMERIC, axes.flat):
        sns.boxplot(data=train, x='target', y=column, ax=ax)
    fig.suptitle('Training partition: class comparisons')
    save('class_comparison')
    summary = {'seed': SEED, 'unique_rows': len(data), 'training_rows': len(x_train),
               'test_rows': len(x_test), 'training_classes': y_train.value_counts().sort_index().to_dict(),
               'test_classes': y_test.value_counts().sort_index().to_dict(),
               'training_missing': train[NUMERIC].isna().sum().to_dict(),
               'positive_class': 'liver patient', 'eda_scope': 'training partition only',
               'sampler': 'SMOTENC, training folds only'}
    (output / 'preprocessing_summary.json').write_text(json.dumps(summary, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(summary, indent=2))


if __name__ == '__main__':
    main()
