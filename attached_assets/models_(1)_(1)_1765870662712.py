import uuid
from django.db import models

class Property(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255)
    description = models.TextField()
    status = models.CharField(max_length=20, choices=[('draft', 'Draft'), ('published', 'Published')], default='draft')

class PropertyMedia(models.Model):
    property = models.ForeignKey(Property, on_delete=models.CASCADE, related_name='media', null=False)  # NOT NULL enforced
    file = models.FileField(upload_to='properties/%Y/%m/%d/')
    media_type = models.CharField(max_length=20, choices=[('image', 'Image'), ('document', 'Document')], default='image')
    uploaded_by_admin = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['property', 'file']

    def save(self, *args, **kwargs):
        if self.pk:  # Prevent changing property on update
            original = PropertyMedia.objects.get(pk=self.pk)
            self.property = original.property
        super().save(*args, **kwargs)