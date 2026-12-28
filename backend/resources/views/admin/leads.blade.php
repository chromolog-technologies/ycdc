@extends('admin.layout')

@section('title', 'Leads CRM')
@section('header_title', 'Patient Inquiries & Leads CRM')

@section('content')
    <!-- CRM Summary Cards -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 14px; margin-bottom: 24px;">
        <div class="card" style="margin-bottom: 0; padding: 16px;">
            <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: bold; color: var(--muted-charcoal);">Total Leads</span>
            <h3 style="font-size: 1.6rem; color: var(--plum-900); margin-top: 4px;">{{ $summary['total'] }}</h3>
        </div>
        <a href="{{ route('admin.leads', ['temperature' => 'Hot']) }}" class="card" style="margin-bottom: 0; padding: 16px; text-decoration: none; border-left: 4px solid #dc2626;">
            <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: bold; color: #b91c1c;">🔥 Hot Leads</span>
            <h3 style="font-size: 1.6rem; color: #dc2626; margin-top: 4px;">{{ $summary['hot'] }}</h3>
        </a>
        <a href="{{ route('admin.leads', ['temperature' => 'Warm']) }}" class="card" style="margin-bottom: 0; padding: 16px; text-decoration: none; border-left: 4px solid #d97706;">
            <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: bold; color: #b45309;">Warm Leads</span>
            <h3 style="font-size: 1.6rem; color: #d97706; margin-top: 4px;">{{ $summary['warm'] }}</h3>
        </a>
        <a href="{{ route('admin.leads', ['temperature' => 'Cold']) }}" class="card" style="margin-bottom: 0; padding: 16px; text-decoration: none; border-left: 4px solid #2563eb;">
            <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: bold; color: #1d4ed8;">Cold Leads</span>
            <h3 style="font-size: 1.6rem; color: #2563eb; margin-top: 4px;">{{ $summary['cold'] }}</h3>
        </a>
        <a href="{{ route('admin.leads', ['status' => 'Appointment Given']) }}" class="card" style="margin-bottom: 0; padding: 16px; text-decoration: none; border-left: 4px solid #16a34a;">
            <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: bold; color: #15803d;">Appointment Given</span>
            <h3 style="font-size: 1.6rem; color: #16a34a; margin-top: 4px;">{{ $summary['appointment_given'] }}</h3>
        </a>
        <a href="{{ route('admin.leads', ['follow_up' => 'due']) }}" class="card" style="margin-bottom: 0; padding: 16px; text-decoration: none; border-left: 4px solid #7c3aed;">
            <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: bold; color: #6d28d9;">Follow-up Due</span>
            <h3 style="font-size: 1.6rem; color: #7c3aed; margin-top: 4px;">{{ $summary['follow_up_due'] }}</h3>
        </a>
    </div>

    <div class="card">
        <div class="card-header" style="flex-wrap: wrap; gap: 12px;">
            <div>
                <h3 class="card-title">Patient Leads Directory</h3>
                <p style="font-size: 0.82rem; color: var(--muted-charcoal); margin-top: 2px;">Track Website, WhatsApp, Phone Call, Walk-in &amp; Instagram leads in one CRM.</p>
            </div>
            <a href="{{ route('admin.leads.create') }}" class="btn btn-primary">+ Add Lead (WhatsApp / Call)</a>
        </div>

        <!-- Filters bar -->
        <form action="{{ route('admin.leads') }}" method="GET" style="display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 20px;">
            <input type="text" name="q" value="{{ request('q') }}" placeholder="Search name, phone, remarks..." class="form-control" style="width: 240px; padding: 8px 12px; font-size: 0.85rem;">

            <select name="source" class="form-control" style="width: auto; padding: 8px 12px; font-size: 0.85rem;" onchange="this.form.submit()">
                <option value="">All Sources</option>
                @foreach(\App\Models\Lead::SOURCES as $src)
                    <option value="{{ $src }}" {{ request('source') === $src ? 'selected' : '' }}>{{ $src }}</option>
                @endforeach
            </select>

            <select name="temperature" class="form-control" style="width: auto; padding: 8px 12px; font-size: 0.85rem;" onchange="this.form.submit()">
                <option value="">All Temperatures</option>
                @foreach(\App\Models\Lead::TEMPERATURES as $temp)
                    <option value="{{ $temp }}" {{ request('temperature') === $temp ? 'selected' : '' }}>{{ $temp }}</option>
                @endforeach
            </select>

            <select name="status" class="form-control" style="width: auto; padding: 8px 12px; font-size: 0.85rem;" onchange="this.form.submit()">
                <option value="">All Statuses</option>
                @foreach(\App\Models\Lead::STATUSES as $st)
                    <option value="{{ $st }}" {{ request('status') === $st ? 'selected' : '' }}>{{ $st }}</option>
                @endforeach
            </select>

            <select name="type" class="form-control" style="width: auto; padding: 8px 12px; font-size: 0.85rem;" onchange="this.form.submit()">
                <option value="">All Inquiry Types</option>
                @foreach(\App\Models\Lead::TYPES as $type)
                    <option value="{{ $type }}" {{ request('type') === $type ? 'selected' : '' }}>{{ $type }}</option>
                @endforeach
            </select>

            <button type="submit" class="btn btn-outline btn-sm">Filter</button>
            @if(request()->hasAny(['type', 'status', 'source', 'temperature', 'q', 'follow_up']))
                <a href="{{ route('admin.leads') }}" class="btn btn-outline btn-sm">Clear</a>
            @endif
        </form>

        @if($leads->count() > 0)
            <div class="table-responsive">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Patient / Contact</th>
                            <th>Source</th>
                            <th>Temp</th>
                            <th>Status</th>
                            <th>Follow-up / Remarks</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach($leads as $lead)
                            @php
                                $temp = $lead->temperature ?? 'Warm';
                                $tempStyle = $temp === 'Hot'
                                    ? 'background:#fee2e2;color:#b91c1c;'
                                    : ($temp === 'Cold' ? 'background:#dbeafe;color:#1d4ed8;' : 'background:#fef3c7;color:#b45309;');
                                $waDigits = preg_replace('/\D+/', '', $lead->patient_phone);
                                if (strlen($waDigits) === 10) $waDigits = '91' . $waDigits;
                            @endphp
                            <tr>
                                <td style="white-space: nowrap;">
                                    <div style="font-weight: 500;">{{ $lead->created_at->format('M d, Y') }}</div>
                                    <div style="font-size: 0.72rem; color: var(--muted-charcoal);">{{ $lead->branch }}</div>
                                </td>
                                <td>
                                    <div style="font-weight: 600; color: var(--plum-900);">{{ $lead->patient_name }}</div>
                                    <div style="font-size: 0.8rem; color: var(--muted-charcoal);">{{ $lead->patient_phone }}</div>
                                    @if($lead->service_requested || $lead->concern_type)
                                        <div style="font-size: 0.75rem; color: var(--gold-600);">{{ $lead->service_requested ?: $lead->concern_type }}</div>
                                    @endif
                                </td>
                                <td>
                                    <span class="badge" style="background-color: var(--silk-200); color: var(--charcoal);">{{ $lead->source ?? 'Website' }}</span>
                                    <div style="font-size: 0.72rem; color: var(--muted-charcoal); margin-top: 3px;">{{ $lead->type }}</div>
                                </td>
                                <td>
                                    <span class="badge" style="{{ $tempStyle }}">{{ $temp }}</span>
                                </td>
                                <td>
                                    <span class="badge" style="background-color: #f3f4f6; color: #374151;">{{ $lead->status }}</span>
                                </td>
                                <td style="max-width: 220px;">
                                    @if($lead->follow_up_date)
                                        <div style="font-size: 0.75rem; font-weight: 600; color: #6d28d9; margin-bottom: 3px;">
                                            Follow-up: {{ $lead->follow_up_date->format('M d, Y') }}
                                        </div>
                                    @endif
                                    <div style="font-size: 0.78rem; color: var(--muted-charcoal); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                                        {{ $lead->notes ?: '—' }}
                                    </div>
                                </td>
                                <td>
                                    <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                                        <a href="{{ route('admin.leads.view', $lead->id) }}" class="btn btn-outline btn-sm">CRM</a>
                                        <a href="tel:{{ $lead->patient_phone }}" class="btn btn-outline btn-sm" title="Call">📞</a>
                                        <a href="https://wa.me/{{ $waDigits }}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm" title="WhatsApp">💬</a>
                                        <form action="{{ route('admin.leads.delete', $lead->id) }}" method="POST" style="display: inline;" onsubmit="return confirm('Are you sure you want to delete this lead from CRM?')">@csrf @method('DELETE')<button type="submit" class="btn btn-danger btn-sm">Delete</button></form>
                                    </div>
                                </td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        @else
            <div style="text-align: center; padding: 40px; color: var(--muted-charcoal);">
                <p>No patient leads matching the criteria were found.</p>
            </div>
        @endif
    </div>
@endsection
