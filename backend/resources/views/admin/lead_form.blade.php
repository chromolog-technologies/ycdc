@extends('admin.layout')

@section('title', 'Add New Lead')
@section('header_title', 'Log New Lead (WhatsApp / Call / Walk-in)')

@section('content')
    <div class="card" style="max-width: 820px; margin: 0 auto;">
        <div class="card-header">
            <div>
                <h3 class="card-title">Add Manual CRM Lead</h3>
                <p style="font-size: 0.85rem; color: var(--muted-charcoal); margin-top: 4px;">
                    Record enquiries coming from WhatsApp chats, phone calls, walk-ins, Instagram DMs, or referrals.
                </p>
            </div>
            <a href="{{ route('admin.leads') }}" class="btn btn-outline btn-sm">Back to CRM</a>
        </div>

        <form action="{{ route('admin.leads.store') }}" method="POST">
            @csrf

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                <div class="form-group">
                    <label class="form-label" for="patient_name">Patient / Lead Name</label>
                    <input type="text" name="patient_name" id="patient_name" class="form-control" value="{{ old('patient_name') }}" required>
                    @error('patient_name')<span style="color: red; font-size: 0.8rem;">{{ $message }}</span>@enderror
                </div>
                <div class="form-group">
                    <label class="form-label" for="patient_phone">Phone / WhatsApp Number</label>
                    <input type="text" name="patient_phone" id="patient_phone" class="form-control" placeholder="e.g. 9876543210" value="{{ old('patient_phone') }}" required>
                    @error('patient_phone')<span style="color: red; font-size: 0.8rem;">{{ $message }}</span>@enderror
                </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                <div class="form-group">
                    <label class="form-label" for="patient_email">Email (Optional)</label>
                    <input type="email" name="patient_email" id="patient_email" class="form-control" value="{{ old('patient_email') }}">
                </div>
                <div class="form-group">
                    <label class="form-label" for="branch">Clinic Branch</label>
                    <select name="branch" id="branch" class="form-control" required>
                        <option value="Pattom, Trivandrum" {{ old('branch') === 'Pattom, Trivandrum' ? 'selected' : '' }}>Pattom, Trivandrum</option>
                        <option value="Whitefield, Bangalore" {{ old('branch') === 'Whitefield, Bangalore' ? 'selected' : '' }}>Whitefield, Bangalore</option>
                    </select>
                </div>
            </div>

            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;">
                <div class="form-group">
                    <label class="form-label" for="source">Lead Source</label>
                    <select name="source" id="source" class="form-control" required>
                        @foreach(\App\Models\Lead::SOURCES as $src)
                            <option value="{{ $src }}" {{ old('source', 'WhatsApp') === $src ? 'selected' : '' }}>{{ $src }}</option>
                        @endforeach
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label" for="type">Enquiry Type</label>
                    <select name="type" id="type" class="form-control" required>
                        @foreach(\App\Models\Lead::TYPES as $type)
                            <option value="{{ $type }}" {{ old('type', 'WhatsApp Enquiry') === $type ? 'selected' : '' }}>{{ $type }}</option>
                        @endforeach
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label" for="temperature">Lead Temperature</label>
                    <select name="temperature" id="temperature" class="form-control" required>
                        @foreach(\App\Models\Lead::TEMPERATURES as $temp)
                            <option value="{{ $temp }}" {{ old('temperature', 'Warm') === $temp ? 'selected' : '' }}>{{ $temp }}</option>
                        @endforeach
                    </select>
                </div>
            </div>

            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;">
                <div class="form-group">
                    <label class="form-label" for="status">Status</label>
                    <select name="status" id="status" class="form-control" required>
                        @foreach(\App\Models\Lead::STATUSES as $st)
                            <option value="{{ $st }}" {{ old('status', 'Pending') === $st ? 'selected' : '' }}>{{ $st }}</option>
                        @endforeach
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label" for="follow_up_date">Next Follow-up Date</label>
                    <input type="date" name="follow_up_date" id="follow_up_date" class="form-control" value="{{ old('follow_up_date') }}">
                </div>
                <div class="form-group">
                    <label class="form-label" for="assigned_to">Assigned Staff (Optional)</label>
                    <input type="text" name="assigned_to" id="assigned_to" class="form-control" placeholder="e.g. Reception Desk" value="{{ old('assigned_to', session('admin_name')) }}">
                </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                <div class="form-group">
                    <label class="form-label" for="service_requested">Treatment / Interest (Optional)</label>
                    <input type="text" name="service_requested" id="service_requested" class="form-control" placeholder="e.g. Acne Treatment, PRP, Laser" value="{{ old('service_requested') }}">
                </div>
                <div class="form-group">
                    <label class="form-label" for="preferred_date">Appointment / Preferred Date</label>
                    <input type="date" name="preferred_date" id="preferred_date" class="form-control" value="{{ old('preferred_date') }}">
                </div>
            </div>

            <div class="form-group">
                <label class="form-label" for="medical_history">Patient Concern / Summary</label>
                <textarea name="medical_history" id="medical_history" class="form-control" rows="2" placeholder="Concern shared on WhatsApp or call...">{{ old('medical_history') }}</textarea>
            </div>

            <div class="form-group">
                <label class="form-label" for="notes">Call Remarks / Follow-up Notes</label>
                <textarea name="notes" id="notes" class="form-control" rows="3" placeholder="e.g. Asked about acne scar treatment, requested callback tomorrow morning, appointment slot offered...">{{ old('notes') }}</textarea>
            </div>

            <div style="border-top: 1px solid var(--silk-100); padding-top: 20px; display: flex; justify-content: flex-end; gap: 12px;">
                <a href="{{ route('admin.leads') }}" class="btn btn-outline">Cancel</a>
                <button type="submit" class="btn btn-primary">Save Lead to CRM</button>
            </div>
        </form>
    </div>
@endsection
