from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Analyzed_Dataset


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['username', 'email',
                    'is_staff', 'is_active', 'date_joined']
    list_filter = ['is_staff', 'is_active', 'date_joined']
    search_fields = ['username', 'email']
    ordering = ['-date_joined']


@admin.register(Analyzed_Dataset)
class AnalyzedDatasetAdmin(admin.ModelAdmin):
    list_display = ['filename', 'user',
                    'created_at', 'get_rows', 'get_columns']
    list_filter = ['created_at', 'user']
    search_fields = ['filename', 'user__username', 'user__email']
    readonly_fields = ['id', 'created_at']
    date_hierarchy = 'created_at'

    fieldsets = (
        ('File Information', {
            'fields': ('id', 'user', 'filename', 'created_at')
        }),
        ('Analysis Results', {
            'fields': ('dataset_description', 'target_variable', 'key_insights', 'recommended_models')
        }),
        ('Metrics & EDA', {
            'fields': ('metrics', 'eda_results', 'visualizations'),
            'classes': ('collapse',)
        }),
    )

    def get_rows(self, obj):
        return obj.metrics.get('total_rows', 'N/A')
    get_rows.short_description = 'Rows'

    def get_columns(self, obj):
        return obj.metrics.get('total_columns', 'N/A')
    get_columns.short_description = 'Columns'
