@extends('admin.layout')

@section('title', $category ? 'Edit Care Category' : 'Add Care Category')
@section('header_title', $category ? 'Edit Care Category' : 'Add Care Category')

@section('content')
    <div class="card" style="max-width: 800px; margin: 0 auto;">
        <div class="card-header">
            <h3 class="card-title">{{ $category ? 'Edit: ' . $category->tab_label : 'Create Home Page Care Category' }}</h3>
            <a href="{{ route('admin.care_categories') }}" class="btn btn-outline btn-sm">Back to Care Categories</a>
        </div>

        <form action="{{ $category ? route('admin.care_categories.update', $category->id) : route('admin.care_categories.store') }}" method="POST" enctype="multipart/form-data">
            @csrf

            @if(!$category)
                <div class="form-group">
                    <label class="form-label" for="id">Category Key (Slug)</label>
                    <input type="text" name="id" id="id" class="form-control" placeholder="e.g. skin, hair, laser, aesthetics" value="{{ old('id') }}" required>
                    @error('id')
                        <span style="color: red; font-size: 0.8rem; margin-top: 4px; display: block;">{{ $message }}</span>
                    @enderror
                </div>
            @endif

            <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 16px;">
                <div class="form-group">
                    <label class="form-label" for="tab_label">Tab Label</label>
                    <input type="text" name="tab_label" id="tab_label" class="form-control" placeholder="e.g. Clinical Dermatology" value="{{ old('tab_label', $category ? $category->tab_label : '') }}" required>
                    @error('tab_label')
                        <span style="color: red; font-size: 0.8rem; margin-top: 4px; display: block;">{{ $message }}</span>
                    @enderror
                </div>
                <div class="form-group">
                    <label class="form-label" for="sort_order">Display Order</label>
                    <input type="number" name="sort_order" id="sort_order" class="form-control" value="{{ old('sort_order', $category ? $category->sort_order : 0) }}">
                </div>
            </div>

            <div class="form-group">
                <label class="form-label" for="protocol_title">Protocol Card Title</label>
                <input type="text" name="protocol_title" id="protocol_title" class="form-control" placeholder="e.g. Clinical Dermatology" value="{{ old('protocol_title', $category ? $category->protocol_title : '') }}" required>
            </div>

            <div class="form-group">
                <label class="form-label" for="protocol_desc">Protocol Card Description</label>
                <textarea name="protocol_desc" id="protocol_desc" class="form-control" rows="3" required>{{ old('protocol_desc', $category ? $category->protocol_desc : '') }}</textarea>
            </div>

            <div class="form-group">
                <label class="form-label" for="image">Protocol Image (Upload)</label>
                @if($category && $category->protocol_image)
                    <div style="margin-bottom: 10px; display: flex; align-items: center; gap: 12px;">
                        <img src="{{ $category->protocol_image }}" alt="{{ $category->protocol_title }}" style="height: 70px; width: 100px; object-fit: cover; border-radius: 6px; border: 1px solid var(--silk-200);">
                        <span style="font-size: 0.8rem; color: var(--muted-charcoal);">Current image: {{ $category->protocol_image }}</span>
                    </div>
                @endif
                <input type="file" name="image" id="image" class="form-control" accept="image/jpeg,image/png,image/webp">
                <p style="font-size: 0.75rem; color: var(--muted-charcoal); margin-top: 4px;">Optional. Upload JPG, PNG, or WebP (Max 2MB), or keep/enter a static path below.</p>
                <input type="text" name="protocol_image" class="form-control" style="margin-top: 8px;" placeholder="/skin_treatment_premium.png" value="{{ old('protocol_image', $category ? $category->protocol_image : '') }}">
            </div>

            <div class="form-group">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                    <label class="form-label" style="margin-bottom: 0;">Procedure Cards (Left List)</label>
                    <button type="button" class="btn btn-outline btn-sm" onclick="addCareItem()">+ Add Card</button>
                </div>

                @php
                    $items = old('item_titles') ? array_map(function($t, $i) {
                        return [
                            'title' => $t,
                            'desc' => old('item_descs')[$i] ?? '',
                            'serviceId' => old('item_service_ids')[$i] ?? '',
                        ];
                    }, old('item_titles'), array_keys(old('item_titles'))) : ($category && is_array($category->services) && count($category->services) > 0 ? $category->services : [['title' => '', 'desc' => '', 'serviceId' => '']]);
                @endphp

                <div id="care-items-container" style="display: flex; flex-direction: column; gap: 12px;">
                    @foreach($items as $item)
                        <div class="care-item-row" style="border: 1px solid var(--silk-200); border-radius: 8px; padding: 14px; background: var(--silk-100);">
                            <div style="display: grid; grid-template-columns: 2fr 1fr auto; gap: 10px; margin-bottom: 8px; align-items: center;">
                                <input type="text" name="item_titles[]" class="form-control" placeholder="Procedure Title" value="{{ $item['title'] ?? '' }}" style="background: white;">
                                <input type="text" name="item_service_ids[]" class="form-control" placeholder="Service Slug (optional)" value="{{ $item['serviceId'] ?? '' }}" style="background: white;">
                                <button type="button" class="btn btn-danger btn-sm" onclick="this.closest('.care-item-row').remove()">Remove</button>
                            </div>
                            <textarea name="item_descs[]" class="form-control" rows="2" placeholder="Short description shown on the home page card" style="background: white; min-height: 60px;">{{ $item['desc'] ?? '' }}</textarea>
                        </div>
                    @endforeach
                </div>
            </div>

            <div class="form-group">
                <label class="checkbox-container">
                    <input type="checkbox" name="active" value="1" {{ old('active', $category ? $category->active : true) ? 'checked' : '' }}>
                    <span>Active (Visible on the home page)</span>
                </label>
            </div>

            <div style="border-top: 1px solid var(--silk-100); padding-top: 20px; display: flex; justify-content: flex-end; gap: 12px;">
                <a href="{{ route('admin.care_categories') }}" class="btn btn-outline">Cancel</a>
                <button type="submit" class="btn btn-primary">{{ $category ? 'Save Changes' : 'Create Category' }}</button>
            </div>
        </form>
    </div>
@endsection

@section('scripts')
<script>
    function addCareItem() {
        const container = document.getElementById('care-items-container');
        const row = document.createElement('div');
        row.className = 'care-item-row';
        row.style.cssText = 'border: 1px solid var(--silk-200); border-radius: 8px; padding: 14px; background: var(--silk-100);';
        row.innerHTML = `
            <div style="display: grid; grid-template-columns: 2fr 1fr auto; gap: 10px; margin-bottom: 8px; align-items: center;">
                <input type="text" name="item_titles[]" class="form-control" placeholder="Procedure Title" style="background: white;">
                <input type="text" name="item_service_ids[]" class="form-control" placeholder="Service Slug (optional)" style="background: white;">
                <button type="button" class="btn btn-danger btn-sm" onclick="this.closest('.care-item-row').remove()">Remove</button>
            </div>
            <textarea name="item_descs[]" class="form-control" rows="2" placeholder="Short description shown on the home page card" style="background: white; min-height: 60px;"></textarea>
        `;
        container.appendChild(row);
    }
</script>
@endsection
