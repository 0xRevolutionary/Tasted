"""Messaging API tests for conversation privacy and message delivery hooks."""
import uuid
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

from django.urls import reverse
from rest_framework.test import APITestCase

from .models import Conversation, Message


class MessagingAPITests(APITestCase):
    def setUp(self):
        self.alice = SimpleNamespace(id=str(uuid.uuid4()), role="food_lover", is_authenticated=True)
        self.bob = SimpleNamespace(id=str(uuid.uuid4()), role="food_lover", is_authenticated=True)
        self.outsider = SimpleNamespace(id=str(uuid.uuid4()), role="food_lover", is_authenticated=True)
        first, second = sorted([uuid.UUID(self.alice.id), uuid.UUID(self.bob.id)])
        self.conversation = Conversation.objects.create(user1_id=first, user2_id=second)
        self.client.force_authenticate(self.alice)

    @patch("messaging.serializers.check_recipient_exists")
    def test_existing_conversation_is_reused_in_both_directions(self, check_recipient):
        for caller, recipient in ((self.alice, self.bob), (self.bob, self.alice)):
            self.client.force_authenticate(caller)
            response = self.client.post(reverse("conversation-list"),
                {"other_user_id": recipient.id}, format="json")
            self.assertEqual(response.status_code, 201)
            self.assertEqual(response.data["id"], str(self.conversation.id))
        self.assertEqual(Conversation.objects.count(), 1)
        check_recipient.assert_not_called()

    @patch("messaging.serializers.check_recipient_exists")
    def test_new_conversation_checks_recipient(self, check_recipient):
        response = self.client.post(reverse("conversation-list"),
            {"other_user_id": self.outsider.id}, format="json")
        self.assertEqual(response.status_code, 201)
        check_recipient.assert_called_once_with(uuid.UUID(self.outsider.id), "")
        conversation = Conversation.objects.get(pk=response.data["id"])
        self.assertEqual({str(conversation.user1_id), str(conversation.user2_id)},
                         {self.alice.id, self.outsider.id})

    def test_cannot_start_conversation_with_self(self):
        response = self.client.post(reverse("conversation-list"),
            {"other_user_id": self.alice.id}, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(Conversation.objects.count(), 1)

    def test_outsider_cannot_read_or_write_conversation(self):
        message = Message.objects.create(conversation=self.conversation, sender_id=self.alice.id, text="Private")
        self.client.force_authenticate(self.outsider)
        self.assertEqual(self.client.get(reverse("conversation-detail", args=[self.conversation.id])).status_code, 404)
        self.assertEqual(self.client.get(reverse("message-detail", args=[message.id])).status_code, 404)
        response = self.client.post(reverse("message-list"),
            {"conversation": str(self.conversation.id), "text": "Intrusion"}, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(Message.objects.count(), 1)

    @patch("messaging.views.get_channel_layer")
    def test_message_uses_authenticated_sender_and_broadcasts_after_commit(self, get_layer):
        layer = SimpleNamespace(group_send=AsyncMock())
        get_layer.return_value = layer
        with self.captureOnCommitCallbacks(execute=True):
            response = self.client.post(reverse("message-list"), {
                "conversation": str(self.conversation.id), "text": "Hello",
                "sender_id": self.outsider.id,
            }, format="json")
            self.assertEqual(response.status_code, 201)
            layer.group_send.assert_not_awaited()
        message = Message.objects.get()
        self.assertEqual(str(message.sender_id), self.alice.id)
        self.assertEqual(message.text, "Hello")
        layer.group_send.assert_awaited_once()
        group, event = layer.group_send.call_args.args
        self.assertEqual(group, f"chat_{self.conversation.id}")
        self.assertEqual(event["sender_id"], self.alice.id)
        self.assertEqual(event["text"], "Hello")
        self.assertEqual(event["id"], str(message.id))

    def test_invalid_message_content_is_rejected(self):
        for text in ("", "x" * 1001):
            with self.subTest(length=len(text)):
                response = self.client.post(reverse("message-list"),
                    {"conversation": str(self.conversation.id), "text": text}, format="json")
                self.assertEqual(response.status_code, 400)
        self.assertFalse(Message.objects.exists())

    def test_invalid_conversation_filter_returns_400(self):
        response = self.client.get(reverse("message-list"), {"conversation": "invalid"})
        self.assertEqual(response.status_code, 400)
