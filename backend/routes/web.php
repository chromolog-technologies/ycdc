<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use App\Http\Controllers\AdminController;
use App\Models\Lead;

Route::get('/', function () {
    return redirect('/admin/login');
});

// Private lead attachments (patient photos / CVs), only reachable through the
// short-lived signed links handed out by the authenticated leads API
Route::get('/uploads/leads/{file}', function (string $file) {
    $path = Lead::PHOTO_DIR . '/' . $file;
    abort_unless(Storage::disk('local')->exists($path), 404);

    return response()->file(Storage::disk('local')->path($path), [
        'X-Content-Type-Options' => 'nosniff',
        'Cache-Control' => 'private, no-store',
    ]);
})->where('file', '[A-Za-z0-9._-]+')->middleware('signed:relative')->name('leads.photo');

// Admin Auth Routes
Route::get('/admin/login', [AdminController::class, 'showLogin'])->name('admin.login');
Route::post('/admin/login', [AdminController::class, 'login'])->middleware('throttle:5,1')->name('admin.login.post');
Route::post('/admin/logout', [AdminController::class, 'logout'])->name('admin.logout');

// Protected Admin Dashboard Routes
Route::middleware(['admin.auth'])->prefix('admin')->group(function () {
    Route::get('/', function () {
        return redirect()->route('admin.dashboard');
    });

    Route::get('/dashboard', [AdminController::class, 'dashboard'])->name('admin.dashboard');

    // Doctor Management
    Route::get('/doctors', [AdminController::class, 'doctors'])->name('admin.doctors');
    Route::get('/doctors/create', [AdminController::class, 'createDoctor'])->name('admin.doctors.create');
    Route::post('/doctors/create', [AdminController::class, 'storeDoctor'])->name('admin.doctors.store');
    Route::get('/doctors/{id}/edit', [AdminController::class, 'editDoctor'])->name('admin.doctors.edit');
    Route::post('/doctors/{id}/edit', [AdminController::class, 'updateDoctor'])->name('admin.doctors.update');
    Route::delete('/doctors/{id}', [AdminController::class, 'deleteDoctor'])->name('admin.doctors.delete');

    // Service Management
    Route::get('/services', [AdminController::class, 'services'])->name('admin.services');
    Route::get('/services/create', [AdminController::class, 'createService'])->name('admin.services.create');
    Route::post('/services/create', [AdminController::class, 'storeService'])->name('admin.services.store');
    Route::get('/services/{id}/edit', [AdminController::class, 'editService'])->name('admin.services.edit');
    Route::post('/services/{id}/edit', [AdminController::class, 'updateService'])->name('admin.services.update');
    Route::delete('/services/{id}', [AdminController::class, 'deleteService'])->name('admin.services.delete');

    // Gallery Management
    Route::get('/gallery', [AdminController::class, 'gallery'])->name('admin.gallery');
    Route::get('/gallery/create', [AdminController::class, 'createGallery'])->name('admin.gallery.create');
    Route::post('/gallery/create', [AdminController::class, 'storeGallery'])->name('admin.gallery.store');
    Route::get('/gallery/{id}/edit', [AdminController::class, 'editGallery'])->name('admin.gallery.edit');
    Route::post('/gallery/{id}/edit', [AdminController::class, 'updateGallery'])->name('admin.gallery.update');
    Route::delete('/gallery/{id}', [AdminController::class, 'deleteGallery'])->name('admin.gallery.delete');

    // Blog Management
    Route::get('/blog', [AdminController::class, 'blog'])->name('admin.blog');
    Route::get('/blog/create', [AdminController::class, 'createBlog'])->name('admin.blog.create');
    Route::post('/blog/create', [AdminController::class, 'storeBlog'])->name('admin.blog.store');
    Route::get('/blog/{id}/edit', [AdminController::class, 'editBlog'])->name('admin.blog.edit');
    Route::post('/blog/{id}/edit', [AdminController::class, 'updateBlog'])->name('admin.blog.update');
    Route::delete('/blog/{id}', [AdminController::class, 'deleteBlog'])->name('admin.blog.delete');

    // Lead Management
    Route::get('/leads', [AdminController::class, 'leads'])->name('admin.leads');
    Route::get('/leads/create', [AdminController::class, 'createLead'])->name('admin.leads.create');
    Route::post('/leads/create', [AdminController::class, 'storeLead'])->name('admin.leads.store');
    Route::get('/leads/{id}', [AdminController::class, 'viewLead'])->name('admin.leads.view');
    Route::post('/leads/{id}/status', [AdminController::class, 'updateLeadStatus'])->name('admin.leads.status');
    Route::post('/leads/{id}/notes', [AdminController::class, 'updateLeadNotes'])->name('admin.leads.notes');
    Route::post('/leads/{id}/crm', [AdminController::class, 'updateLeadCrm'])->name('admin.leads.crm');
    Route::delete('/leads/{id}', [AdminController::class, 'deleteLead'])->name('admin.leads.delete');

    // SEO Management
    Route::get('/seo', [AdminController::class, 'seo'])->name('admin.seo');
    Route::post('/seo/{id}/update', [AdminController::class, 'updateSeo'])->name('admin.seo.update');

    // Case Studies (Before & After) Management
    Route::get('/case-studies', [AdminController::class, 'caseStudies'])->name('admin.case_studies');
    Route::get('/case-studies/create', [AdminController::class, 'createCaseStudy'])->name('admin.case_studies.create');
    Route::post('/case-studies/create', [AdminController::class, 'storeCaseStudy'])->name('admin.case_studies.store');
    Route::get('/case-studies/{id}/edit', [AdminController::class, 'editCaseStudy'])->name('admin.case_studies.edit');
    Route::post('/case-studies/{id}/edit', [AdminController::class, 'updateCaseStudy'])->name('admin.case_studies.update');
    Route::delete('/case-studies/{id}', [AdminController::class, 'deleteCaseStudy'])->name('admin.case_studies.delete');

    // Home Page Care Categories (Structured Clinical & Aesthetic Care)
    Route::get('/care-categories', [AdminController::class, 'careCategories'])->name('admin.care_categories');
    Route::get('/care-categories/create', [AdminController::class, 'createCareCategory'])->name('admin.care_categories.create');
    Route::post('/care-categories/create', [AdminController::class, 'storeCareCategory'])->name('admin.care_categories.store');
    Route::get('/care-categories/{id}/edit', [AdminController::class, 'editCareCategory'])->name('admin.care_categories.edit');
    Route::post('/care-categories/{id}/edit', [AdminController::class, 'updateCareCategory'])->name('admin.care_categories.update');
    Route::delete('/care-categories/{id}', [AdminController::class, 'deleteCareCategory'])->name('admin.care_categories.delete');

    // Before & After Result Archives (Hair Restoration Archive / Skin & Trichology Evidence)
    Route::get('/result-archives', [AdminController::class, 'resultArchives'])->name('admin.result_archives');
    Route::get('/result-archives/create', [AdminController::class, 'createResultArchive'])->name('admin.result_archives.create');
    Route::post('/result-archives/create', [AdminController::class, 'storeResultArchive'])->name('admin.result_archives.store');
    Route::get('/result-archives/{id}/edit', [AdminController::class, 'editResultArchive'])->name('admin.result_archives.edit');
    Route::post('/result-archives/{id}/edit', [AdminController::class, 'updateResultArchive'])->name('admin.result_archives.update');
    Route::delete('/result-archives/{id}', [AdminController::class, 'deleteResultArchive'])->name('admin.result_archives.delete');

    // Home Page Follow Our Journey (Instagram Cards)
    Route::get('/journey-posts', [AdminController::class, 'journeyPosts'])->name('admin.journey_posts');
    Route::get('/journey-posts/create', [AdminController::class, 'createJourneyPost'])->name('admin.journey_posts.create');
    Route::post('/journey-posts/create', [AdminController::class, 'storeJourneyPost'])->name('admin.journey_posts.store');
    Route::get('/journey-posts/{id}/edit', [AdminController::class, 'editJourneyPost'])->name('admin.journey_posts.edit');
    Route::post('/journey-posts/{id}/edit', [AdminController::class, 'updateJourneyPost'])->name('admin.journey_posts.update');
    Route::delete('/journey-posts/{id}', [AdminController::class, 'deleteJourneyPost'])->name('admin.journey_posts.delete');

    // Testimonials Management
    Route::get('/testimonials', [AdminController::class, 'testimonials'])->name('admin.testimonials');
    Route::get('/testimonials/create', [AdminController::class, 'createTestimonial'])->name('admin.testimonials.create');
    Route::post('/testimonials/create', [AdminController::class, 'storeTestimonial'])->name('admin.testimonials.store');
    Route::get('/testimonials/{id}/edit', [AdminController::class, 'editTestimonial'])->name('admin.testimonials.edit');
    Route::post('/testimonials/{id}/edit', [AdminController::class, 'updateTestimonial'])->name('admin.testimonials.update');
    Route::delete('/testimonials/{id}', [AdminController::class, 'deleteTestimonial'])->name('admin.testimonials.delete');

    // Staff Users Management
    Route::get('/users', [AdminController::class, 'users'])->name('admin.users');
    Route::get('/users/create', [AdminController::class, 'createUser'])->name('admin.users.create');
    Route::post('/users/create', [AdminController::class, 'storeUser'])->name('admin.users.store');
    Route::get('/users/{id}/edit', [AdminController::class, 'editUser'])->name('admin.users.edit');
    Route::post('/users/{id}/edit', [AdminController::class, 'updateUser'])->name('admin.users.update');
    Route::delete('/users/{id}', [AdminController::class, 'deleteUser'])->name('admin.users.delete');
});
