@extends('admin.layout')

@section('title', 'Manage Inquiry #' . $lead->id)
@section('header_title', 'Lead Detail CRM')

@section('content')
    @php
        $waDigits = preg_replace('/\D+/', '', $lead->patient_phone);
        if (strlen($waDigits) === 10) $waDigits = '91' . $waDigits;
        $temp = $lead->temperature ?? 'Warm';
        $tempStyle = $temp === 'Hot'
            ? 'background:#fee2e2;color:#b91c1c;'
            : ($temp === 'Cold' ? 'background:#dbeafe;color:#1d4ed8;' : 'background:#fef3c7;color:#b45309;');
    @endphp
    <div style="display: grid; grid-template-columns: 3fr 2fr; gap: 30px; align-items: start;">
        
        <!-- Left Column: Lead details -->
        <div class="card">
            <div class="card-header">
                <div>
                    <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
                        <span class="badge" style="background-color: var(--silk-200); color: var(--charcoal);">{{ $lead->source ?? 'Website' }}</span>
                        <span class="badge" style="background-color: var(--plum-100); color: var(--plum-800);">{{ $lead->type }}</span>
                        <span class="badge" style="{{ $tempStyle }}">{{ $temp }}</span>
                    </div>
                    <h3 class="card-title" style="margin-top: 8px;">{{ $lead->patient_name }}</h3>
                    <p style="font-size: 0.8rem; color: var(--muted-charcoal);">
                        Lead ID: YCDC-{{ str_pad($lead->id, 6, '0', STR_PAD_LEFT) }} | Added {{ $lead->created_at->diffForHumans() }}
                        @if($lead->last_contacted_at)
                            | Last updated {{ $lead->last_contacted_at->diffForHumans() }}
                        @endif
                    </p>
                </div>
                <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                    <a href="tel:{{ $lead->patient_phone }}" class="btn btn-outline btn-sm">📞 Call</a>
                    <a href="https://wa.me/{{ $waDigits }}" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-sm">💬 WhatsApp</a>
                    <a href="{{ route('admin.leads') }}" class="btn btn-outline btn-sm">Back to CRM</a>
                </div>
            </div>

            <!-- Detail Grid -->
            <div class="details-grid" style="margin-bottom: 24px;">
                <div class="detail-item">
                    <span class="detail-label">Phone / WhatsApp</span>
                    <span class="detail-value" style="font-size: 1rem; font-weight: bold;">{{ $lead->patient_phone }}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Email Address</span>
                    <span class="detail-value">{{ $lead->patient_email ?: 'Not provided' }}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Clinic Branch</span>
                    <span class="detail-value">{{ $lead->branch }}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Assigned Staff</span>
                    <span class="detail-value">{{ $lead->assigned_to ?: 'Unassigned' }}</span>
                </div>
            </div>

            <div style="border-top: 1px solid var(--silk-100); padding-top: 20px;">
                <h4 style="font-family: 'Playfair Display', serif; color: var(--plum-900); font-size: 1.2rem; margin-bottom: 12px;">Enquiry Details</h4>
                <div class="details-grid">
                    @if($lead->service_requested)
                        <div class="detail-item">
                            <span class="detail-label">Treatment / Interest</span>
                            <span class="detail-value" style="color: var(--plum-800); font-weight: 600;">{{ $lead->service_requested }}</span>
                        </div>
                    @endif
                    @if($lead->concern_type)
                        <div class="detail-item">
                            <span class="detail-label">Concern Category</span>
                            <span class="detail-value">{{ $lead->concern_type }}</span>
                        </div>
                    @endif
                    @if($lead->preferred_date)
                        <div class="detail-item">
                            <span class="detail-label">Preferred Date</span>
                            <span class="detail-value">{{ $lead->preferred_date }}</span>
                        </div>
                    @endif
                    @if($lead->preferred_time)
                        <div class="detail-item">
                            <span class="detail-label">Preferred Time</span>
                            <span class="detail-value">{{ $lead->preferred_time }}</span>
                        </div>
                    @endif
                    @if($lead->doctor_requested)
                        <div class="detail-item">
                            <span class="detail-label">Doctor</span>
                            <span class="detail-value">{{ $lead->doctor_requested }}</span>
                        </div>
                    @endif
                </div>

                @if($lead->medical_history)
                    <div style="margin-top: 16px; background-color: var(--silk-100); padding: 16px; border-radius: 8px; border: 1px solid var(--silk-200);">
                        <span class="detail-label">Patient Notes / Message</span>
                        <p style="font-size: 0.95rem; font-style: italic; color: var(--charcoal); margin-top: 4px; white-space: pre-wrap;">{{ $lead->medical_history }}</p>
                    </div>
                @endif

                @if($lead->photo_attached)
                    <div style="margin-top: 24px;">
                        <span class="detail-label">Attached File / Snapshot</span>
                        <div style="margin-top: 8px; max-width: 320px; border-radius: 8px; overflow: hidden; border: 1px solid var(--silk-200); background-color: var(--silk-200);">
                            @if(Storage::disk('local')->exists(\App\Models\Lead::PHOTO_DIR . '/' . $lead->photo_attached))
                                <a href="{{ $lead->photoUrl() }}" target="_blank" rel="noopener noreferrer">
                                    <img src="{{ $lead->photoUrl() }}" alt="Lead Attachment" style="width: 100%; object-fit: contain;">
                                </a>
                            @else
                                <div style="padding: 20px; text-align: center; color: var(--muted-charcoal); font-size: 0.85rem;">
                                    Attachment: <strong>{{ $lead->photo_attached }}</strong>
                                </div>
                            @endif
                        </div>
                    </div>
                @endif
            </div>
        </div>

        <!-- Right Column: CRM Administration -->
        <div style="display: flex; flex-direction: column; gap: 24px;">
            <div class="card">
                <h4 style="font-family: 'Playfair Display', serif; color: var(--plum-900); font-size: 1.25rem; margin-bottom: 16px; border-bottom: 1px solid var(--silk-100); padding-bottom: 12px;">
                    CRM Status, Follow-up &amp; Call Remarks
                </h4>

                <form action="{{ route('admin.leads.crm', $lead->id) }}" method="POST">
                    @csrf
                    <div class="form-group">
                        <label class="form-label" for="source">Lead Source</label>
                        <select name="source" id="source" class="form-control">
                            @foreach(\App\Models\Lead::SOURCES as $src)
                                <option value="{{ $src }}" {{ ($lead->source ?? 'Website') === $src ? 'selected' : '' }}>{{ $src }}</option>
                            @endforeach
                        </select>
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="temperature">Temperature (Priority)</label>
                        <select name="temperature" id="temperature" class="form-control">
                            @foreach(\App\Models\Lead::TEMPERATURES as $t)
                                <option value="{{ $t }}" {{ ($lead->temperature ?? 'Warm') === $t ? 'selected' : '' }}>{{ $t }}</option>
                            @endforeach
                        </select>
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="status">Pipeline Status</label>
                        <select name="status" id="status" class="form-control">
                            @foreach(\App\Models\Lead::STATUSES as $st)
                                <option value="{{ $st }}" {{ $lead->status === $st ? 'selected' : '' }}>{{ $st }}</option>
                            @endforeach
                        </select>
                    </div>

                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                        <div class="form-group">
                            <label class="form-label" for="follow_up_date">Next Follow-up</label>
                            <input type="date" name="follow_up_date" id="follow_up_date" class="form-control" value="{{ old('follow_up_date', $lead->follow_up_date?->format('Y-m-d')) }}">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="assigned_to">Assigned To</label>
                            <input type="text" name="assigned_to" id="assigned_to" class="form-control" placeholder="Staff name" value="{{ old('assigned_to', $lead->assigned_to) }}">
                        </div>
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="notes">Call Remarks / Notes</label>
                        <textarea name="notes" id="notes" class="form-control" style="min-height: 140px;" placeholder="Add call remarks, WhatsApp discussion summary, appointment offered, objections, next steps...">{{ old('notes', $lead->notes) }}</textarea>
                    </div>

                    <button type="submit" class="btn btn-primary" style="width: 100%;">Save CRM Update</button>
                </form>
            </div>

            <!-- Danger Zone -->
            <div class="card" style="border-color: rgba(229, 62, 62, 0.2); background-color: rgba(229, 62, 62, 0.02);">
                <h4 style="color: #c53030; font-size: 0.9rem; font-weight: bold; text-transform: uppercase; margin-bottom: 12px;">Danger Zone</h4>
                <p style="font-size: 0.8rem; color: var(--muted-charcoal); margin-bottom: 14px;">Once deleted, this lead record cannot be restored.</p>
                <form action="{{ route('admin.leads.delete', $lead->id) }}" method="POST" onsubmit="return confirm('Permanently delete this inquiry from CRM records?')">
                    @csrf
                    @method('DELETE')
                    <button type="submit" class="btn btn-danger" style="width: 100%; justify-content: center;">Delete Lead</button>
                </form>
            </div>
        </div>

    </div>
@endsection
