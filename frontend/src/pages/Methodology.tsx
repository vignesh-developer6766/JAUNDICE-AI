import { Card } from '../components/ui'

export default function Methodology() {
  return <><div className="page-heading"><div className="eyebrow">RESEARCH REFERENCE</div><h1>Methodology</h1><p>Data, models and interpretation of results.</p></div>
    <div className="method-grid"><Card><h2>Individual classification</h2><p>The Indian Liver Patient Dataset contains ten features and a liver-patient label. After removing exact duplicates, 570 records were split into 456 training and 114 held-out records.</p>
      <p>Numeric features use median imputation and scaling. Gender is encoded as a category. SMOTENC runs within training folds.</p></Card>
      <Card><h2>Model evaluation</h2><p>Logistic regression, random forest and XGBoost were combined using weighted soft voting. Five-fold training validation used ROC-AUC. The holdout was evaluated at a 0.5 threshold.</p>
      <p>Results depend on this small, geographically limited dataset. External clinical validation is pending.</p></Card>
      <Card><h2>Explainability</h2><p>Permutation SHAP estimates each feature’s contribution to the ensemble’s positive-class probability. Contributions are relative to a training background and do not establish causation.</p></Card>
      <Card><h2>Population estimates</h2><p>WHO Global Health Estimates provide cirrhosis mortality by country, age and sex. These aggregate estimates are independent of the ILPD model and do not describe individual risk.</p></Card></div>
    <Card className="mt-4"><h2>References and limitations</h2><p>Ramana and Venkateswarlu, <a href="https://doi.org/10.24432/C5D02C">ILPD, UCI Machine Learning Repository</a>. WHO, <a href="https://www.who.int/data/global-health-estimates/">Global Health Estimates</a>.</p>
      <p>The conference paper review remains pending. This application is for research and education.</p></Card></>
}
