from django import forms
from django.forms import modelformset_factory
from .models import Property, PropertyMedia

class PropertyForm(forms.ModelForm):
    class Meta:
        model = Property
        fields = ['title', 'description']  # Remove URL/JSON; handle via formset

MediaFormSet = modelformset_factory(
    PropertyMedia,
    fields=('file', 'media_type'),
    extra=1,
    can_delete=True
)