@extends('admin.layout')

@section('title', $post ? 'Edit Instagram Card' : 'Add Instagram Card')
@section('header_title', $post ? 'Edit Instagram Card' : 'Add Instagram Card')

@section('content')
    <div class="card" style="max-width: 700px; margin: 0 auto;">
        <div class="card-header">
            <h3 class="card-title">{{ $post ? 'Edit: ' . $post->title : 'Add New Instagram Journey Card' }}</h3>
            <a href="{{ route('admin.journey_posts') }}" class="btn btn-outline btn-sm">Back to Follow Our Journey</a>
        </div>

        <form action="{{ $post ? route('admin.journey_posts.update', $post->id) : route('admin.journey_posts.store') }}" method="POST" enctype="multipart/form-data">
            @csrf

            <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 16px;">
                <div class="form-group">
                    <label class="form-label" for="title">Card Title / Tooltip</label>
                    <input type="text" name="title" id="title" class="form-control" placeholder="e.g. Expert Clinical Consultation" value="{{ old('title', $post ? $post->title : '') }}" required>
                    @error('title')
                        <span style="color: red; font-size: 0.8rem; margin-top: 4px; display: block;">{{ $message }}</span>
                    @enderror
                </div>
                <div class="form-group">
                    <label class="form-label" for="sort_order">Display Order</label>
                    <input type="number" name="sort_order" id="sort_order" class="form-control" value="{{ old('sort_order', $post ? $post->sort_order : 0) }}">
                </div>
            </div>

            <div class="form-group">
                <label class="form-label" for="alt">Image Alt Text (Optional)</label>
                <input type="text" name="alt" id="alt" class="form-control" placeholder="e.g. YCDC Dermatologist in Consultation" value="{{ old('alt', $post ? $post->alt : '') }}">
            </div>

            <div class="form-group">
                <label class="form-label" for="link_url">Instagram Post / Profile URL</label>
                <input type="url" name="link_url" id="link_url" class="form-control" placeholder="https://www.instagram.com/ycdc_in/" value="{{ old('link_url', $post ? $post->link_url : 'https://www.instagram.com/ycdc_in/') }}">
                @error('link_url')
                    <span style="color: red; font-size: 0.8rem; margin-top: 4px; display: block;">{{ $message }}</span>
                @enderror
            </div>

            <div class="form-group">
                <label class="form-label" for="image">Image (Upload or Static Path)</label>
                @if($post && $post->image_path)
                    <div style="margin-bottom: 10px; display: flex; align-items: center; gap: 12px;">
                        <img src="{{ $post->image_path }}" alt="{{ $post->title }}" style="height: 80px; width: 80px; object-fit: cover; border-radius: 6px; border: 1px solid var(--silk-200);">
                        <span style="font-size: 0.8rem; color: var(--muted-charcoal);">Current image: {{ $post->image_path }}</span>
                    </div>
                @endif
                <input type="file" name="image" id="image" class="form-control" accept="image/jpeg,image/png,image/webp">
                <input type="text" name="image_path" class="form-control" style="margin-top: 8px;" placeholder="/journey_doc_office.jpg" value="{{ old('image_path', $post ? $post->image_path : '') }}">
                <p style="font-size: 0.75rem; color: var(--muted-charcoal); margin-top: 4px;">Supported: JPG, PNG, WebP (Max 2MB), or provide a static path above.</p>
                @error('image')
                    <span style="color: red; font-size: 0.8rem; margin-top: 4px; display: block;">{{ $message }}</span>
                @enderror
            </div>

            <div class="form-group">
                <label class="checkbox-container">
                    <input type="checkbox" name="active" value="1" {{ old('active', $post ? $post->active : true) ? 'checked' : '' }}>
                    <span>Active (Visible on the home page)</span>
                </label>
            </div>

            <div style="border-top: 1px solid var(--silk-100); padding-top: 20px; display: flex; justify-content: flex-end; gap: 12px;">
                <a href="{{ route('admin.journey_posts') }}" class="btn btn-outline">Cancel</a>
                <button type="submit" class="btn btn-primary">{{ $post ? 'Save Changes' : 'Add Card' }}</button>
            </div>
        </form>
    </div>
@endsection
