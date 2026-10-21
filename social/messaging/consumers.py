
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.db.models import Q
from .models import Conversation

class ChatConsumer(AsyncWebsocketConsumer):

    async def connect(self):
        user = self.scope.get("user")
        if not user or not user.is_authenticated:
            await self.close(code=4401) #  4401 is the WebSocket close code fr Unauthorized / Authentication Failed
            return

        conversation_id = self.scope["url_route"]["kwargs"]["conversation_id"]
        is_allowed = await self.is_participant(conversation_id, user.id)
        if not is_allowed:
            await self.close(code=4403) # 4403 represent Forbidden
            return

        self.group_name = f"chat_{conversation_id}"
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, "group_name"):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    @database_sync_to_async
    def is_participant(self, conversation_id, user_id):
        return Conversation.objects.filter(Q(user1_id=user_id) | Q(user2_id=user_id),id=conversation_id).exists()
