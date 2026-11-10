import uuid
from types import SimpleNamespace

from django.utils.dateparse import parse_datetime
from rest_framework.test import APITestCase

from .models import Conversation, Message


class ConversationPreviewTests(APITestCase):
    def setUp(self):
        self.caller_id = uuid.uuid4()
        self.client.force_authenticate(
            user=SimpleNamespace(id=str(self.caller_id), is_authenticated=True)
        )

    def conversation(self):
        first, second = sorted([self.caller_id, uuid.uuid4()])
        return Conversation.objects.create(user1_id=first, user2_id=second)

    def test_empty_conversation_has_no_preview(self):
        conversation = self.conversation()
        response = self.client.get(f'/api/social/conversations/{conversation.id}/')
        self.assertEqual(response.status_code, 200)
        self.assertIsNone(response.data['latest_message'])

    def test_preview_uses_the_latest_messages_text_and_timestamp(self):
        conversation = self.conversation()
        Message.objects.create(conversation=conversation, sender_id=self.caller_id, text='Older message')
        latest = Message.objects.create(conversation=conversation, sender_id=self.caller_id, text='Latest message')
        response = self.client.get(f'/api/social/conversations/{conversation.id}/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['latest_message']['text'], latest.text)
        self.assertEqual(parse_datetime(response.data['latest_message']['sent_at']), latest.sent_at)

    def test_list_does_not_query_each_conversations_messages_separately(self):
        for index in range(3):
            conversation = self.conversation()
            Message.objects.create(conversation=conversation, sender_id=self.caller_id, text=f'Message {index}')
        # One pagination count and one annotated list query, regardless of row count.
        with self.assertNumQueries(2):
            response = self.client.get('/api/social/conversations/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data['results']), 3)
        self.assertTrue(all(item['latest_message'] for item in response.data['results']))

    def test_starting_an_existing_conversation_also_returns_its_preview(self):
        conversation = self.conversation()
        other_id = conversation.user2_id if conversation.user1_id == self.caller_id else conversation.user1_id
        Message.objects.create(conversation=conversation, sender_id=self.caller_id, text='Existing conversation')
        response = self.client.post('/api/social/conversations/', {'other_user_id': str(other_id)}, format='json')
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data['latest_message']['text'], 'Existing conversation')
