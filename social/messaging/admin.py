from django.contrib import admin
from .models import Conversation, Message
# Register your models here.


class ConversationAdmin(admin.ModelAdmin):
    list_display = ('id', 'created_at', 'updated_at')
    search_fields = ('id',)
    list_filter = ('created_at', 'updated_at')

class MessageAdmin(admin.ModelAdmin):
    list_display = ('id', 'conversation', 'sender_id', 'sent_at', 'text')
    search_fields = ('id', 'conversation__id', 'sender_id', 'text')
    list_filter = ('sent_at',)

admin.site.register(Conversation, ConversationAdmin)
admin.site.register(Message, MessageAdmin)