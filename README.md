# BigQuery Release Notes Dashboard & Social Composer

A premium, cosmic-themed web application developed using **Python Flask** and vanilla **HTML, JavaScript, and CSS** that tracks, filters, and shares official Google Cloud BigQuery release updates.

---

## ✨ Key Features

*   **Granular Update Splitting**: Splits composite daily release notes into individual cards (e.g. dividing a "Feature" and a "Fix" released on the same day).
*   **Cosmic Dark Theme**: Built on custom HSL color properties, subtle radial gradients, and glassmorphic panels (`backdrop-filter: blur(12px)`).
*   **Type-Specific Status Lines**: Distinct status colors for update tags:
    *   🟢 **Features**
    *   🔵 **Announcements**
    *   🟣 **Fixes**
    *   🟠 **Deprecations**
*   **Search & Filters**: Fully interactive search bar with debounced input, type-based dropdown filtering, and chronological sorting (newest/oldest first).
*   **Social Composer Modal**: Select any individual update card to draft, preview, edit, validate character limits, and share directly to X (Twitter) using pre-formatted templates.

---

## 📂 Project Structure

```text
agy-cli-projects/
├── templates/
│   └── index.html      # Main Dashboard View (Semantic HTML5)
├── static/
│   ├── css/
│   │   └── style.css   # Color System, Glassmorphic Rules & Animations
│   └── js/
│       └── app.js      # Fetching API, Debounced Filtering, Social Composer Modal
├── app.py              # Flask server, Feed request parser & API Router
├── .gitignore          # standard python/flask workspace rules
└── README.md           # Project documentation
```

---

## 🛠️ Local Installation & Run Guide

### 1. Prerequisites
Ensure you have **Python 3.11+** installed.

### 2. Dependencies
Install the required packages using pip:
```bash
pip install flask requests
```

### 3. Run the Development Server
Navigate to the root directory and start the Flask app:
```bash
python app.py
```
*The server will start running locally at **`http://127.0.0.1:5000`**.*

---

## 🔌 API Documentation

### Fetch Release Notes JSON
*   **Endpoint**: `/api/release-notes`
*   **Method**: `GET`
*   **Description**: Retrieves the BigQuery XML Atom feed, splits updates by `<h3>` headings, cleans HTML formatting into plain text, and serves it as JSON.
*   **Sample Response**:
    ```json
    {
      "status": "success",
      "count": 30,
      "updates": [
        {
          "id": "June_17_2026_feature_0",
          "date": "June 17, 2026",
          "timestamp": "2026-06-17T00:00:00-07:00",
          "type": "Feature",
          "body_html": "<p>Autonomous embedding generation...</p>",
          "text_summary": "Autonomous embedding generation is GA..."
        }
      ]
    }
    ```

---

## 🐙 Version Control (GitHub)

The project is hosted on GitHub at:  
👉 **[https://github.com/CloudEngineer-Manik/antigravity-event-talks-app](https://github.com/CloudEngineer-Manik/antigravity-event-talks-app)**
