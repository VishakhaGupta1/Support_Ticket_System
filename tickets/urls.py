from django.urls import path
from . import views

urlpatterns = [
    path('tickets/', views.TicketListCreateView.as_view(), name='ticket-list-create'),
    path('tickets/<int:pk>/', views.update_ticket, name='update-ticket'),
    path('tickets/stats/', views.ticket_stats, name='ticket-stats'),
    path('tickets/classify/', views.classify_ticket, name='classify-ticket'),
]
