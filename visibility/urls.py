from django.urls import path
from . import views

urlpatterns = [
    path('', views.index, name='index'),
    path('api/eclipses/', views.eclipse_list, name='eclipse-list'),
]

