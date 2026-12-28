<?php

namespace App\Http\Controllers;

use App\Models\JourneyPost;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class JourneyPostCrudController extends Controller
{
    public function index()
    {
        return response()->json(
            JourneyPost::orderBy('sort_order')->orderBy('id')->get()
        );
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'alt' => 'nullable|string|max:255',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'image_path' => 'nullable|string|max:500',
            'link_url' => 'nullable|url|max:500',
            'sort_order' => 'nullable|integer',
            'active' => 'nullable',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $imagePath = $this->storeImage($request, $request->input('title'))
            ?? ($request->filled('image_path') ? $request->input('image_path') : null);

        if (!$imagePath) {
            return response()->json(['errors' => ['image' => ['Please upload an image or provide an image path.']]], 422);
        }

        $post = JourneyPost::create([
            'title' => $request->input('title'),
            'alt' => $request->input('alt') ?: $request->input('title'),
            'image_path' => $imagePath,
            'link_url' => $request->input('link_url') ?: 'https://www.instagram.com/ycdc_in/',
            'sort_order' => (int) $request->input('sort_order', 0),
            'active' => filter_var($request->input('active', true), FILTER_VALIDATE_BOOLEAN),
        ]);

        return response()->json(['success' => true, 'data' => $post]);
    }

    public function show($id)
    {
        return response()->json(JourneyPost::findOrFail($id));
    }

    public function update(Request $request, $id)
    {
        $post = JourneyPost::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'alt' => 'nullable|string|max:255',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'image_path' => 'nullable|string|max:500',
            'link_url' => 'nullable|url|max:500',
            'sort_order' => 'nullable|integer',
            'active' => 'nullable',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $uploaded = $this->storeImage($request, $request->input('title'));
        $imagePath = $uploaded ?? ($request->filled('image_path') ? $request->input('image_path') : $post->image_path);

        $post->update([
            'title' => $request->input('title'),
            'alt' => $request->input('alt') ?: $request->input('title'),
            'image_path' => $imagePath,
            'link_url' => $request->input('link_url') ?: $post->link_url,
            'sort_order' => $request->has('sort_order') ? (int) $request->input('sort_order', 0) : $post->sort_order,
            'active' => filter_var($request->input('active', $post->active), FILTER_VALIDATE_BOOLEAN),
        ]);

        return response()->json(['success' => true, 'data' => $post]);
    }

    public function destroy($id)
    {
        $post = JourneyPost::findOrFail($id);
        $post->delete();

        return response()->json(['success' => true]);
    }

    private function storeImage(Request $request, string $title): ?string
    {
        if (!$request->hasFile('image')) {
            return null;
        }

        $file = $request->file('image');
        $fileName = time() . '_' . Str::slug($title) . '.' . $file->guessExtension();
        $file->move(public_path('uploads/journey'), $fileName);

        return '/uploads/journey/' . $fileName;
    }
}
