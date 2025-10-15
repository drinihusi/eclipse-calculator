from django.shortcuts import render
from django.http import JsonResponse
from pathlib import Path
import json


def index(request):
    return render(request, 'visibility/index.html')


def eclipse_list(request):
    data_path = Path(__file__).resolve().parent / 'data' / 'eclipses.geojson'
    try:
        with open(data_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
    except FileNotFoundError:
        data = {"type": "FeatureCollection", "features": []}
    return JsonResponse(data)

# Create your views here.
