from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone
import uuid


class User(AbstractUser):
    """
    Custom User model extending Django's AbstractUser.
    Each User will have many analyzed datasets.
    """

    # Fix reverse accessor clashes with auth.User
    groups = models.ManyToManyField(
        'auth.Group',
        verbose_name='groups',
        blank=True,
        help_text='The groups this user belongs to.',
        related_name='analysis_users',
        related_query_name='analysis_user',
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        verbose_name='user permissions',
        blank=True,
        help_text='Specific permissions for this user.',
        related_name='analysis_users',
        related_query_name='analysis_user',
    )

    class Meta:
        db_table = 'analysis_users'
        verbose_name = 'User'
        verbose_name_plural = 'Users'


class Analyzed_Dataset(models.Model):
    """
    Model to store each dataset analysis
    Stores all analysis results in JSON fields for flexibility
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='analyzed_datasets'
    )

    # File Information
    filename = models.CharField(
        max_length=255, db_index=True, default='', blank=True)
    created_at = models.DateTimeField(default=timezone.now, db_index=True)

    # AI-Generated Analysis (from Gemini)
    dataset_description = models.TextField(default='', blank=True)
    target_variable = models.JSONField(null=True, blank=True)
    column_descriptions = models.JSONField(default=dict, blank=True)
    key_insights = models.JSONField(default=list)
    recommended_models = models.JSONField(default=list)

    # Dataset Metrics and Results
    metrics = models.JSONField(default=dict)
    eda_results = models.JSONField(default=dict)
    visualizations = models.JSONField(default=dict)

    class Meta:
        db_table = 'analyzed_datasets'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', '-created_at']),
            models.Index(fields=['filename']),
        ]

    def __str__(self):
        return f"{self.filename} - {self.user.username} ({self.created_at.strftime('%Y-%m-%d %H:%M')})"
