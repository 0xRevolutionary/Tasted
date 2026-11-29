
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.db.models import Q
from .models import Conversation, Message
from django.db import transaction
import json

class ChatConsumer(AsyncWebsocketConsumer):

    async def connect(self):
        user = self.scope.get("user")
        if not user or not user.is_authenticated:
            await self._reject(code=4401)
            return

        conversation_id = self.scope["url_route"]["kwargs"]["conversation_id"]
        is_allowed = await self.is_participant(conversation_id, user.id)
        if not is_allowed:
            await self._reject(code=4403)
            return

        group_name = f"chat_{conversation_id}"
        await self.channel_layer.group_add(group_name, self.channel_name)
        self.group_name = group_name
        await self.accept()

    async def _reject(self, code):
        # A WebSocket close code requires a completed handshake.
        await self.accept()
        await self.close(code=code)

    async def receive(self, text_data=None, bytes_data=None):
        if not hasattr(self, "group_name"):
            return

        if text_data is None:
            await self.send_error("Only Text messages are supported")
            return
        try:
            data = json.loads(text_data)
        except json.JSONDecodeError:
            await self.send_error("Invalid JSON format")
            return
        if not isinstance(data, dict):
            await self.send_error("Expected a JSON object")
            return
        message = data.get("message")
        if not isinstance(message, str):
            await self.send_error("Message must be a string")
            return
        try:
            message.encode('utf-8')
        except UnicodeEncodeError:
            await self.send_error("Message contains invalid characters")
            return
        if "\x00" in message:
            await self.send_error("Message contains null byte")
            return
        message = message.strip()
        if not message:
            await self.send_error("Message cannot be empty")
            return
        if len(message) > 1000:
            await self.send_error("Message exceeds 1000 characters")
            return
        conversation_id = self.scope["url_route"]["kwargs"]["conversation_id"]
        sender_id = self.scope.get("user").id
        msg = await self.save_message(conversation_id, sender_id, message)
        await self.channel_layer.group_send(
            self.group_name,
            {
                "type": "chat_message",
                "id":str(msg.id),
                "conversation_id": str(msg.conversation_id),
                "text": msg.text,
                "sender_id": str(msg.sender_id),
                "sent_at": msg.sent_at.isoformat(),
            }
        )

    async def send_error(self, message):
        await self.send(text_data=json.dumps({"type": "error", "detail": message,}))

    @database_sync_to_async
    def save_message(self, conversation_id, sender_id, message):
        with transaction.atomic():
            msg = Message.objects.create(
                conversation_id=conversation_id,
                sender_id=sender_id,
                text=message
            )
            Conversation.objects.filter(id=conversation_id).update(updated_at=msg.sent_at)
        return msg

    async def chat_message(self, event):
        await self.send(text_data=json.dumps({
            "type": "chat_message",
            "id": event["id"],
            "conversation_id": event["conversation_id"],
            "text": event["text"],
            "sender_id": event["sender_id"],
            "sent_at": event["sent_at"],
        }))

    async def disconnect(self, close_code):
        if hasattr(self, "group_name"):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    @database_sync_to_async
    def is_participant(self, conversation_id, user_id):
        return Conversation.objects.filter(Q(user1_id=user_id) | Q(user2_id=user_id),id=conversation_id).exists()
