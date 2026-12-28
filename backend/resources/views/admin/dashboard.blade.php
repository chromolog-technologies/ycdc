@extends('admin.layout')

@section('title', 'Overview')
@section('header_title', 'System Overview')

@section('content')
    <!-- Statistics Grid -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 40px;">
        <!-- Card 1 -->
        <div class="card" style="margin-bottom: 0; padding: 20px; display: flex; align-items: center; justify-content: space-between;">
            <div>
                <span style="font-size: 0.75rem; text-transform: uppercase; font-weight: bold; color: var(--muted-charcoal);">Total Leads</span>
                <h3 style="font-size: 2rem; font-family: 'Playfair Display', serif; color: var(--plum-900); margin-top: 4px;">{{ $stats['leads_total'] }}</h3>
            </div>
            <div style="background-color: var(--plum-100); color: var(--plum-800); width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.3rem;">
                👥
            </div>
        </div>

        <!-- Card 2 -->
        <div class="card" style="margin-bottom: 0; padding: 20px; display: flex; align-items: center; justify-content: space-between;">
            <div>
                <span style="font-size: 0.75rem; text-transform: uppercase; font-weight: bold; color: var(--muted-charcoal);">Pending Review</span>
                <h3 style="font-size: 2rem; font-family: 'Playfair Display', serif; color: orange; margin-top: 4px;">{{ $stats['leads_pending'] }}</h3>
            </div>
            <div style="background-color: rgba(255, 165, 0, 0.1); color: orange; width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.3rem;">
                ⏳
            </div>
        </div>

        <!-- Card 3 -->
        <div class="card" style="margin-bottom: 0; padding: 20px; display: flex; align-items: center; justify-content: space-between;">
            <div>
                <span style="font-size: 0.75rem; text-transform: uppercase; font-weight: bold; color: var(--muted-charcoal);">Clinicians</span>
                <h3 style="font-size: 2rem; font-family: 'Playfair Display', serif; color: var(--gold-600); margin-top: 4px;">{{ $stats['doctors'] }}</h3>
            </div>
            <div style="background-color: var(--gold-100); color: var(--gold-600); width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.3rem;">
                🩺
            </div>
        </div>

        <!-- Card 4 -->
        <div class="card" style="margin-bottom: 0; padding: 20px; display: flex; align-items: center; justify-content: space-between;">
            <div>
                <span style="font-size: 0.75rem; text-transform: uppercase; font-weight: bold; color: var(--muted-charcoal);">Treatments</span>
                <h3 style="font-size: 2rem; font-family: 'Playfair Display', serif; color: #2eaf64; margin-top: 4px;">{{ $stats['services'] }}</h3>
            </div>
            <div style="background-color: rgba(46, 175, 100, 0.1); color: #1f7a45; width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.3rem;">
                💆
            </div>
        </div>

        <!-- Card 4b -->
        <div class="card" style="margin-bottom: 0; padding: 20px; display: flex; align-items: center; justify-content: space-between;">
            <div>
                <span style="font-size: 0.75rem; text-transform: uppercase; font-weight: bold; color: var(--muted-charcoal);">Care Categories</span>
                <h3 style="font-size: 2rem; font-family: 'Playfair Display', serif; color: var(--plum-800); margin-top: 4px;">{{ $stats['care_categories'] }}</h3>
            </div>
            <div style="background-color: var(--plum-100); color: var(--plum-800); width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.3rem;">
                🗂️
            </div>
        </div>

        <!-- Card 5 -->
        <div class="card" style="margin-bottom: 0; padding: 20px; display: flex; align-items: center; justify-content: space-between;">
            <div>
                <span style="font-size: 0.75rem; text-transform: uppercase; font-weight: bold; color: var(--muted-charcoal);">Before / After</span>
                <h3 style="font-size: 2rem; font-family: 'Playfair Display', serif; color: #9c27b0; margin-top: 4px;">{{ $stats['casestudies'] }}</h3>
            </div>
            <div style="background-color: rgba(156, 39, 176, 0.1); color: #9c27b0; width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.3rem;">
                ✨
            </div>
        </div>

        <!-- Card 6 -->
        <div class="card" style="margin-bottom: 0; padding: 20px; display: flex; align-items: center; justify-content: space-between;">
            <div>
                <span style="font-size: 0.75rem; text-transform: uppercase; font-weight: bold; color: var(--muted-charcoal);">Testimonials</span>
                <h3 style="font-size: 2rem; font-family: 'Playfair Display', serif; color: #0288d1; margin-top: 4px;">{{ $stats['testimonials'] }}</h3>
            </div>
            <div style="background-color: rgba(2, 136, 209, 0.1); color: #0288d1; width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.3rem;">
                💬
            </div>
        </div>
    </div>

    <!-- Lead CRM Pipeline Preview -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 14px; margin-bottom: 30px;">
        <a href="{{ route('admin.leads', ['temperature' => 'Hot']) }}" class="card" style="margin-bottom: 0; padding: 16px; text-decoration: none; border-left: 4px solid #dc2626;">
            <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: bold; color: #b91c1c;">Hot Leads</span>
            <h3 style="font-size: 1.6rem; color: #dc2626; margin-top: 4px;">{{ $stats['leads_hot'] }}</h3>
        </a>
        <a href="{{ route('admin.leads', ['temperature' => 'Warm']) }}" class="card" style="margin-bottom: 0; padding: 16px; text-decoration: none; border-left: 4px solid #d97706;">
            <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: bold; color: #b45309;">Warm Leads</span>
            <h3 style="font-size: 1.6rem; color: #d97706; margin-top: 4px;">{{ $stats['leads_warm'] }}</h3>
        </a>
        <a href="{{ route('admin.leads', ['temperature' => 'Cold']) }}" class="card" style="margin-bottom: 0; padding: 16px; text-decoration: none; border-left: 4px solid #2563eb;">
            <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: bold; color: #1d4ed8;">Cold Leads</span>
            <h3 style="font-size: 1.6rem; color: #2563eb; margin-top: 4px;">{{ $stats['leads_cold'] }}</h3>
        </a>
        <a href="{{ route('admin.leads', ['status' => 'Appointment Given']) }}" class="card" style="margin-bottom: 0; padding: 16px; text-decoration: none; border-left: 4px solid #16a34a;">
            <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: bold; color: #15803d;">Appointment Given</span>
            <h3 style="font-size: 1.6rem; color: #16a34a; margin-top: 4px;">{{ $stats['leads_appointment_given'] }}</h3>
        </a>
        <a href="{{ route('admin.leads', ['follow_up' => 'due']) }}" class="card" style="margin-bottom: 0; padding: 16px; text-decoration: none; border-left: 4px solid #7c3aed;">
            <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: bold; color: #6d28d9;">Follow-up Due</span>
            <h3 style="font-size: 1.6rem; color: #7c3aed; margin-top: 4px;">{{ $stats['leads_follow_up_due'] }}</h3>
        </a>
        <a href="{{ route('admin.leads', ['source' => 'WhatsApp']) }}" class="card" style="margin-bottom: 0; padding: 16px; text-decoration: none; border-left: 4px solid #059669;">
            <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: bold; color: #047857;">WhatsApp</span>
            <h3 style="font-size: 1.6rem; color: #059669; margin-top: 4px;">{{ $stats['leads_whatsapp'] }}</h3>
        </a>
        <a href="{{ route('admin.leads', ['source' => 'Phone Call']) }}" class="card" style="margin-bottom: 0; padding: 16px; text-decoration: none; border-left: 4px solid #0284c7;">
            <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: bold; color: #0369a1;">Phone Calls</span>
            <h3 style="font-size: 1.6rem; color: #0284c7; margin-top: 4px;">{{ $stats['leads_calls'] }}</h3>
        </a>
    </div>

    <!-- Quick Navigation Panel -->
    <div class="card" style="padding: 24px; margin-bottom: 40px; background-color: var(--plum-900); background: linear-gradient(135deg, var(--plum-900) 0%, var(--plum-800) 100%); border: none; color: white;">
        <div style="max-width: 650px;">
            <span style="color: var(--gold-500); font-size: 0.8rem; font-weight: bold; text-transform: uppercase; letter-spacing: 0.1em;">Quick Actions</span>
            <h2 style="font-family: 'Playfair Display', serif; font-size: 1.8rem; margin: 8px 0 12px; color: white;">YCDC Clinic Administration</h2>
            <p style="color: rgba(255,255,255,0.7); font-size: 0.95rem; line-height: 1.6; margin-bottom: 20px;">
                Use the sidebar or the quick links below to manage active medical staff, chemical resurfacing and laser services, case studies, patient testimonials, gallery portfolios, clinical publications, or to process patient inquiries.
            </p>
            <div style="display: flex; gap: 12px; flex-wrap: wrap;">
                <a href="{{ route('admin.leads.create') }}" class="btn btn-gold">+ Add Lead (WhatsApp / Call)</a>
                <a href="{{ route('admin.leads') }}" class="btn btn-outline" style="color: white; border-color: rgba(255,255,255,0.25);">Manage Leads CRM</a>
                <a href="{{ route('admin.doctors.create') }}" class="btn btn-outline" style="color: white; border-color: rgba(255,255,255,0.25);">Add Doctor</a>
                <a href="{{ route('admin.services.create') }}" class="btn btn-outline" style="color: white; border-color: rgba(255,255,255,0.25);">Add Service</a>
                <a href="{{ route('admin.care_categories') }}" class="btn btn-outline" style="color: white; border-color: rgba(255,255,255,0.25);">Care Categories</a>
                <a href="{{ route('admin.case_studies.create') }}" class="btn btn-outline" style="color: white; border-color: rgba(255,255,255,0.25);">Add Case Study</a>
                <a href="{{ route('admin.result_archives') }}" class="btn btn-outline" style="color: white; border-color: rgba(255,255,255,0.25);">Result Archives</a>
                <a href="{{ route('admin.journey_posts') }}" class="btn btn-outline" style="color: white; border-color: rgba(255,255,255,0.25);">Follow Our Journey</a>
                <a href="{{ route('admin.testimonials.create') }}" class="btn btn-outline" style="color: white; border-color: rgba(255,255,255,0.25);">Add Testimonial</a>
                <a href="{{ route('admin.blog.create') }}" class="btn btn-outline" style="color: white; border-color: rgba(255,255,255,0.25);">Write Blog Post</a>
            </div>
        </div>
    </div>

    <!-- Recent Leads Section -->
    <div class="card">
        <div class="card-header">
            <h3 class="card-title">Recent Patient Inquiries</h3>
            <a href="{{ route('admin.leads') }}" class="btn btn-primary btn-sm">View All Leads</a>
        </div>

        @if($recentLeads->count() > 0)
            <div class="table-responsive">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Received</th>
                            <th>Patient Details</th>
                            <th>Source / Type</th>
                            <th>Temp</th>
                            <th>Status</th>
                            <th>Follow-up / Remarks</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach($recentLeads as $lead)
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
                                    <div style="font-size: 0.72rem; color: var(--muted-charcoal);">{{ $lead->created_at->format('h:i A') }}</div>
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
                                <td style="max-width: 210px;">
                                    @if($lead->follow_up_date)
                                        <div style="font-size: 0.74rem; font-weight: 600; color: #6d28d9; margin-bottom: 2px;">Follow-up: {{ $lead->follow_up_date->format('M d, Y') }}</div>
                                    @endif
                                    <div style="font-size: 0.78rem; color: var(--muted-charcoal); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">{{ $lead->notes ?: '—' }}</div>
                                </td>
                                <td>
                                    <div style="display: flex; gap: 6px; flex-wrap: nowrap;">
                                        <a href="{{ route('admin.leads.view', $lead->id) }}" class="btn btn-outline btn-sm">CRM</a>
                                        <a href="tel:{{ $lead->patient_phone }}" class="btn btn-outline btn-sm" title="Call">📞</a>
                                        <a href="https://wa.me/{{ $waDigits }}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm" title="WhatsApp">💬</a>
                                    </div>
                                </td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        @else
            <div style="text-align: center; padding: 40px; color: var(--muted-charcoal);">
                <p>No leads found in the database. Inquiries submitted via the React app will appear here.</p>
            </div>
        @endif
    </div>
@endsection
