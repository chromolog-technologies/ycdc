@extends('admin.layout')

@section('title', 'Follow Our Journey')
@section('header_title', 'Follow Our Journey (Instagram)')

@section('content')
    <div class="card">
        <div class="card-header">
            <div>
                <h3 class="card-title">Instagram Journey Cards</h3>
                <p style="font-size: 0.85rem; color: var(--muted-charcoal); margin-top: 4px;">
                    Manage the Instagram image cards shown in the &ldquo;Follow Our Journey&rdquo; section on the home page.
                </p>
            </div>
            <a href="{{ route('admin.journey_posts.create') }}" class="btn btn-primary">Add Instagram Card</a>
        </div>

        @if($posts->count() > 0)
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 20px;">
                @foreach($posts as $post)
                    <div class="card" style="padding: 0; overflow: hidden; margin-bottom: 0; display: flex; flex-direction: column;">
                        <div style="position: relative; height: 180px; background: var(--silk-200);">
                            <img src="{{ $post->image_path }}" alt="{{ $post->alt ?: $post->title }}" style="width: 100%; height: 100%; object-fit: cover;">
                            <span class="badge" style="position: absolute; top: 10px; left: 10px; background: rgba(0,0,0,0.7); color: white;">
                                #{{ $post->sort_order }}
                            </span>
                            <span class="badge" style="position: absolute; top: 10px; right: 10px; background: {{ $post->active ? '#dcfce7' : '#fee2e2' }}; color: {{ $post->active ? '#15803d' : '#b91c1c' }};">
                                {{ $post->active ? 'Active' : 'Hidden' }}
                            </span>
                        </div>
                        <div style="padding: 16px; flex: 1; display: flex; flex-direction: column; justify-content: space-between; gap: 12px;">
                            <div>
                                <div style="font-weight: 600; color: var(--plum-900); font-size: 0.95rem;">{{ $post->title }}</div>
                                <a href="{{ $post->link_url }}" target="_blank" rel="noopener noreferrer" style="font-size: 0.78rem; color: var(--gold-600); word-break: break-all;">{{ $post->link_url }}</a>
                            </div>
                            <div style="display: flex; gap: 8px; justify-content: flex-end; border-top: 1px solid var(--silk-100); padding-top: 10px;">
                                <a href="{{ route('admin.journey_posts.edit', $post->id) }}" class="btn btn-outline btn-sm">Edit</a>
                                <form action="{{ route('admin.journey_posts.delete', $post->id) }}" method="POST" style="display: inline;" onsubmit="return confirm('Delete this Instagram card?')">
                                    @csrf
                                    @method('DELETE')
                                    <button type="submit" class="btn btn-danger btn-sm">Delete</button>
                                </form>
                            </div>
                        </div>
                    </div>
                @endforeach
            </div>
        @else
            <div style="text-align: center; padding: 40px; color: var(--muted-charcoal);">
                <p>No Instagram cards configured yet. Click &ldquo;Add Instagram Card&rdquo; to add one.</p>
            </div>
        @endif
    </div>
@endsection
