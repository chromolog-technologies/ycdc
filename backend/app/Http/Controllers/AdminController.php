<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Doctor;
use App\Models\Service;
use App\Models\GalleryItem;
use App\Models\BlogPost;
use App\Models\Lead;
use App\Models\SeoConfig;
use App\Models\CaseStudy;
use App\Models\CareCategory;
use App\Models\ResultArchive;
use App\Models\JourneyPost;
use App\Models\Testimonial;
use Spatie\Permission\Models\Role;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    // Authentication
    public function showLogin()
    {
        if (session('admin_logged_in')) {
            return redirect()->route('admin.dashboard');
        }
        return view('admin.login');
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $request->email)->first();

        // This legacy panel has no branch scoping, so it is limited to super admins
        if ($user && Hash::check($request->password, $user->password) && $user->hasRole('super-admin')) {
            $request->session()->regenerate();
            session([
                'admin_logged_in' => true,
                'admin_user_id' => $user->id,
                'admin_name' => $user->name,
                'admin_email' => $user->email,
            ]);
            return redirect()->route('admin.dashboard')->with('success', 'Welcome back, Admin!');
        }

        return back()->withErrors(['email' => 'Invalid email or password.'])->withInput();
    }

    public function logout(Request $request)
    {
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect()->route('admin.login')->with('success', 'Logged out successfully.');
    }

    // Dashboard Index
    public function dashboard()
    {
        $stats = [
            'leads_total' => Lead::count(),
            'leads_pending' => Lead::where('status', 'Pending')->count(),
            'leads_hot' => Lead::where('temperature', 'Hot')->count(),
            'leads_warm' => Lead::where('temperature', 'Warm')->count(),
            'leads_cold' => Lead::where('temperature', 'Cold')->count(),
            'leads_appointment_given' => Lead::where('status', 'Appointment Given')->count(),
            'leads_follow_up_due' => Lead::whereNotNull('follow_up_date')
                ->whereDate('follow_up_date', '<=', now()->toDateString())
                ->whereNotIn('status', ['Converted', 'Not Interested', 'Closed'])
                ->count(),
            'leads_whatsapp' => Lead::where(function ($q) {
                $q->where('source', 'WhatsApp')->orWhere('type', 'WhatsApp Enquiry');
            })->count(),
            'leads_calls' => Lead::where(function ($q) {
                $q->where('source', 'Phone Call')->orWhere('type', 'Phone Call');
            })->count(),
            'doctors' => Doctor::count(),
            'services' => Service::count(),
            'care_categories' => CareCategory::count(),
            'result_archives' => ResultArchive::count(),
            'journey_posts' => JourneyPost::count(),
            'blogs' => BlogPost::count(),
            'casestudies' => CaseStudy::count(),
            'testimonials' => Testimonial::count(),
        ];

        $recentLeads = Lead::orderBy('created_at', 'desc')->take(8)->get();

        return view('admin.dashboard', compact('stats', 'recentLeads'));
    }

    // Doctor Management
    public function doctors()
    {
        $doctors = Doctor::orderBy('id', 'desc')->get();
        return view('admin.doctors', compact('doctors'));
    }

    public function createDoctor()
    {
        return view('admin.doctor_form', ['doctor' => null]);
    }

    public function storeDoctor(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'qualification' => 'required|string|max:255',
            'designation' => 'nullable|string|max:255',
            'bio' => 'nullable|string',
            'branch' => 'required|in:bangalore,trivandrum',
            'instagram_url' => 'nullable|url',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        $imagePath = null;
        if ($request->hasFile('image')) {
            $file = $request->file('image');
            $imageName = time() . '_' . Str::slug($request->name) . '.' . $file->guessExtension();
            $file->move(public_path('uploads/doctors'), $imageName);
            $imagePath = '/uploads/doctors/' . $imageName;
        }

        Doctor::create([
            'name' => $request->name,
            'qualification' => $request->qualification,
            'designation' => $request->designation,
            'bio' => $request->bio,
            'branch' => $request->branch,
            'instagram_url' => $request->instagram_url,
            'active' => $request->has('active'),
            'image_path' => $imagePath,
        ]);

        return redirect()->route('admin.doctors')->with('success', 'Doctor added successfully!');
    }

    public function editDoctor($id)
    {
        $doctor = Doctor::findOrFail($id);
        return view('admin.doctor_form', compact('doctor'));
    }

    public function updateDoctor(Request $request, $id)
    {
        $doctor = Doctor::findOrFail($id);

        $request->validate([
            'name' => 'required|string|max:255',
            'qualification' => 'required|string|max:255',
            'designation' => 'nullable|string|max:255',
            'bio' => 'nullable|string',
            'branch' => 'required|in:bangalore,trivandrum',
            'instagram_url' => 'nullable|url',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        $imagePath = $doctor->image_path;
        if ($request->hasFile('image')) {
            $file = $request->file('image');
            $imageName = time() . '_' . Str::slug($request->name) . '.' . $file->guessExtension();
            $file->move(public_path('uploads/doctors'), $imageName);
            $imagePath = '/uploads/doctors/' . $imageName;
        }

        $doctor->update([
            'name' => $request->name,
            'qualification' => $request->qualification,
            'designation' => $request->designation,
            'bio' => $request->bio,
            'branch' => $request->branch,
            'instagram_url' => $request->instagram_url,
            'active' => $request->has('active'),
            'image_path' => $imagePath,
        ]);

        return redirect()->route('admin.doctors')->with('success', 'Doctor details updated!');
    }

    public function deleteDoctor($id)
    {
        $doctor = Doctor::findOrFail($id);
        $doctor->delete();
        return redirect()->route('admin.doctors')->with('success', 'Doctor removed.');
    }

    // Service Management
    public function services()
    {
        $services = Service::orderBy('category')->get();
        return view('admin.services', compact('services'));
    }

    public function createService()
    {
        return view('admin.service_form', ['service' => null]);
    }

    public function storeService(Request $request)
    {
        $request->validate([
            'id' => 'required|string|unique:services,id|max:100',
            'category' => 'required|in:skin,hair,laser,aesthetics',
            'category_name' => 'required|string|max:255',
            'name' => 'required|string|max:255',
            'duration' => 'nullable|string|max:100',
            'price_range' => 'nullable|string|max:255',
            'description' => 'required|string',
            'science' => 'required|string',
            'treats' => 'required|string',
            'branch' => 'nullable|in:trivandrum,bangalore,both',
            'procedure_type' => 'nullable|in:cosmetic,dermatic',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048'
        ]);

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imageName = time() . '_' . Str::slug($request->name) . '.' . $request->file('image')->guessExtension();
            $request->file('image')->move(public_path('uploads/services'), $imageName);
            $imagePath = '/uploads/services/' . $imageName;
        }

        Service::create([
            'id' => Str::slug($request->id),
            'category' => $request->category,
            'category_name' => $request->category_name,
            'name' => $request->name,
            'duration' => $request->input('duration'),
            'price_range' => $request->input('price_range'),
            'description' => $request->description,
            'science' => $request->science,
            'treats' => $request->treats,
            'branch' => $request->input('branch', 'trivandrum'),
            'procedure_type' => $request->input('procedure_type', 'cosmetic'),
            'image_path' => $imagePath,
            'active' => $request->has('active'),
        ]);

        return redirect()->route('admin.services')->with('success', 'Service created successfully!');
    }

    public function editService($id)
    {
        $service = Service::findOrFail($id);
        return view('admin.service_form', compact('service'));
    }

    public function updateService(Request $request, $id)
    {
        $service = Service::findOrFail($id);

        $request->validate([
            'category' => 'required|in:skin,hair,laser,aesthetics',
            'category_name' => 'required|string|max:255',
            'name' => 'required|string|max:255',
            'duration' => 'nullable|string|max:100',
            'price_range' => 'nullable|string|max:255',
            'description' => 'required|string',
            'science' => 'required|string',
            'treats' => 'required|string',
            'branch' => 'nullable|in:trivandrum,bangalore,both',
            'procedure_type' => 'nullable|in:cosmetic,dermatic',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048'
        ]);

        $imagePath = $service->image_path;
        if ($request->hasFile('image')) {
            $imageName = time() . '_' . Str::slug($request->name) . '.' . $request->file('image')->guessExtension();
            $request->file('image')->move(public_path('uploads/services'), $imageName);
            $imagePath = '/uploads/services/' . $imageName;
        }

        $service->update([
            'category' => $request->category,
            'category_name' => $request->category_name,
            'name' => $request->name,
            'duration' => $request->input('duration'),
            'price_range' => $request->input('price_range'),
            'description' => $request->description,
            'science' => $request->science,
            'treats' => $request->treats,
            'branch' => $request->input('branch', $service->branch ?? 'trivandrum'),
            'procedure_type' => $request->input('procedure_type', $service->procedure_type ?? 'cosmetic'),
            'image_path' => $imagePath,
            'active' => $request->has('active'),
        ]);

        return redirect()->route('admin.services')->with('success', 'Service updated!');
    }

    public function deleteService($id)
    {
        $service = Service::findOrFail($id);
        $service->delete();
        return redirect()->route('admin.services')->with('success', 'Service deleted.');
    }

    // Gallery Management
    public function gallery()
    {
        $gallery = GalleryItem::orderBy('type')->get();
        return view('admin.gallery', compact('gallery'));
    }

    public function createGallery()
    {
        return view('admin.gallery_form', ['item' => null]);
    }

    public function storeGallery(Request $request)
    {
        $request->validate([
            'id' => 'required|string|unique:gallery_items,id|max:100',
            'type' => 'required|in:image,video',
            'category' => 'required|in:infrastructure,treatments',
            'title' => 'required|string|max:255',
            'thumbnail' => 'required|image|mimes:jpeg,png,jpg,webp|max:2048',
            'video' => 'nullable|file|mimes:mp4,webm|max:10240',
            'description' => 'required|string',
        ]);

        // Upload Thumbnail
        $thumbName = time() . '_thumb_' . Str::slug($request->title) . '.' . $request->file('thumbnail')->guessExtension();
        $request->file('thumbnail')->move(public_path('uploads/gallery'), $thumbName);
        $thumbPath = '/uploads/gallery/' . $thumbName;

        // Upload Video if any
        $videoPath = null;
        if ($request->type === 'video' && $request->hasFile('video')) {
            $videoFile = $request->file('video');
            $videoName = time() . '_video_' . Str::slug($request->title) . '.' . $videoFile->guessExtension();
            $videoFile->move(public_path('uploads/gallery'), $videoName);
            $videoPath = '/uploads/gallery/' . $videoName;
        }

        GalleryItem::create([
            'id' => Str::slug($request->id),
            'type' => $request->type,
            'category' => $request->category,
            'title' => $request->title,
            'thumbnail_path' => $thumbPath,
            'video_path' => $videoPath,
            'description' => $request->description,
        ]);

        return redirect()->route('admin.gallery')->with('success', 'Gallery item uploaded!');
    }

    public function editGallery($id)
    {
        $item = GalleryItem::findOrFail($id);
        return view('admin.gallery_form', compact('item'));
    }

    public function updateGallery(Request $request, $id)
    {
        $item = GalleryItem::findOrFail($id);

        $request->validate([
            'category' => 'required|in:infrastructure,treatments',
            'title' => 'required|string|max:255',
            'thumbnail' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'video' => 'nullable|file|mimes:mp4,webm|max:10240',
            'description' => 'required|string',
        ]);

        $thumbPath = $item->thumbnail_path;
        if ($request->hasFile('thumbnail')) {
            $thumbName = time() . '_thumb_' . Str::slug($request->title) . '.' . $request->file('thumbnail')->guessExtension();
            $request->file('thumbnail')->move(public_path('uploads/gallery'), $thumbName);
            $thumbPath = '/uploads/gallery/' . $thumbName;
        }

        $videoPath = $item->video_path;
        if ($item->type === 'video' && $request->hasFile('video')) {
            $videoFile = $request->file('video');
            $videoName = time() . '_video_' . Str::slug($request->title) . '.' . $videoFile->guessExtension();
            $videoFile->move(public_path('uploads/gallery'), $videoName);
            $videoPath = '/uploads/gallery/' . $videoName;
        }

        $item->update([
            'category' => $request->category,
            'title' => $request->title,
            'thumbnail_path' => $thumbPath,
            'video_path' => $videoPath,
            'description' => $request->description,
        ]);

        return redirect()->route('admin.gallery')->with('success', 'Gallery item updated!');
    }

    public function deleteGallery($id)
    {
        $item = GalleryItem::findOrFail($id);
        $item->delete();
        return redirect()->route('admin.gallery')->with('success', 'Gallery item deleted.');
    }

    // Blog Management
    public function blog()
    {
        $blogs = BlogPost::orderBy('created_at', 'desc')->get();
        return view('admin.blog', compact('blogs'));
    }

    public function createBlog()
    {
        return view('admin.blog_form', ['blog' => null]);
    }

    public function storeBlog(Request $request)
    {
        $request->validate([
            'id' => 'required|string|unique:blog_posts,id|max:100',
            'category' => 'required|in:skin,hair,anti-aging',
            'category_label' => 'required|string|max:100',
            'title' => 'required|string|max:255',
            'author' => 'required|string|max:255',
            'read_time' => 'required|string|max:100',
            'excerpt' => 'required|string',
            'body_content' => 'required|string',
            'image' => 'required|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        // Upload Cover Image
        $imgName = time() . '_blog_' . Str::slug($request->title) . '.' . $request->file('image')->guessExtension();
        $request->file('image')->move(public_path('uploads/blog'), $imgName);
        $imgPath = '/uploads/blog/' . $imgName;

        // Split body content by double newline or single newline to convert into array of paragraphs
        $paragraphs = preg_split('/\r\n|\r|\n/', $request->body_content);
        $paragraphs = array_filter(array_map('trim', $paragraphs)); // Clear empty values

        BlogPost::create([
            'id' => Str::slug($request->id),
            'category' => $request->category,
            'category_label' => $request->category_label,
            'title' => $request->title,
            'author' => $request->author,
            'date' => date('F d, Y'),
            'read_time' => $request->read_time,
            'excerpt' => $request->excerpt,
            'image_path' => $imgPath,
            'body_content' => array_values($paragraphs),
        ]);

        return redirect()->route('admin.blog')->with('success', 'Blog article published!');
    }

    public function editBlog($id)
    {
        $blog = BlogPost::findOrFail($id);
        
        // Convert paragraphs array back to textarea newline string for editing
        $bodyString = is_array($blog->body_content) ? implode("\n\n", $blog->body_content) : '';
        return view('admin.blog_form', compact('blog', 'bodyString'));
    }

    public function updateBlog(Request $request, $id)
    {
        $blog = BlogPost::findOrFail($id);

        $request->validate([
            'category' => 'required|in:skin,hair,anti-aging',
            'category_label' => 'required|string|max:100',
            'title' => 'required|string|max:255',
            'author' => 'required|string|max:255',
            'read_time' => 'required|string|max:100',
            'excerpt' => 'required|string',
            'body_content' => 'required|string',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        $imgPath = $blog->image_path;
        if ($request->hasFile('image')) {
            $imgName = time() . '_blog_' . Str::slug($request->title) . '.' . $request->file('image')->guessExtension();
            $request->file('image')->move(public_path('uploads/blog'), $imgName);
            $imgPath = '/uploads/blog/' . $imgName;
        }

        $paragraphs = preg_split('/\r\n|\r|\n/', $request->body_content);
        $paragraphs = array_filter(array_map('trim', $paragraphs));

        $blog->update([
            'category' => $request->category,
            'category_label' => $request->category_label,
            'title' => $request->title,
            'author' => $request->author,
            'read_time' => $request->read_time,
            'excerpt' => $request->excerpt,
            'image_path' => $imgPath,
            'body_content' => array_values($paragraphs),
        ]);

        return redirect()->route('admin.blog')->with('success', 'Blog article updated!');
    }

    public function deleteBlog($id)
    {
        $blog = BlogPost::findOrFail($id);
        $blog->delete();
        return redirect()->route('admin.blog')->with('success', 'Blog article deleted.');
    }

    // Lead Management CRM
    public function leads(Request $request)
    {
        $status = $request->query('status');
        $type = $request->query('type');
        $source = $request->query('source');
        $temperature = $request->query('temperature');
        $search = trim((string) $request->query('q', ''));
        $followUp = $request->query('follow_up');

        $query = Lead::orderBy('created_at', 'desc');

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
        if ($followUp === 'due') {
            $query->whereNotNull('follow_up_date')
                ->whereDate('follow_up_date', '<=', now()->toDateString())
                ->whereNotIn('status', ['Converted', 'Not Interested', 'Closed']);
        }
        if ($search !== '') {
            $like = '%' . $search . '%';
            $query->where(function ($q) use ($like) {
                $q->where('patient_name', 'like', $like)
                    ->orWhere('patient_phone', 'like', $like)
                    ->orWhere('service_requested', 'like', $like)
                    ->orWhere('notes', 'like', $like);
            });
        }

        $leads = $query->get();

        $summary = [
            'total' => Lead::count(),
            'hot' => Lead::where('temperature', 'Hot')->count(),
            'warm' => Lead::where('temperature', 'Warm')->count(),
            'cold' => Lead::where('temperature', 'Cold')->count(),
            'appointment_given' => Lead::where('status', 'Appointment Given')->count(),
            'follow_up_due' => Lead::whereNotNull('follow_up_date')
                ->whereDate('follow_up_date', '<=', now()->toDateString())
                ->whereNotIn('status', ['Converted', 'Not Interested', 'Closed'])
                ->count(),
        ];

        return view('admin.leads', compact('leads', 'summary'));
    }

    public function createLead()
    {
        return view('admin.lead_form');
    }

    public function storeLead(Request $request)
    {
        $validated = $request->validate([
            'patient_name' => 'required|string|max:255',
            'patient_phone' => 'required|string|max:100',
            'patient_email' => 'nullable|email|max:255',
            'branch' => 'required|string|max:255',
            'type' => 'required|string|in:' . implode(',', Lead::TYPES),
            'source' => 'required|string|in:' . implode(',', Lead::SOURCES),
            'temperature' => 'required|string|in:' . implode(',', Lead::TEMPERATURES),
            'status' => 'required|string|in:' . implode(',', Lead::STATUSES),
            'service_requested' => 'nullable|string|max:255',
            'doctor_requested' => 'nullable|string|max:255',
            'preferred_date' => 'nullable|string|max:255',
            'preferred_time' => 'nullable|string|max:255',
            'concern_type' => 'nullable|string|max:255',
            'follow_up_date' => 'nullable|date',
            'assigned_to' => 'nullable|string|max:255',
            'medical_history' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        if (!Lead::branchCodeFor($validated['branch'])) {
            return back()->withErrors(['branch' => 'Please choose a valid clinic branch.'])->withInput();
        }

        if ($validated['status'] !== 'Pending' || !empty($validated['notes'])) {
            $validated['last_contacted_at'] = now();
        }

        $lead = Lead::create($validated);

        return redirect()->route('admin.leads.view', $lead->id)->with('success', 'Lead added to CRM successfully!');
    }

    public function viewLead($id)
    {
        $lead = Lead::findOrFail($id);
        return view('admin.lead_view', compact('lead'));
    }

    public function updateLeadStatus(Request $request, $id)
    {
        $lead = Lead::findOrFail($id);
        $request->validate(['status' => 'required|string|in:' . implode(',', Lead::STATUSES)]);

        $updates = ['status' => $request->status];
        if (in_array($request->status, ['Contacted', 'Follow-up', 'Appointment Given', 'Confirmed', 'Converted'], true)) {
            $updates['last_contacted_at'] = now();
        }

        $lead->update($updates);

        return back()->with('success', 'Lead status updated to ' . $request->status);
    }

    public function updateLeadNotes(Request $request, $id)
    {
        $lead = Lead::findOrFail($id);
        $lead->update([
            'notes' => $request->notes,
            'last_contacted_at' => now(),
        ]);

        return back()->with('success', 'Call remarks saved successfully.');
    }

    public function updateLeadCrm(Request $request, $id)
    {
        $lead = Lead::findOrFail($id);
        $validated = $request->validate([
            'source' => 'required|string|in:' . implode(',', Lead::SOURCES),
            'temperature' => 'required|string|in:' . implode(',', Lead::TEMPERATURES),
            'status' => 'required|string|in:' . implode(',', Lead::STATUSES),
            'follow_up_date' => 'nullable|date',
            'assigned_to' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
        ]);

        $validated['last_contacted_at'] = now();
        $lead->update($validated);

        return back()->with('success', 'Lead CRM details updated successfully.');
    }

    public function deleteLead($id)
    {
        $lead = Lead::findOrFail($id);
        $lead->delete();
        return redirect()->route('admin.leads')->with('success', 'Inquiry deleted.');
    }

    // SEO Management
    public function seo()
    {
        $configs = SeoConfig::all();
        return view('admin.seo', compact('configs'));
    }

    public function updateSeo(Request $request, $id)
    {
        $config = SeoConfig::findOrFail($id);
        
        $request->validate([
            'title' => 'required|string|max:255',
            'meta_description' => 'required|string',
            'keywords' => 'nullable|string|max:255',
        ]);

        $config->update([
            'title' => $request->title,
            'meta_description' => $request->meta_description,
            'keywords' => $request->keywords,
        ]);

        return redirect()->route('admin.seo')->with('success', 'SEO configuration updated for ' . $config->route_name);
    }

    // ==========================================
    // Case Studies (Before & After) Management
    // ==========================================
    public function caseStudies()
    {
        $caseStudies = CaseStudy::orderBy('id', 'desc')->get();
        return view('admin.case_studies', compact('caseStudies'));
    }

    public function createCaseStudy()
    {
        return view('admin.case_study_form', ['caseStudy' => null]);
    }

    public function storeCaseStudy(Request $request)
    {
        $request->validate([
            'id' => 'required|string|unique:case_studies,id|max:100',
            'category' => 'required|string|max:100',
            'category_label' => 'required|string|max:255',
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'before_image' => 'required|image|mimes:jpeg,png,jpg,webp|max:2048',
            'after_image' => 'required|image|mimes:jpeg,png,jpg,webp|max:2048',
            'doctor' => 'required|string|max:255',
            'technology' => 'required|string|max:255',
            'sessions' => 'required|string|max:255',
            'concern' => 'required|string|max:255',
        ]);

        $id = Str::slug($request->id ?: $request->title);

        $beforeName = time() . '_before_' . $id . '.' . $request->file('before_image')->guessExtension();
        $request->file('before_image')->move(public_path('uploads/casestudies'), $beforeName);
        $beforePath = '/uploads/casestudies/' . $beforeName;

        $afterName = time() . '_after_' . $id . '.' . $request->file('after_image')->guessExtension();
        $request->file('after_image')->move(public_path('uploads/casestudies'), $afterName);
        $afterPath = '/uploads/casestudies/' . $afterName;

        CaseStudy::create([
            'id' => $id,
            'category' => $request->category,
            'category_label' => $request->category_label,
            'title' => $request->title,
            'description' => $request->description,
            'before_img_path' => $beforePath,
            'after_img_path' => $afterPath,
            'doctor' => $request->doctor,
            'technology' => $request->technology,
            'sessions' => $request->sessions,
            'concern' => $request->concern,
            'active' => $request->has('active'),
        ]);

        return redirect()->route('admin.case_studies')->with('success', 'Case study added successfully!');
    }

    public function editCaseStudy($id)
    {
        $caseStudy = CaseStudy::findOrFail($id);
        return view('admin.case_study_form', compact('caseStudy'));
    }

    public function updateCaseStudy(Request $request, $id)
    {
        $caseStudy = CaseStudy::findOrFail($id);

        $request->validate([
            'category' => 'required|string|max:100',
            'category_label' => 'required|string|max:255',
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'before_image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'after_image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'doctor' => 'required|string|max:255',
            'technology' => 'required|string|max:255',
            'sessions' => 'required|string|max:255',
            'concern' => 'required|string|max:255',
        ]);

        $beforePath = $caseStudy->before_img_path;
        if ($request->hasFile('before_image')) {
            $beforeName = time() . '_before_' . $caseStudy->id . '.' . $request->file('before_image')->guessExtension();
            $request->file('before_image')->move(public_path('uploads/casestudies'), $beforeName);
            $beforePath = '/uploads/casestudies/' . $beforeName;
        }

        $afterPath = $caseStudy->after_img_path;
        if ($request->hasFile('after_image')) {
            $afterName = time() . '_after_' . $caseStudy->id . '.' . $request->file('after_image')->guessExtension();
            $request->file('after_image')->move(public_path('uploads/casestudies'), $afterName);
            $afterPath = '/uploads/casestudies/' . $afterName;
        }

        $caseStudy->update([
            'category' => $request->category,
            'category_label' => $request->category_label,
            'title' => $request->title,
            'description' => $request->description,
            'before_img_path' => $beforePath,
            'after_img_path' => $afterPath,
            'doctor' => $request->doctor,
            'technology' => $request->technology,
            'sessions' => $request->sessions,
            'concern' => $request->concern,
            'active' => $request->has('active'),
        ]);

        return redirect()->route('admin.case_studies')->with('success', 'Case study updated!');
    }

    public function deleteCaseStudy($id)
    {
        $caseStudy = CaseStudy::findOrFail($id);
        $caseStudy->delete();
        return redirect()->route('admin.case_studies')->with('success', 'Case study deleted.');
    }

    // ==========================================
    // Testimonials Management
    // ==========================================
    public function testimonials()
    {
        $testimonials = Testimonial::orderBy('id', 'desc')->get();
        return view('admin.testimonials', compact('testimonials'));
    }

    public function createTestimonial()
    {
        return view('admin.testimonial_form', ['testimonial' => null]);
    }

    public function storeTestimonial(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'rating' => 'required|integer|min:1|max:5',
            'text' => 'required|string',
            'treatment' => 'nullable|string|max:255',
        ]);

        Testimonial::create([
            'name' => $request->name,
            'rating' => $request->rating,
            'text' => $request->text,
            'treatment' => $request->treatment,
            'active' => $request->has('active'),
        ]);

        return redirect()->route('admin.testimonials')->with('success', 'Testimonial added successfully!');
    }

    public function editTestimonial($id)
    {
        $testimonial = Testimonial::findOrFail($id);
        return view('admin.testimonial_form', compact('testimonial'));
    }

    public function updateTestimonial(Request $request, $id)
    {
        $testimonial = Testimonial::findOrFail($id);

        $request->validate([
            'name' => 'required|string|max:255',
            'rating' => 'required|integer|min:1|max:5',
            'text' => 'required|string',
            'treatment' => 'nullable|string|max:255',
        ]);

        $testimonial->update([
            'name' => $request->name,
            'rating' => $request->rating,
            'text' => $request->text,
            'treatment' => $request->treatment,
            'active' => $request->has('active'),
        ]);

        return redirect()->route('admin.testimonials')->with('success', 'Testimonial updated!');
    }

    public function deleteTestimonial($id)
    {
        $testimonial = Testimonial::findOrFail($id);
        $testimonial->delete();
        return redirect()->route('admin.testimonials')->with('success', 'Testimonial deleted.');
    }

    // ==========================================
    // Staff Users Management
    // ==========================================
    public function users()
    {
        $users = User::with('roles')->orderBy('id', 'desc')->get();
        return view('admin.users', compact('users'));
    }

    public function createUser()
    {
        $roles = Role::all();
        return view('admin.user_form', ['user' => null, 'roles' => $roles]);
    }

    public function storeUser(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email|max:255',
            'password' => 'required|string|min:6',
            'branch' => 'nullable|in:trivandrum,bangalore',
            'role' => 'required|string|exists:roles,name',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'branch' => $request->branch,
        ]);

        $user->assignRole($request->role);

        return redirect()->route('admin.users')->with('success', 'Staff account created successfully!');
    }

    public function editUser($id)
    {
        $user = User::findOrFail($id);
        $roles = Role::all();
        return view('admin.user_form', compact('user', 'roles'));
    }

    public function updateUser(Request $request, $id)
    {
        $user = User::findOrFail($id);

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $user->id . '|max:255',
            'password' => 'nullable|string|min:6',
            'branch' => 'nullable|in:trivandrum,bangalore',
            'role' => 'required|string|exists:roles,name',
        ]);

        $data = [
            'name' => $request->name,
            'email' => $request->email,
            'branch' => $request->branch,
        ];

        if ($request->filled('password')) {
            $data['password'] = Hash::make($request->password);
        }

        $user->update($data);
        $user->syncRoles([$request->role]);

        return redirect()->route('admin.users')->with('success', 'Staff account updated!');
    }

    public function deleteUser($id)
    {
        $user = User::findOrFail($id);
        if ($user->id === session('admin_user_id')) {
            return redirect()->route('admin.users')->with('error', 'You cannot delete your own account while logged in.');
        }
        $user->delete();
        return redirect()->route('admin.users')->with('success', 'Staff account deleted.');
    }

    // ==========================================
    // Home Page Care Categories Management
    // ==========================================
    public function careCategories()
    {
        $categories = CareCategory::orderBy('sort_order')->orderBy('id')->get();
        return view('admin.care_categories', compact('categories'));
    }

    public function createCareCategory()
    {
        return view('admin.care_category_form', ['category' => null]);
    }

    public function storeCareCategory(Request $request)
    {
        $request->validate([
            'id' => 'required|string|max:100',
            'tab_label' => 'required|string|max:255',
            'protocol_title' => 'required|string|max:255',
            'protocol_desc' => 'required|string',
            'protocol_image' => 'nullable|string|max:500',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'sort_order' => 'nullable|integer',
        ]);

        $id = Str::slug($request->id ?: $request->tab_label);
        if (!$id || CareCategory::where('id', $id)->exists()) {
            return back()->withErrors(['id' => 'Please provide a unique, valid category slug.'])->withInput();
        }

        $imagePath = $request->input('protocol_image') ?: null;
        if ($request->hasFile('image')) {
            $imageName = time() . '_' . $id . '.' . $request->file('image')->guessExtension();
            $request->file('image')->move(public_path('uploads/care-categories'), $imageName);
            $imagePath = '/uploads/care-categories/' . $imageName;
        }

        CareCategory::create([
            'id' => $id,
            'tab_label' => $request->tab_label,
            'protocol_title' => $request->protocol_title,
            'protocol_desc' => $request->protocol_desc,
            'protocol_image' => $imagePath,
            'services' => $this->extractCareItems($request),
            'sort_order' => (int) $request->input('sort_order', 0),
            'active' => $request->has('active'),
        ]);

        return redirect()->route('admin.care_categories')->with('success', 'Care category created successfully!');
    }

    public function editCareCategory($id)
    {
        $category = CareCategory::findOrFail($id);
        return view('admin.care_category_form', compact('category'));
    }

    public function updateCareCategory(Request $request, $id)
    {
        $category = CareCategory::findOrFail($id);

        $request->validate([
            'tab_label' => 'required|string|max:255',
            'protocol_title' => 'required|string|max:255',
            'protocol_desc' => 'required|string',
            'protocol_image' => 'nullable|string|max:500',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'sort_order' => 'nullable|integer',
        ]);

        $imagePath = $request->filled('protocol_image') ? $request->input('protocol_image') : $category->protocol_image;
        if ($request->hasFile('image')) {
            $imageName = time() . '_' . Str::slug($id) . '.' . $request->file('image')->guessExtension();
            $request->file('image')->move(public_path('uploads/care-categories'), $imageName);
            $imagePath = '/uploads/care-categories/' . $imageName;
        }

        $category->update([
            'tab_label' => $request->tab_label,
            'protocol_title' => $request->protocol_title,
            'protocol_desc' => $request->protocol_desc,
            'protocol_image' => $imagePath,
            'services' => $this->extractCareItems($request),
            'sort_order' => (int) $request->input('sort_order', 0),
            'active' => $request->has('active'),
        ]);

        return redirect()->route('admin.care_categories')->with('success', 'Care category updated!');
    }

    public function deleteCareCategory($id)
    {
        $category = CareCategory::findOrFail($id);
        $category->delete();
        return redirect()->route('admin.care_categories')->with('success', 'Care category deleted.');
    }

    private function extractCareItems(Request $request): array
    {
        $titles = $request->input('item_titles', []);
        $descs = $request->input('item_descs', []);
        $serviceIds = $request->input('item_service_ids', []);

        $items = [];
        foreach ($titles as $idx => $title) {
            $t = trim((string) $title);
            $d = trim((string) ($descs[$idx] ?? ''));
            $s = trim((string) ($serviceIds[$idx] ?? ''));
            if ($t === '' && $d === '') {
                continue;
            }
            $items[] = [
                'title' => $t,
                'desc' => $d,
                'serviceId' => $s,
            ];
        }

        return $items;
    }

    // ==========================================
    // Before & After Result Archives Management
    // ==========================================
    public function resultArchives()
    {
        $archives = ResultArchive::orderBy('sort_order')->orderBy('id')->get();
        return view('admin.result_archives', compact('archives'));
    }

    public function createResultArchive()
    {
        return view('admin.result_archive_form', ['archive' => null]);
    }

    public function storeResultArchive(Request $request)
    {
        $request->validate([
            'id' => 'required|string|max:100',
            'badge' => 'required|string|max:255',
            'title' => 'required|string|max:255',
            'title_highlight' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'new_images' => 'nullable|array',
            'new_images.*' => 'image|mimes:jpeg,png,jpg,webp|max:2048',
            'sort_order' => 'nullable|integer',
        ]);

        $id = Str::slug($request->id ?: $request->badge);
        if (!$id || ResultArchive::where('id', $id)->exists()) {
            return back()->withErrors(['id' => 'Please provide a unique, valid archive slug.'])->withInput();
        }

        $images = array_merge(
            $this->extractArchiveImages($request),
            $this->storeArchiveUploads($request, $id)
        );

        ResultArchive::create([
            'id' => $id,
            'badge' => $request->badge,
            'title' => $request->title,
            'title_highlight' => $request->title_highlight,
            'description' => $request->description,
            'images' => $images,
            'sort_order' => (int) $request->input('sort_order', 0),
            'active' => $request->has('active'),
        ]);

        return redirect()->route('admin.result_archives')->with('success', 'Result archive created successfully!');
    }

    public function editResultArchive($id)
    {
        $archive = ResultArchive::findOrFail($id);
        return view('admin.result_archive_form', compact('archive'));
    }

    public function updateResultArchive(Request $request, $id)
    {
        $archive = ResultArchive::findOrFail($id);

        $request->validate([
            'badge' => 'required|string|max:255',
            'title' => 'required|string|max:255',
            'title_highlight' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'new_images' => 'nullable|array',
            'new_images.*' => 'image|mimes:jpeg,png,jpg,webp|max:2048',
            'sort_order' => 'nullable|integer',
        ]);

        $images = array_merge(
            $this->extractArchiveImages($request),
            $this->storeArchiveUploads($request, $id)
        );

        $archive->update([
            'badge' => $request->badge,
            'title' => $request->title,
            'title_highlight' => $request->title_highlight,
            'description' => $request->description,
            'images' => $images,
            'sort_order' => (int) $request->input('sort_order', 0),
            'active' => $request->has('active'),
        ]);

        return redirect()->route('admin.result_archives')->with('success', 'Result archive updated!');
    }

    public function deleteResultArchive($id)
    {
        $archive = ResultArchive::findOrFail($id);
        $archive->delete();
        return redirect()->route('admin.result_archives')->with('success', 'Result archive deleted.');
    }

    private function extractArchiveImages(Request $request): array
    {
        $paths = $request->input('image_paths', []);
        $alts = $request->input('image_alts', []);
        $captions = $request->input('image_captions', []);

        $items = [];
        foreach ($paths as $idx => $path) {
            $p = trim((string) $path);
            if ($p === '') {
                continue;
            }
            $items[] = [
                'path' => $p,
                'alt' => trim((string) ($alts[$idx] ?? '')),
                'caption' => trim((string) ($captions[$idx] ?? '')),
            ];
        }

        return $items;
    }

    private function storeArchiveUploads(Request $request, string $slug): array
    {
        if (!$request->hasFile('new_images')) {
            return [];
        }

        $saved = [];
        foreach ($request->file('new_images') as $idx => $file) {
            $fileName = time() . '_' . $idx . '_' . Str::slug($slug) . '.' . $file->guessExtension();
            $file->move(public_path('uploads/result-archives'), $fileName);
            $saved[] = [
                'path' => '/uploads/result-archives/' . $fileName,
                'alt' => '',
                'caption' => '',
            ];
        }

        return $saved;
    }

    // ==========================================
    // Home Page Follow Our Journey (Instagram)
    // ==========================================
    public function journeyPosts()
    {
        $posts = JourneyPost::orderBy('sort_order')->orderBy('id')->get();
        return view('admin.journey_posts', compact('posts'));
    }

    public function createJourneyPost()
    {
        return view('admin.journey_post_form', ['post' => null]);
    }

    public function storeJourneyPost(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'alt' => 'nullable|string|max:255',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'image_path' => 'nullable|string|max:500',
            'link_url' => 'nullable|url|max:500',
            'sort_order' => 'nullable|integer',
        ]);

        $imagePath = $request->input('image_path') ?: null;
        if ($request->hasFile('image')) {
            $file = $request->file('image');
            $fileName = time() . '_' . Str::slug($request->title) . '.' . $file->guessExtension();
            $file->move(public_path('uploads/journey'), $fileName);
            $imagePath = '/uploads/journey/' . $fileName;
        }

        if (!$imagePath) {
            return back()->withErrors(['image' => 'Please upload an image or enter an image path.'])->withInput();
        }

        JourneyPost::create([
            'title' => $request->title,
            'alt' => $request->alt ?: $request->title,
            'image_path' => $imagePath,
            'link_url' => $request->link_url ?: 'https://www.instagram.com/ycdc_in/',
            'sort_order' => (int) $request->input('sort_order', 0),
            'active' => $request->has('active'),
        ]);

        return redirect()->route('admin.journey_posts')->with('success', 'Instagram journey post added!');
    }

    public function editJourneyPost($id)
    {
        $post = JourneyPost::findOrFail($id);
        return view('admin.journey_post_form', compact('post'));
    }

    public function updateJourneyPost(Request $request, $id)
    {
        $post = JourneyPost::findOrFail($id);

        $request->validate([
            'title' => 'required|string|max:255',
            'alt' => 'nullable|string|max:255',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'image_path' => 'nullable|string|max:500',
            'link_url' => 'nullable|url|max:500',
            'sort_order' => 'nullable|integer',
        ]);

        $imagePath = $request->filled('image_path') ? $request->input('image_path') : $post->image_path;
        if ($request->hasFile('image')) {
            $file = $request->file('image');
            $fileName = time() . '_' . Str::slug($request->title) . '.' . $file->guessExtension();
            $file->move(public_path('uploads/journey'), $fileName);
            $imagePath = '/uploads/journey/' . $fileName;
        }

        $post->update([
            'title' => $request->title,
            'alt' => $request->alt ?: $request->title,
            'image_path' => $imagePath,
            'link_url' => $request->link_url ?: $post->link_url,
            'sort_order' => (int) $request->input('sort_order', 0),
            'active' => $request->has('active'),
        ]);

        return redirect()->route('admin.journey_posts')->with('success', 'Instagram journey post updated!');
    }

    public function deleteJourneyPost($id)
    {
        $post = JourneyPost::findOrFail($id);
        $post->delete();
        return redirect()->route('admin.journey_posts')->with('success', 'Instagram journey post deleted.');
    }
}
