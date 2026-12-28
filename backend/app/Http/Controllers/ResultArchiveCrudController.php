<?php

namespace App\Http\Controllers;

use App\Models\ResultArchive;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class ResultArchiveCrudController extends Controller
{
    public function index()
    {
        return response()->json(
            ResultArchive::orderBy('sort_order')->orderBy('id')->get()
        );
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'id' => 'required|string|max:100',
            'badge' => 'required|string|max:255',
            'title' => 'required|string|max:255',
            'title_highlight' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'images' => 'nullable',
            'new_images' => 'nullable|array',
            'new_images.*' => 'image|mimes:jpeg,png,jpg,webp|max:2048',
            'new_captions' => 'nullable|array',
            'new_alts' => 'nullable|array',
            'sort_order' => 'nullable|integer',
            'active' => 'nullable',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $id = Str::slug($request->id ?: $request->badge);
        if (!$id) {
            return response()->json(['errors' => ['id' => ['Please provide a valid archive ID.']]], 422);
        }

        if (ResultArchive::where('id', $id)->exists()) {
            return response()->json(['errors' => ['id' => ['The result archive ID is already taken.']]], 422);
        }

        $images = $this->parseImages($request->input('images'));
        $images = array_merge($images, $this->storeUploadedImages($request, $id));
        $active = filter_var($request->input('active', true), FILTER_VALIDATE_BOOLEAN);

        $archive = ResultArchive::create([
            'id' => $id,
            'badge' => $request->input('badge'),
            'title' => $request->input('title'),
            'title_highlight' => $request->input('title_highlight'),
            'description' => $request->input('description'),
            'images' => $images,
            'sort_order' => (int) $request->input('sort_order', 0),
            'active' => $active,
        ]);

        return response()->json(['success' => true, 'data' => $archive]);
    }

    public function show($id)
    {
        return response()->json(ResultArchive::findOrFail($id));
    }

    public function update(Request $request, $id)
    {
        $archive = ResultArchive::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'badge' => 'required|string|max:255',
            'title' => 'required|string|max:255',
            'title_highlight' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'images' => 'nullable',
            'new_images' => 'nullable|array',
            'new_images.*' => 'image|mimes:jpeg,png,jpg,webp|max:2048',
            'new_captions' => 'nullable|array',
            'new_alts' => 'nullable|array',
            'sort_order' => 'nullable|integer',
            'active' => 'nullable',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $images = $request->has('images')
            ? $this->parseImages($request->input('images'))
            : ($archive->images ?? []);

        $uploaded = $this->storeUploadedImages($request, $id);
        $images = array_merge($images, $uploaded);
        $active = filter_var($request->input('active', $archive->active), FILTER_VALIDATE_BOOLEAN);

        $archive->update([
            'badge' => $request->input('badge'),
            'title' => $request->input('title'),
            'title_highlight' => $request->input('title_highlight'),
            'description' => $request->input('description'),
            'images' => $images,
            'sort_order' => $request->has('sort_order') ? (int) $request->input('sort_order', 0) : $archive->sort_order,
            'active' => $active,
        ]);

        return response()->json(['success' => true, 'data' => $archive]);
    }

    public function destroy($id)
    {
        $archive = ResultArchive::findOrFail($id);
        $archive->delete();

        return response()->json(['success' => true]);
    }

    private function parseImages(mixed $raw): array
    {
        if (is_string($raw)) {
            $decoded = json_decode($raw, true);
            $raw = is_array($decoded) ? $decoded : [];
        }

        if (!is_array($raw)) {
            return [];
        }

        $items = [];
        foreach ($raw as $item) {
            if (is_string($item)) {
                $path = trim($item);
                if ($path === '') {
                    continue;
                }
                $items[] = [
                    'path' => $path,
                    'alt' => '',
                    'caption' => '',
                ];
                continue;
            }

            if (!is_array($item)) {
                continue;
            }

            $path = trim((string) ($item['path'] ?? $item['url'] ?? ''));
            if ($path === '') {
                continue;
            }

            $items[] = [
                'path' => $path,
                'alt' => trim((string) ($item['alt'] ?? '')),
                'caption' => trim((string) ($item['caption'] ?? '')),
            ];
        }

        return $items;
    }

    private function storeUploadedImages(Request $request, string $slug): array
    {
        if (!$request->hasFile('new_images')) {
            return [];
        }

        $files = $request->file('new_images');
        $captions = $request->input('new_captions', []);
        $alts = $request->input('new_alts', []);
        $saved = [];

        foreach ($files as $idx => $file) {
            $fileName = time() . '_' . $idx . '_' . Str::slug($slug) . '.' . $file->guessExtension();
            $file->move(public_path('uploads/result-archives'), $fileName);
            $saved[] = [
                'path' => '/uploads/result-archives/' . $fileName,
                'alt' => trim((string) ($alts[$idx] ?? '')),
                'caption' => trim((string) ($captions[$idx] ?? '')),
            ];
        }

        return $saved;
    }
}
