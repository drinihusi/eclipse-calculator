## Solar Eclipse Visibility Calculator (Django + D3.js)

An interactive web app that predicts whether a given location lies inside the path of totality of upcoming solar eclipses. The backend is built with Django (and a small REST endpoint) and the frontend visualization uses D3.js to render a world map with eclipse paths.

### Key Features
- Interactive world map (zoom/pan) rendered with D3 and `geoNaturalEarth1` projection.
- Sample eclipse paths provided as GeoJSON polygons.
- Client-side point-in-polygon test to check if a user-provided lat/lon is inside any path of totality.
- Clean Django setup with static assets served by Whitenoise for easy local use and simple deployments.

### Tech Stack
- Django 5
- Django REST Framework (for a simple JSON endpoint)
- Whitenoise (static files)
- D3.js 7 + TopoJSON client

---

## Quickstart

### Prerequisites
- Python 3.10+
- Windows PowerShell (this project was scaffolded on Windows; macOS/Linux commands are similar)

### Setup
```powershell
python -m venv .venv
.\.venv\Scripts\python -m ensurepip --upgrade
.\.venv\Scripts\python -m pip install --upgrade pip
.\.venv\Scripts\python -m pip install -r requirements.txt

# Run migrations and start the server
.\.venv\Scripts\python manage.py migrate
.\.venv\Scripts\python manage.py runserver
```

Open `http://127.0.0.1:8000/` in your browser.

---

## Using the App
1. Pan/zoom around the world map to explore.
2. Enter a latitude and longitude into the controls, then click "Check Visibility".
3. The app will report whether that point lies inside any loaded eclipse path polygons (i.e., inside the path of totality for those eclipses).

Tip: Try coordinates near North Africa or the Middle East for the 2027 eclipse sample, or the far North Atlantic for the 2026 sample.

---

## Project Structure
```
eclipse-calc/
├─ eclipse_calc/                 # Django project
│  ├─ settings.py                # Configured for templates/static + Whitenoise
│  └─ urls.py                    # Routes root to visibility app
├─ visibility/                   # Core app
│  ├─ templates/visibility/index.html   # D3.js front-end
│  ├─ data/eclipses.geojson      # Sample eclipse paths
│  ├─ urls.py                    # '/' and '/api/eclipses/' endpoints
│  └─ views.py                   # Renders page + serves GeoJSON
├─ static/
│  ├─ js/app.js                  # D3 map + controls
│  ├─ js/pointInPolygon.js       # Ray-casting point-in-polygon
│  └─ css/styles.css             # Basic styling
├─ manage.py
└─ requirements.txt
```

---

## Data Model and Assumptions
- The app ships with `visibility/data/eclipses.geojson`, a small demonstrative dataset of two upcoming total eclipses: 2026-08-12 and 2027-08-02.
- Each feature is a polygon approximating the path of totality. Real eclipse paths are much more complex and narrow; this simplified dataset allows for demonstration without external dependencies.
- The visibility check uses a standard ray-casting algorithm against the outer ring of each polygon. Holes and precise limb geometry are not modeled.

### Extending the Dataset
You can replace or augment `visibility/data/eclipses.geojson` with higher-resolution polygons or additional eclipses. The expected schema:
```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {"name": "<label>", "date": "YYYY-MM-DD"},
      "geometry": { "type": "Polygon" | "MultiPolygon", "coordinates": [...] }
    }
  ]
}
```

---

## Implementation Details

### Backend
- `visibility.views.index` renders the main page template.
- `visibility.views.eclipse_list` reads `visibility/data/eclipses.geojson` and returns it as JSON. If the file is missing, it returns an empty FeatureCollection.
- Static and template directories are configured in `eclipse_calc/settings.py`. Whitenoise is enabled via middleware and manifest storage.

### Frontend
- `static/js/app.js` loads the world basemap via `world-atlas` TopoJSON, draws country shapes, and overlays the eclipse polygons.
- The visibility calculator reads the user’s lat/lon and checks it against each eclipse polygon using `static/js/pointInPolygon.js`.
- A small marker is placed on the map at the queried location.

### Accuracy Notes
- This app uses a geographic projection and simplified polygons. It does not compute Besselian elements, local circumstances, or contact times.
- For educational and demonstration purposes. Do not use for safety-critical planning; always consult official sources.

---

## Developing

### Install dependencies
```powershell
.\.venv\Scripts\python -m pip install -r requirements.txt
```

### Run checks
```powershell
.\.venv\Scripts\python manage.py check
```

### Collect static (for production-like runs)
```powershell
.\.venv\Scripts\python manage.py collectstatic --noinput
```

---

## Deployment
For a simple container or platform deployment:

1. Set `DEBUG=False` and adjust `ALLOWED_HOSTS` in `eclipse_calc/settings.py`.
2. Run `python manage.py collectstatic` during build.
3. Serve via a WSGI server (e.g., Gunicorn) behind a reverse proxy. Whitenoise will serve static files directly from the app process.

Example environment variables:
```
DJANGO_SETTINGS_MODULE=eclipse_calc.settings
PYTHONUNBUFFERED=1
PORT=8000
```

---

## Limitations and Future Work
- Replace demo polygons with authoritative eclipse path shapefiles or polylines.
- Add partial eclipse visibility estimation (magnitude) outside totality.
- Time-aware map scrubber to visualize the path progression.
- Geocoding support (type a city name instead of coordinates).
- Client-side caching and better legends/annotations.

---

## License
MIT


