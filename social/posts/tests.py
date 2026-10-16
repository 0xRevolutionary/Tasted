from rest_framework.test import APITestCase
from rest_framework import status
from rest_framework_simplejwt.tokens import AccessToken
from .models import Post, Comment, Like


class UnauthorizedAPITests(APITestCase):
    def setUp(self):
        self.user_id = '11111111-1111-1111-1111-111111111111'

    def test_create_post(self):
        response = self.client.post('/api/posts/',
                {'caption': 'test post',
                 'restaurant_id': "22222222-2222-2222-2222-222222222222",
                 'photo_url': 'http://example.com/photo.jpg'
                 },
                format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

class  UserAPITests(APITestCase):
    def setUp(self):
        self.user_id = '11111111-1111-1111-1111-111111111111'
        token = AccessToken()
        token['user_id'] = self.user_id
        token['role'] = "food_lover"
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

    def test_create_post(self):
        response = self.client.post('/api/posts/',
                {'caption': 'test post',
                 'restaurant_id': "22222222-2222-2222-2222-222222222222",
                 'photo_url': 'http://example.com/photo.jpg'
                 },
                format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_create_post_with_fake_user_id(self):
        response = self.client.post('/api/posts/',
                {'caption': 'test post',
                 'restaurant_id': "22222222-2222-2222-2222-222222222222",
                 'photo_url': 'http://example.com/photo.jpg',
                 'user_id': '33333333-3333-3333-3333-333333333333'
                 },
                format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['user_id'], self.user_id)

    def test_double_likes(self):
        post = Post.objects.create(
            user_id=self.user_id,
            restaurant_id="22222222-2222-2222-2222-222222222222",
            photo_url="http://example.com/photo.jpg",
            caption="existing post"
        )
        response = self.client.post('/api/likes/', {'post': post.id}, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        response = self.client.post('/api/likes/', {'post': post.id}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)        

class RestaurantAPITests(APITestCase):
    def setUp(self):
        self.user_id = '11111111-1111-1111-1111-111111111111'
        token = AccessToken()
        token['user_id'] = self.user_id
        token['role'] = "food_business"
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

    def test_create_post(self):
        response = self.client.post('/api/posts/',
                {'caption': 'test post',
                 'restaurant_id': "22222222-2222-2222-2222-222222222222",
                 'photo_url': 'http://example.com/photo.jpg',
                 },
                format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_create_post_rejects_rating(self):
        response = self.client.post('/api/posts/',
                {'caption': 'test post',
                 'restaurant_id': "22222222-2222-2222-2222-222222222222",
                 'photo_url': 'http://example.com/photo.jpg',
                 'rating': 5
                 },
                format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)