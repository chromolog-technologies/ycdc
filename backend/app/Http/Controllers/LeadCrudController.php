<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Lead;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class LeadCrudController extends Controller
{
    public function index(Request $request)
    {
        $status = $request->query('status');
        $type = $request->query('type');
        $source = $request->query('source');
        $temperature = $request->query('temperature');
        $followUpDue = $request->query('follow_up_due');
        $search = trim((string) $request->query('q', ''));

        // Apply Branch Scoping
        $query = Lead::visibleTo($request->user())->orderBy('created_at', 'desc');

        // Apply filters
        if ($status) {
            $query->where('status', $status);
        }
        if ($type) {
            $query->where('type', $type);
        }
        if ($source) {
            $query->where('source', $source);
        }
        if ($temperature) {
            $query->where('temperature', $temperature);
        }
        if ($followUpDue === 'today') {
            $query->whereNotNull('follow_up_date')
                ->whereDate('follow_up_date', '<=', now()->toDateString())
                ->whereNotIn('status', ['Not Interested', 'Closed']);
        }
        if ($search !== '') {
            $like = '%' . $search . '%';
            $query->where(function ($q) use ($like) {
                $q->where('patient_name', 'like', $like)
                    ->orWhere('patient_phone', 'like', $like)
                    ->orWhere('patient_email', 'like', $like)
                    ->orWhere('service_requested', 'like', $like)
                    ->orWhere('notes', 'like', $like);
            });
        }

        return response()->json($query->get());
    }

    public function show(Request $request, $id)
    {
        $lead = $this->findVisibleLead($request, $id);

        return response()->json($lead);
    }

    public function updateStatus(Request $request, $id)
    {
        $lead = $this->findVisibleLead($request, $id);

        $validator = Validator::make($request->all(), [
            'status' => ['required', 'string', Rule::in(Lead::STATUSES)],
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $updates = ['status' => $request->status];
        if (in_array($request->status, ['Contacted', 'Follow-up', 'Appointment Given'], true)) {
            $updates['last_contacted_at'] = now();
        }

        $lead->update($updates);

        return response()->json(['success' => true, 'data' => $lead->fresh()]);
    }

    public function updateNotes(Request $request, $id)
    {
        $lead = $this->findVisibleLead($request, $id);

        $lead->update([
            'notes' => $request->notes,
            'last_contacted_at' => now(),
        ]);

        return response()->json(['success' => true, 'data' => $lead->fresh()]);
    }

    public function updateCrm(Request $request, $id)
    {
        $lead = $this->findVisibleLead($request, $id);

        $validator = Validator::make($request->all(), [
            'status' => ['sometimes', 'string', Rule::in(Lead::STATUSES)],
            'temperature' => ['sometimes', 'string', Rule::in(Lead::TEMPERATURES)],
            'source' => ['sometimes', 'string', Rule::in(Lead::SOURCES)],
            'follow_up_date' => 'nullable|date',
            'assigned_to' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
            ...$this->appointmentRules(),
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $data = $validator->validated();
        if (array_key_exists('notes', $data) || (isset($data['status']) && $data['status'] !== 'Pending')) {
            $data['last_contacted_at'] = now();
        }

        $lead->update($data);

        return response()->json(['success' => true, 'data' => $lead->fresh()]);
    }

    public function destroy(Request $request, $id)
    {
        $lead = $this->findVisibleLead($request, $id);

        $lead->delete();

        return response()->json(['success' => true]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), $this->rules());

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $data = $this->lockToUserBranch($request, $validator->validated());
        $data['source'] = $data['source'] ?? match ($data['type']) {
            'WhatsApp Enquiry' => 'WhatsApp',
            'Phone Call' => 'Phone Call',
            default => 'Website',
        };
        $data['temperature'] = $data['temperature'] ?? 'Warm';

        if (($data['status'] ?? 'Pending') !== 'Pending' || !empty($data['notes'])) {
            $data['last_contacted_at'] = now();
        }

        $lead = Lead::create($data);

        return response()->json(['success' => true, 'data' => $lead]);
    }

    public function update(Request $request, $id)
    {
        $lead = $this->findVisibleLead($request, $id);

        $validator = Validator::make($request->all(), $this->rules());

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $data = $this->lockToUserBranch($request, $validator->validated());
        if (($data['status'] ?? $lead->status) !== 'Pending' || !empty($data['notes'])) {
            $data['last_contacted_at'] = now();
        }

        $lead->update($data);

        return response()->json(['success' => true, 'data' => $lead->fresh()]);
    }

    private function rules(): array
    {
        return [
            'patient_name' => 'required|string|max:255',
            'patient_phone' => 'required|string|max:100',
            'patient_email' => 'nullable|email|max:255',
            'branch' => ['required', 'string', 'max:255', function ($attribute, $value, $fail) {
                if (!Lead::branchCodeFor($value)) {
                    $fail('Please choose a valid clinic branch.');
                }
            }],
            'type' => ['required', 'string', Rule::in(Lead::TYPES)],
            'source' => ['nullable', 'string', Rule::in(Lead::SOURCES)],
            'temperature' => ['nullable', 'string', Rule::in(Lead::TEMPERATURES)],
            'follow_up_date' => 'nullable|date',
            'assigned_to' => 'nullable|string|max:255',
            'service_requested' => 'nullable|string|max:255',
            'doctor_requested' => 'nullable|string|max:255',
            'preferred_date' => 'nullable|string|max:255',
            'preferred_time' => 'nullable|string|max:255',
            ...$this->appointmentRules(),
            'concern_type' => 'nullable|string|max:255',
            'medical_history' => 'nullable|string',
            'notes' => 'nullable|string',
            'status' => ['required', 'string', Rule::in(Lead::STATUSES)],
        ];
    }

    // The slot staff gave the patient; a date always needs a time, e.g. 2026-12-30 and 05:30 PM
    private function appointmentRules(): array
    {
        return [
            'appointment_date' => 'nullable|date_format:Y-m-d',
            'appointment_time' => 'nullable|required_with:appointment_date|date_format:h:i A',
        ];
    }

    // Branch staff can only file leads under their own branch, whatever the form sent
    private function lockToUserBranch(Request $request, array $data): array
    {
        $code = $request->user()->branchCode();

        if ($code) {
            $data['branch'] = config("clinic.branches.{$code}.name");
        }

        return $data;
    }

    private function findVisibleLead(Request $request, $id): Lead
    {
        $lead = Lead::findOrFail($id);

        abort_unless($lead->isVisibleTo($request->user()), 403, 'Unauthorized branch access.');

        return $lead;
    }
}
