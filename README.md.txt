# 🚦 AI-Based Traffic Risk Prediction and Analytics System

## 📌 Project Overview

The **AI-Based Traffic Risk Prediction and Analytics System** is a machine learning-based application designed to analyze road accident data and predict traffic risk levels.

The system uses historical traffic accident information and machine learning algorithms to classify traffic conditions into three categories: **Low Risk, Medium Risk, and High Risk**.

It provides an interactive dashboard to visualize traffic risk information and support better road safety analysis.

## 🎯 Objectives

- Predict traffic accident risk using Machine Learning.
- Analyze accident, injury, and death statistics.
- Identify important traffic risk factors.
- Provide interactive data visualization.
- Support better traffic safety planning and decision-making.

## 🛠️ Technologies Used

| Category | Technologies |
|---|---|
| Programming | Python |
| Machine Learning | Scikit-learn |
| Data Analysis | Pandas, NumPy |
| Visualization | Matplotlib |
| Backend | FastAPI |
| Frontend | HTML, CSS, JavaScript |
| Model Storage | Pickle |
| Development | VS Code, Jupyter Notebook |

## 🤖 Machine Learning Algorithms

- Random Forest
- Decision Tree
- Linear Regression

The models are used for traffic data analysis and prediction experiments.

## 📊 Input Parameters

The system considers the following parameters:

- Total Accidents
- Injuries
- Deaths
- Overspeeding
- Dangerous Driving
- Drunk Driving
- Driver Fatigue
- Infrastructure Issues

## ✨ Key Features

- Traffic risk prediction.
- Low, Medium, and High risk classification.
- Interactive dashboard.
- State-wise traffic risk analysis.
- Accident data analysis.
- Machine learning-based prediction.
- Visual representation of traffic statistics.

## 📂 Project Structure

```text
AI-Traffic-Risk-Prediction/
│
├── backend/
│   └── API and prediction files
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── model/
│   ├── traffic_risk_model.pkl
│   └── scaler.pkl
│
├── notebooks/
│   ├── data_exploration.ipynb
│   └── new.py
│
├── processed/
│   └── master_traffic_dataset.csv
│
└── README.md
```

## ⚙️ Installation and Execution

### 1. Clone the Repository

```bash
git clone https://github.com/anitha8132006/AI-Traffic-Risk-Prediction.git
```

### 2. Navigate to Project Folder

```bash
cd AI-Traffic-Risk-Prediction
```

### 3. Install Dependencies

```bash
pip install fastapi uvicorn pandas numpy scikit-learn matplotlib
```

### 4. Run Backend

Run the FastAPI application using your actual backend Python filename:

```bash
uvicorn main:app --reload
```

### 5. Run Frontend

```bash
python -m http.server 5500 --directory frontend
```

Open in your browser:

```text
http://localhost:5500
```

## 🔮 Future Enhancements

- Real-time traffic data integration.
- GPS-based accident risk prediction.
- Advanced deep learning models.
- Live traffic monitoring.
- Mobile application integration.

## 👩‍💻 Developed By

**Anitha G.**

## 📜 License

This project is developed for academic and educational purposes.
