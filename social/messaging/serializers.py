import uuid
from django.db.models import Q
from rest_framework import serializers
from .models import Conversation, Message

import json
import os
from urllib.parse import urlencode
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen
from rest_framework.exceptions import APIException

class UserServiceUnavailable(APIException):
    status_code = 503
    default_detail = "Could not verify the recipient. Please try again."
    default_code = "user_service_unavailable"

def check_recipient_exists(user_id, authorization):
    base_url = os.environ.get(
        "USER_SERVICE_URL",
        "http://user-management:8000",
    ).rstrip("/")
    query = urlencode({"user_id": str(user_id)})

    request = Request(
        f"{base_url}/api/user/getUserById?{query}",
        headers={
            "Authorization": authorization,
            "Accept": "application/json",
        },
    )
    try:
        with urlopen(request, timeout=3) as response:
            if response.status != 200:
                raise UserServiceUnavailable()
    except HTTPError as exc:
        with exc:
            try:
                body = json.load(exc)
            except (ValueError, UnicodeError):
                body = None
        if (exc.code == 400 and isinstance(body, dict) and body.get("err") == "user does not exist"):
            raise serializers.ValidationError({"other_user_id": "This user does not exist."}) from exc
        raise UserServiceUnavailable() from exc
    except (URLError, OSError) as exc:
        raise UserServiceUnavailable() from exc

class ConversationSerializer(serializers.ModelSerializer):
    latest_message = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = '__all__'
        read_only_fields = ['id', 'user1_id', 'user2_id', 'created_at', 'updated_at']

    other_user_id = serializers.UUIDField(write_only=True)

    def get_latest_message(self, conversation):
        # List/detail queries annotate both fields in one database query.
        if hasattr(conversation, 'latest_message_sent_at'):
            if conversation.latest_message_sent_at is None:
                return None
            return {
                'text': conversation.latest_message_text,
                'sent_at': serializers.DateTimeField().to_representation(conversation.latest_message_sent_at),
            }

        # The create endpoint can return an existing, unannotated conversation.
        message = conversation.messages.order_by('-sent_at', '-id').first()
        if message is None:
            return None
        return {
            'text': message.text,
            'sent_at': serializers.DateTimeField().to_representation(message.sent_at),
        }

    def validate(self, attrs):
        request = self.context['request']
        caller_id = uuid.UUID(self.context['request'].user.id)
        other_id = attrs['other_user_id']
        if other_id == caller_id:
            raise serializers.ValidationError({"detail": ["You can't start a conversation with yourself"]})
        user_id, user2_id = sorted([caller_id, other_id])
        conversation_exists = Conversation.objects.filter(
            user1_id=user_id,
            user2_id=user2_id
        ).exists()
        if not conversation_exists:
            check_recipient_exists(other_id, request.headers.get("Authorization", ""))
        return attrs

    def create(self, validated_data):
        caller_id = uuid.UUID(self.context['request'].user.id)
        other_id = validated_data.pop('other_user_id')
        ids = sorted([caller_id, other_id])
        convo, created = Conversation.objects.get_or_create(user1_id=ids[0], user2_id=ids[1])
        return convo

# shrink the queryset to only get the user conversation and not others
class OwnConversationField(serializers.PrimaryKeyRelatedField):
    def get_queryset(self):
        caller_id = self.context['request'].user.id
        return Conversation.objects.filter(Q(user1_id=caller_id) | Q(user2_id=caller_id))

class MessageSerializer(serializers.ModelSerializer):

    conversation = OwnConversationField()

    class Meta:
        model = Message
        fields= '__all__'
        read_only_fields = ['id', 'sender_id', 'sent_at']

    def validate(self, attrs):
        caller_id = uuid.UUID(self.context['request'].user.id)
        convo = attrs['conversation']
        if caller_id != convo.user1_id and caller_id != convo.user2_id:
            raise serializers.ValidationError({"conversation": ["Conversation Not Found"]})
        return attrs
