from django.db import models
from django.conf import settings


class Session(models.Model):
    """A bookable session created by a Creator."""

    CATEGORY_CHOICES = (
        ('meditation', 'Meditation'),
        ('yoga', 'Yoga'),
        ('breathwork', 'Breathwork'),
        ('healing', 'Healing'),
        ('coaching', 'Life Coaching'),
        ('astrology', 'Astrology'),
        ('tarot', 'Tarot Reading'),
        ('sound', 'Sound Therapy'),
        ('other', 'Other'),
    )

    STATUS_CHOICES = (
        ('active', 'Active'),
        ('inactive', 'Inactive'),
        ('cancelled', 'Cancelled'),
    )

    creator = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='created_sessions'
    )
    title = models.CharField(max_length=200)
    description = models.TextField()
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='meditation')
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    duration = models.PositiveIntegerField(help_text='Duration in minutes', default=60)
    date = models.DateField()
    time = models.TimeField()
    max_participants = models.PositiveIntegerField(default=10)
    image = models.URLField(max_length=500, blank=True, default='')
    location = models.CharField(max_length=300, blank=True, default='Online')
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='active')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'sessions'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} by {self.creator.username}"

    @property
    def booked_count(self):
        return self.bookings.filter(status__in=['confirmed', 'pending']).count()

    @property
    def available_spots(self):
        return max(0, self.max_participants - self.booked_count)
