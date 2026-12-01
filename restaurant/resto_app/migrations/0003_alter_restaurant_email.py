from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('resto_app', '0002_alter_restaurant_opening_hours'),
    ]

    operations = [
        migrations.AlterField(
            model_name='restaurant',
            name='email',
            field=models.EmailField(max_length=254, null=True),
        ),
    ]
