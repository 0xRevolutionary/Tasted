import uuid
from django.db import models

# Create your models here.

class Conversation(models.Model):

    class Meta:
        ordering = ['-updated_at', '-created_at']
        constraints = [
            models.UniqueConstraint(fields=['user1_id', 'user2_id'], name='unique_conversation_pair'),
            models.CheckConstraint(condition=models.Q(user1_id__lt=models.F('user2_id')), name='user1_smaller_than_user2'),
        ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user1_id = models.UUIDField() 
    user2_id = models.UUIDField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

class Message(models.Model):
    class Meta:
        ordering = ['-sent_at']
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    conversation = models.ForeignKey(Conversation, related_name='messages', on_delete=models.CASCADE)
    sender_id = models.UUIDField()
    text = models.CharField(max_length=1000)
    sent_at = models.DateTimeField(auto_now_add=True)