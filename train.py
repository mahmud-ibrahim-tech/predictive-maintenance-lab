"""Train an interpretable model on generated data only; split by trajectory."""
import json, pathlib
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import roc_auc_score, average_precision_score, confusion_matrix, brier_score_loss
from sklearn.model_selection import GroupShuffleSplit

ROOT = pathlib.Path(__file__).parent
FEATURES = ["temperature_excess", "vibration", "current_excess", "temperature_trend", "vibration_trend"]
df = pd.read_csv(ROOT / "synthetic.csv")
train, test = next(GroupShuffleSplit(n_splits=1, test_size=.25, random_state=29).split(df, groups=df.run))
a, b = df.iloc[train], df.iloc[test]
assert not set(a.run) & set(b.run)
scaler = StandardScaler().fit(a[FEATURES])
model = LogisticRegression(max_iter=1000, random_state=29).fit(scaler.transform(a[FEATURES]), a.label)
p = model.predict_proba(scaler.transform(b[FEATURES]))[:, 1]
threshold = .35
tn, fp, fn, tp = confusion_matrix(b.label, p >= threshold, labels=[0, 1]).ravel()
metrics = {"roc_auc": round(float(roc_auc_score(b.label,p)),4), "average_precision": round(float(average_precision_score(b.label,p)),4), "brier": round(float(brier_score_loss(b.label,p)),4), "precision": round(float(tp/(tp+fp)),4) if tp+fp else 0, "recall":round(float(tp/(tp+fn)),4) if tp+fn else 0,"train_runs":int(a.run.nunique()),"test_runs":int(b.run.nunique()),"train_rows":len(a),"test_rows":len(b),"positive_rate":round(float(b.label.mean()),4),"confusion":{"tn":int(tn),"fp":int(fp),"fn":int(fn),"tp":int(tp)}}
result = {"version":"1.0", "horizon":15, "threshold":threshold, "features":FEATURES, "mean":scaler.mean_.tolist(),"scale":scaler.scale_.tolist(),"coefficients":model.coef_[0].tolist(),"intercept":float(model.intercept_[0]),"metrics":metrics,"notice":"Synthetic holdout only. No real-world validity or calibrated industrial failure probability."}
(ROOT / "docs" / "model.json").write_text(json.dumps(result, indent=2)+"\n")
print(json.dumps(metrics,indent=2))
