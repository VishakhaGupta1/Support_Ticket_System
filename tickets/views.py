from django.db.models import Count, Avg, Q
from django.utils import timezone
from datetime import timedelta
from rest_framework import status, generics
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination
from .models import Ticket
from .serializers import (
    TicketSerializer, 
    TicketCreateSerializer, 
    TicketUpdateSerializer,
    ClassifySerializer,
    ClassificationResponseSerializer
)
from .services import LLMClassificationService


class TicketListCreateView(generics.ListCreateAPIView):
    """Handle GET (list) and POST (create) for tickets."""
    queryset = Ticket.objects.all()
    pagination_class = PageNumberPagination
    page_size = 20
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return TicketCreateSerializer
        return TicketSerializer
    
    def get_queryset(self):
        queryset = Ticket.objects.all()
        
        # Apply filters
        category = self.request.query_params.get('category')
        if category:
            queryset = queryset.filter(category=category)
        
        priority = self.request.query_params.get('priority')
        if priority:
            queryset = queryset.filter(priority=priority)
        
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | Q(description__icontains=search)
            )
        
        return queryset.order_by('-created_at')
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            ticket = serializer.save()
            response_serializer = TicketSerializer(ticket)
            return Response(response_serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PATCH'])
def update_ticket(request, pk):
    """Update a ticket (category, priority, status)."""
    try:
        ticket = Ticket.objects.get(pk=pk)
    except Ticket.DoesNotExist:
        return Response({'error': 'Ticket not found'}, status=status.HTTP_404_NOT_FOUND)
    
    serializer = TicketUpdateSerializer(ticket, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        response_serializer = TicketSerializer(ticket)
        return Response(response_serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def ticket_stats(request):
    """Return aggregated statistics about tickets."""
    # Total tickets
    total_tickets = Ticket.objects.count()
    
    # Open tickets
    open_tickets = Ticket.objects.filter(status='open').count()
    
    # Average tickets per day (last 30 days)
    thirty_days_ago = timezone.now() - timedelta(days=30)
    recent_tickets = Ticket.objects.filter(created_at__gte=thirty_days_ago)
    avg_tickets_per_day = recent_tickets.count() / 30.0
    
    # Priority breakdown
    priority_breakdown = Ticket.objects.values('priority').annotate(
        count=Count('id')
    ).order_by('priority')
    
    priority_dict = dict((item['priority'], item['count']) for item in priority_breakdown)
    
    # Category breakdown
    category_breakdown = Ticket.objects.values('category').annotate(
        count=Count('id')
    ).order_by('category')
    
    category_dict = dict((item['category'], item['count']) for item in category_breakdown)
    
    # Ensure all categories and priorities are present
    all_priorities = ['low', 'medium', 'high', 'critical']
    all_categories = ['billing', 'technical', 'account', 'general']
    
    for priority in all_priorities:
        if priority not in priority_dict:
            priority_dict[priority] = 0
    
    for category in all_categories:
        if category not in category_dict:
            category_dict[category] = 0
    
    return Response({
        'total_tickets': total_tickets,
        'open_tickets': open_tickets,
        'avg_tickets_per_day': round(avg_tickets_per_day, 1),
        'priority_breakdown': priority_dict,
        'category_breakdown': category_dict
    })


@api_view(['POST'])
def classify_ticket(request):
    """Classify a ticket description using LLM."""
    serializer = ClassifySerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    description = serializer.validated_data['description']
    llm_service = LLMClassificationService()
    
    classification = llm_service.classify_ticket(description)
    
    if classification:
        response_serializer = ClassificationResponseSerializer(classification)
        return Response(response_serializer.data)
    else:
        # Return default classification if LLM fails
        return Response({
            'suggested_category': 'general',
            'suggested_priority': 'medium'
        })
