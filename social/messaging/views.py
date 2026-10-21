from rest_framework import viewsets, mixins
from rest_framework.permissions import IsAuthenticated
from .models import Conversation, Message
from .serializers import ConversationSerializer, MessageSerializer
from django.db.models import Q

class ConversationViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet
):
    permission_classes = [IsAuthenticated]
    queryset = Conversation.objects.all()
    serializer_class = ConversationSerializer

    def get_queryset(self):
        caller_id = self.request.user.id
        queryset = Conversation.objects.filter(Q(user1_id=caller_id) | Q(user2_id=caller_id))
        return queryset

class MessageViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet
):
    permission_classes = [IsAuthenticated]
    queryset = Message.objects.all()
    serializer_class = MessageSerializer

    def get_queryset(self):
        caller_id = self.request.user.id
        queryset = Message.objects.filter(Q(conversation__user1_id=caller_id) | Q(conversation__user2_id=caller_id))
        convo = self.request.query_params.get('conversation')
        if convo:
            queryset = queryset.filter(conversation=convo)
        return queryset

    def perform_create(self, serializer):
        msg = serializer.save(sender_id=self.request.user.id)
        convo = msg.conversation
        convo.save(update_fields=['updated_at'])