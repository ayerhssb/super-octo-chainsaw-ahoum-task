from django.contrib.auth.models import AbstractUser
from django.db import models


class CustomUser(AbstractUser):
    """Extended user model with role and profile fields."""

    ROLE_CHOICES = (
        ('user', 'User'),
        ('creator', 'Creator'),
    )

    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='user')
    avatar = models.URLField(max_length=500, blank=True, default='')
    bio = models.TextField(max_length=500, blank=True, default='')
    github_id = models.CharField(max_length=100, blank=True, unique=True, null=True)
    github_username = models.CharField(max_length=150, blank=True, default='')

    class Meta:
        db_table = 'users'

    def __str__(self):
        return f"{self.username} ({self.role})"
