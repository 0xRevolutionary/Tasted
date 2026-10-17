from rest_framework import serializers
from .models import Conversation, Message
import uuid

class ConversationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Conversation
        fields = '__all__'
        read_only_fields = ['id', 'user1_id', 'user2_id', 'created_at', 'updated_at']

    other_user_id = serializers.UUIDField(write_only=True)

    def validate(self, attrs):
        caller_id = uuid.UUID(self.context['request'].user.id)
        other_id = attrs['other_user_id']
        if other_id == caller_id:
            raise serializers.ValidationError({"detail": ["You can't start a conversation with yourself"]})
        return attrs

    def create(self, validated_data):
        caller_id = uuid.UUID(self.context['request'].user.id)
        other_id = validated_data.pop('other_user_id')
        ids = sorted([caller_id, other_id])
        convo, created = Conversation.objects.get_or_create(user1_id=ids[0], user2_id=ids[1])
        return convo

class MessageSerializer(serializers.ModelSerializer):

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