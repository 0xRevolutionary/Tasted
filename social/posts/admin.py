from django.contrib import admin
from .models import Post, Like, Comment

class PostAdmin(admin.ModelAdmin):
    list_display = ['id', 'user_id', 'restaurant_id', 'post_type', 'rating', 'created_at']
    list_filter = ['post_type']
    search_fields = ['caption']

admin.site.register(Post, PostAdmin)
admin.site.register(Comment)
admin.site.register(Like)