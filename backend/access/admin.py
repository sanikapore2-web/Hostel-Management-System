from django.contrib import admin
from .models import AccessLog, RuleViolation

admin.site.register(AccessLog)
admin.site.register(RuleViolation)
