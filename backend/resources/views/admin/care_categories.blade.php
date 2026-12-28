@extends('admin.layout')

@section('title', 'Care Categories')
@section('header_title', 'Structured Clinical & Aesthetic Care')

@section('content')
    <div class="card">
        <div class="card-header">
            <div>
                <h3 class="card-title">Home Page Care Categories</h3>
                <p style="font-size: 0.85rem; color: var(--muted-charcoal); margin-top: 4px;">
                    Manage the tabs, procedure cards, and protocol preview image shown in the &ldquo;Structured Clinical &amp; Aesthetic Care&rdquo; section on the home page.
                </p>
            </div>
            <a href="{{ route('admin.care_categories.create') }}" class="btn btn-primary">Add Care Category</a>
        </div>

        @if($categories->count() > 0)
            <div class="table-responsive">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Order</th>
                            <th>Category Tab</th>
                            <th>Protocol Card</th>
                            <th>Procedures</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach($categories as $cat)
                            <tr>
                                <td style="font-weight: 600;">{{ $cat->sort_order }}</td>
                                <td>
                                    <div style="font-weight: 600; color: var(--plum-900);">{{ $cat->tab_label }}</div>
                                    <div style="font-size: 0.75rem; color: var(--muted-charcoal);">Key: {{ $cat->id }}</div>
                                </td>
                                <td>
                                    <div style="display: flex; align-items: center; gap: 10px;">
                                        @if($cat->protocol_image)
                                            <img src="{{ $cat->protocol_image }}" alt="{{ $cat->protocol_title }}" style="width: 44px; height: 44px; border-radius: 6px; object-fit: cover; border: 1px solid var(--silk-200);">
                                        @endif
                                        <div>
                                            <div style="font-weight: 600;">{{ $cat->protocol_title }}</div>
                                            <div style="font-size: 0.78rem; color: var(--muted-charcoal); max-width: 260px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">{{ $cat->protocol_desc }}</div>
                                        </div>
                                    </div>
                                </td>
                                <td>{{ is_array($cat->services) ? count($cat->services) : 0 }} items</td>
                                <td>
                                    <span class="badge" style="background-color: {{ $cat->active ? 'rgba(0,128,0,0.1)' : 'rgba(0,0,0,0.05)' }}; color: {{ $cat->active ? 'green' : 'var(--muted-charcoal)' }};">
                                        {{ $cat->active ? 'Active' : 'Inactive' }}
                                    </span>
                                </td>
                                <td>
                                    <div style="display: flex; gap: 8px;">
                                        <a href="{{ route('admin.care_categories.edit', $cat->id) }}" class="btn btn-outline btn-sm">Edit</a>
                                        <form action="{{ route('admin.care_categories.delete', $cat->id) }}" method="POST" style="display: inline;" onsubmit="return confirm('Delete this care category?')">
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
                <p>No care categories configured yet. Click &ldquo;Add Care Category&rdquo; to create one.</p>
            </div>
        @endif
    </div>
@endsection
