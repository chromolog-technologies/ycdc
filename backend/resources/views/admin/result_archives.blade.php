@extends('admin.layout')

@section('title', 'Result Archives')
@section('header_title', 'Before & After Outcome Archives')

@section('content')
    <div class="card">
        <div class="card-header">
            <div>
                <h3 class="card-title">Result Archive Galleries</h3>
                <p style="font-size: 0.85rem; color: var(--muted-charcoal); margin-top: 4px;">
                    Manage the outcome galleries on the Before &amp; After page (e.g. Hair Restoration Archive, Skin &amp; Trichology Evidence) and add new sections or analysis notes in the future.
                </p>
            </div>
            <a href="{{ route('admin.result_archives.create') }}" class="btn btn-primary">Add Archive Gallery</a>
        </div>

        @if($archives->count() > 0)
            <div class="table-responsive">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Order</th>
                            <th>Badge / Key</th>
                            <th>Heading</th>
                            <th>Photos</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach($archives as $archive)
                            <tr>
                                <td style="font-weight: 600;">{{ $archive->sort_order }}</td>
                                <td>
                                    <div style="font-weight: 600; color: var(--plum-900);">{{ $archive->badge }}</div>
                                    <div style="font-size: 0.75rem; color: var(--muted-charcoal);">Key: {{ $archive->id }}</div>
                                </td>
                                <td>
                                    <div style="font-weight: 600;">{{ $archive->title }} <span style="color: var(--gold-600);">{{ $archive->title_highlight }}</span></div>
                                    <div style="font-size: 0.78rem; color: var(--muted-charcoal); max-width: 300px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">{{ $archive->description }}</div>
                                </td>
                                <td>
                                    <div style="display: flex; align-items: center; gap: 4px;">
                                        @foreach(array_slice($archive->images ?? [], 0, 4) as $img)
                                            @php $src = is_array($img) ? ($img['path'] ?? $img['url'] ?? '') : $img; @endphp
                                            <img src="{{ $src }}" alt="" style="width: 32px; height: 32px; border-radius: 4px; object-fit: cover; border: 1px solid var(--silk-200);">
                                        @endforeach
                                        <span style="font-size: 0.8rem; margin-left: 6px; color: var(--muted-charcoal);">{{ count($archive->images ?? []) }} total</span>
                                    </div>
                                </td>
                                <td>
                                    <span class="badge" style="background-color: {{ $archive->active ? 'rgba(0,128,0,0.1)' : 'rgba(0,0,0,0.05)' }}; color: {{ $archive->active ? 'green' : 'var(--muted-charcoal)' }};">
                                        {{ $archive->active ? 'Active' : 'Inactive' }}
                                    </span>
                                </td>
                                <td>
                                    <div style="display: flex; gap: 8px;">
                                        <a href="{{ route('admin.result_archives.edit', $archive->id) }}" class="btn btn-outline btn-sm">Edit</a>
                                        <form action="{{ route('admin.result_archives.delete', $archive->id) }}" method="POST" style="display: inline;" onsubmit="return confirm('Delete this result archive gallery?')">
                                            @csrf
                                            @method('DELETE')
                                            <button type="submit" class="btn btn-danger btn-sm">Delete</button>
                                        </form>
                                    </div>
                                </td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        @else
            <div style="text-align: center; padding: 40px; color: var(--muted-charcoal);">
                <p>No result archives configured yet. Click &ldquo;Add Archive Gallery&rdquo; to create one.</p>
            </div>
        @endif
    </div>
@endsection
