@extends('admin.layout')

@section('title', $archive ? 'Edit Result Archive' : 'Add Result Archive')
@section('header_title', $archive ? 'Edit Result Archive' : 'Add Result Archive')

@section('content')
    <div class="card" style="max-width: 820px; margin: 0 auto;">
        <div class="card-header">
            <h3 class="card-title">{{ $archive ? 'Edit: ' . $archive->badge : 'Create Result Archive Gallery' }}</h3>
            <a href="{{ route('admin.result_archives') }}" class="btn btn-outline btn-sm">Back to Result Archives</a>
        </div>

        <form action="{{ $archive ? route('admin.result_archives.update', $archive->id) : route('admin.result_archives.store') }}" method="POST" enctype="multipart/form-data">
            @csrf

            @if(!$archive)
                <div class="form-group">
                    <label class="form-label" for="id">Archive Key (Slug)</label>
                    <input type="text" name="id" id="id" class="form-control" placeholder="e.g. hair-restoration-archive" value="{{ old('id') }}" required>
                    @error('id')
                        <span style="color: red; font-size: 0.8rem; margin-top: 4px; display: block;">{{ $message }}</span>
                    @enderror
                </div>
            @endif

            <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 16px;">
                <div class="form-group">
                    <label class="form-label" for="badge">Section Badge Label</label>
                    <input type="text" name="badge" id="badge" class="form-control" placeholder="e.g. Hair Restoration Archive" value="{{ old('badge', $archive ? $archive->badge : '') }}" required>
                </div>
                <div class="form-group">
                    <label class="form-label" for="sort_order">Display Order</label>
                    <input type="number" name="sort_order" id="sort_order" class="form-control" value="{{ old('sort_order', $archive ? $archive->sort_order : 0) }}">
                </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                <div class="form-group">
                    <label class="form-label" for="title">Heading (First Part)</label>
                    <input type="text" name="title" id="title" class="form-control" placeholder="e.g. Hairline & Follicular" value="{{ old('title', $archive ? $archive->title : '') }}" required>
                </div>
                <div class="form-group">
                    <label class="form-label" for="title_highlight">Heading Highlight (Optional)</label>
                    <input type="text" name="title_highlight" id="title_highlight" class="form-control" placeholder="e.g. Outcomes" value="{{ old('title_highlight', $archive ? $archive->title_highlight : '') }}">
                </div>
            </div>

            <div class="form-group">
                <label class="form-label" for="description">Description / Analysis Summary</label>
                <textarea name="description" id="description" class="form-control" rows="3" placeholder="Brief summary or clinical analysis for this gallery...">{{ old('description', $archive ? $archive->description : '') }}</textarea>
            </div>

            <div class="form-group">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                    <label class="form-label" style="margin-bottom: 0;">Existing Images &amp; Analysis Captions</label>
                    <button type="button" class="btn btn-outline btn-sm" onclick="addArchiveRow()">+ Add Image Path</button>
                </div>

                <div id="archive-images-container" style="display: flex; flex-direction: column; gap: 10px;">
                    @foreach(($archive && is_array($archive->images) ? $archive->images : []) as $img)
                        @php
                            $path = is_array($img) ? ($img['path'] ?? $img['url'] ?? '') : $img;
                            $alt = is_array($img) ? ($img['alt'] ?? '') : '';
                            $caption = is_array($img) ? ($img['caption'] ?? '') : '';
                        @endphp
                        <div class="archive-img-row" style="display: grid; grid-template-columns: 56px 1fr 1fr auto; gap: 10px; align-items: center; border: 1px solid var(--silk-200); border-radius: 8px; padding: 10px; background: var(--silk-100);">
                            <img src="{{ $path }}" alt="" style="width: 56px; height: 56px; object-fit: cover; border-radius: 6px; border: 1px solid var(--silk-200); background: white;">
                            <div style="display: flex; flex-direction: column; gap: 6px;">
                                <input type="text" name="image_paths[]" class="form-control" value="{{ $path }}" placeholder="/hair_before.png" style="background: white; padding: 8px 10px; font-size: 0.85rem;">
                                <input type="text" name="image_alts[]" class="form-control" value="{{ $alt }}" placeholder="Alt text (optional)" style="background: white; padding: 8px 10px; font-size: 0.85rem;">
                            </div>
                            <textarea name="image_captions[]" class="form-control" rows="2" placeholder="Optional analysis / caption shown in lightbox" style="background: white; min-height: 68px; font-size: 0.85rem;">{{ $caption }}</textarea>
                            <button type="button" class="btn btn-danger btn-sm" onclick="this.closest('.archive-img-row').remove()">Remove</button>
                        </div>
                    @endforeach
                </div>
            </div>

            <div class="form-group">
                <label class="form-label" for="new_images">Upload New Photos (Multiple allowed)</label>
                <input type="file" name="new_images[]" id="new_images" class="form-control" accept="image/jpeg,image/png,image/webp" multiple>
                <p style="font-size: 0.75rem; color: var(--muted-charcoal); margin-top: 4px;">Supported: JPG, PNG, WebP (Max 2MB each). Newly uploaded images are appended to the gallery.</p>
            </div>

            <div class="form-group">
                <label class="checkbox-container">
                    <input type="checkbox" name="active" value="1" {{ old('active', $archive ? $archive->active : true) ? 'checked' : '' }}>
                    <span>Active (Visible on the Before &amp; After page)</span>
                </label>
            </div>

            <div style="border-top: 1px solid var(--silk-100); padding-top: 20px; display: flex; justify-content: flex-end; gap: 12px;">
                <a href="{{ route('admin.result_archives') }}" class="btn btn-outline">Cancel</a>
                <button type="submit" class="btn btn-primary">{{ $archive ? 'Save Changes' : 'Create Archive' }}</button>
            </div>
        </form>
    </div>
@endsection

@section('scripts')
<script>
    function addArchiveRow() {
        const container = document.getElementById('archive-images-container');
        const row = document.createElement('div');
        row.className = 'archive-img-row';
        row.style.cssText = 'display: grid; grid-template-columns: 56px 1fr 1fr auto; gap: 10px; align-items: center; border: 1px solid var(--silk-200); border-radius: 8px; padding: 10px; background: var(--silk-100);';
        row.innerHTML = `
            <div style="width: 56px; height: 56px; border-radius: 6px; border: 1px solid var(--silk-200); background: white; display: flex; align-items: center; justify-content: center; font-size: 0.7rem; color: var(--muted-charcoal);">IMG</div>
            <div style="display: flex; flex-direction: column; gap: 6px;">
                <input type="text" name="image_paths[]" class="form-control" placeholder="/path/to/image.jpg" style="background: white; padding: 8px 10px; font-size: 0.85rem;">
                <input type="text" name="image_alts[]" class="form-control" placeholder="Alt text (optional)" style="background: white; padding: 8px 10px; font-size: 0.85rem;">
            </div>
            <textarea name="image_captions[]" class="form-control" rows="2" placeholder="Optional analysis / caption shown in lightbox" style="background: white; min-height: 68px; font-size: 0.85rem;"></textarea>
            <button type="button" class="btn btn-danger btn-sm" onclick="this.closest('.archive-img-row').remove()">Remove</button>
        `;
        container.appendChild(row);
    }
</script>
@endsection
