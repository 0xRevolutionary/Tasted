from django.db import migrations, models


def deduplicate_follows(apps, schema_editor):
    """Keep the earliest follow row for every follower/following pair."""
    Follow = apps.get_model('app', 'Follow')
    User = apps.get_model('app', 'User')
    seen = set()
    for follow in Follow.objects.order_by('created_at', 'id').iterator():
        key = (follow.follower_id, follow.following_id)
        if key in seen:
            follow.delete()
        else:
            seen.add(key)

    # Keep the denormalised counter consistent with the deduplicated rows.
    for user in User.objects.all().iterator():
        actual = Follow.objects.filter(following_id=user.id).count()
        if user.follower_count != actual:
            User.objects.filter(pk=user.pk).update(follower_count=actual)


class Migration(migrations.Migration):

    dependencies = [
        ('app', '0003_alter_user_apikey'),
    ]

    operations = [
        migrations.RunPython(deduplicate_follows, migrations.RunPython.noop),
        migrations.AddConstraint(
            model_name='follow',
            constraint=models.UniqueConstraint(
                fields=('follower_id', 'following_id'),
                name='unique_follow_pair',
            ),
        ),
    ]
