from django.shortcuts import render, redirect, get_object_or_404
from django.utils.translation import gettext_lazy as _
from .forms import PropertyForm, MediaFormSet
from .models import Property, PropertyMedia

def create_property(request):
    property = Property.objects.create()
    return redirect('edit_property', property_id=property.id)

def edit_property(request, property_id):
    property = get_object_or_404(Property, id=property_id)
    if request.method == 'POST':
        form = PropertyForm(request.POST, instance=property)
        formset = MediaFormSet(request.POST, request.FILES, queryset=property.media.all())
        if form.is_valid() and formset.is_valid():
            form.save()
            instances = formset.save(commit=False)
            for instance in instances:
                if not instance.property_id:
                    instance.property = property
                instance.uploaded_by_admin = True
                instance.save()
            for obj in formset.deleted_objects:
                obj.delete()
            return redirect('edit_property', property_id=property.id)
    else:
        form = PropertyForm(instance=property)
        formset = MediaFormSet(queryset=property.media.all())
    return render(request, 'admin/edit_property.html', {'form': form, 'formset': formset, 'property': property})

def publish_property(request, property_id):
    property = get_object_or_404(Property, id=property_id)
    if not property.media.filter(uploaded_by_admin=True).exists():
        return render(request, 'admin/edit_property.html', {'error': _('Cannot publish: Upload images/documents directly via admin.')})
    if property.media.filter(property__isnull=True).exists():
        return render(request, 'admin/edit_property.html', {'error': _('Property ID missing in media.')})
    if property.media.exclude(property=property).exists():
        return render(request, 'admin/edit_property.html', {'error': _('Media from other properties detected.')})
    property.status = 'published'
    property.save(update_fields=['status'])
    return redirect('property_detail', property_id=property.id)

def property_detail(request, property_id):
    property = get_object_or_404(Property, id=property_id, status='published')
    gallery = property.media.filter(media_type='image')
    documents = property.media.filter(media_type='document')
    context = {'property': property, 'gallery': gallery, 'documents': documents}
    return render(request, 'property_detail.html', context)