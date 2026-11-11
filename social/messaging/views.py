from rest_framework import viewsets, mixins, serializers
from rest_framework.permissions import IsAuthenticated
from .models import Conversation, Message
from .serializers import ConversationSerializer, MessageSerializer
from django.db.models import OuterRef, Q, Subquery
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.db import transaction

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
        latest_message = Message.objects.filter(conversation_id=OuterRef('pk')).order_by('-sent_at', '-id')
        queryset = Conversation.objects.filter(Q(user1_id=caller_id) | Q(user2_id=caller_id)).annotate(
            latest_message_text=Subquery(latest_message.values('text')[:1]),
            latest_message_sent_at=Subquery(latest_message.values('sent_at')[:1]),
        )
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
        if convo is not None:
            try:
                convo = serializers.UUIDField().run_validation(convo)
            except serializers.ValidationError as exc:
                raise serializers.ValidationError({"conversation": exc.detail}) from exc
            queryset = queryset.filter(conversation=convo)
        return queryset

    @transaction.atomic
    def perform_create(self, serializer):
        msg = serializer.save(sender_id=self.request.user.id)
        convo = msg.conversation
        convo.save(update_fields=['updated_at'])

        group_name = f"chat_{msg.conversation.id}"
        event = {
            "type": "chat_message",
            "id": str(msg.id),
            "conversation_id": str(msg.conversation.id),
            "text": msg.text,
            "sender_id": str(msg.sender_id),
            "sent_at": msg.sent_at.isoformat(),
        }
        def broadcast():
            channel_layer = get_channel_layer()
            async_to_sync(channel_layer.group_send)(group_name, event)
        transaction.on_commit(broadcast)
