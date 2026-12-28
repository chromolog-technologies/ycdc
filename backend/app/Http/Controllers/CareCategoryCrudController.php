<?php

namespace App\Http\Controllers;

use App\Models\CareCategory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class CareCategoryCrudController extends Controller
{
    public function index()
    {
        return response()->json(
            CareCategory::orderBy('sort_order')->orderBy('id')->get()
        );
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'id' => 'required|string|max:100',
            'tab_label' => 'required|string|max:255',
            'protocol_title' => 'required|string|max:255',
            'protocol_desc' => 'required|string',
            'protocol_image' => 'nullable|string|max:500',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'services' => 'nullable',
            'sort_order' => 'nullable|integer',
            'active' => 'nullable',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $id = Str::slug($request->id ?: $request->tab_label);
        if (!$id) {
            return response()->json(['errors' => ['id' => ['Please provide a valid category key.']]], 422);
        }

        if (CareCategory::where('id', $id)->exists()) {
            return response()->json(['errors' => ['id' => ['The care category ID is already taken.']]], 422);
        }

        $services = $this->parseServices($request->input('services'));
        $imagePath = $this->storeImage($request, $id) ?? ($request->filled('protocol_image') ? $request->input('protocol_image') : null);
        $active = filter_var($request->input('active', true), FILTER_VALIDATE_BOOLEAN);

        $category = CareCategory::create([
            'id' => $id,
            'tab_label' => $request->input('tab_label'),
            'protocol_title' => $request->input('protocol_title'),
            'protocol_desc' => $request->input('protocol_desc'),
            'protocol_image' => $imagePath,
            'services' => $services,
            'sort_order' => (int) $request->input('sort_order', 0),
            'active' => $active,
        ]);

        return response()->json(['success' => true, 'data' => $category]);
    }

    public function show($id)
    {
        return response()->json(CareCategory::findOrFail($id));
    }

    public function update(Request $request, $id)
    {
        $category = CareCategory::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'tab_label' => 'required|string|max:255',
            'protocol_title' => 'required|string|max:255',
            'protocol_desc' => 'required|string',
            'protocol_image' => 'nullable|string|max:500',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'services' => 'nullable',
            'sort_order' => 'nullable|integer',
            'active' => 'nullable',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $services = $request->has('services')
            ? $this->parseServices($request->input('services'))
            : ($category->services ?? []);

        $uploaded = $this->storeImage($request, $id);
        $imagePath = $uploaded ?? ($request->filled('protocol_image') ? $request->input('protocol_image') : $category->protocol_image);
        $active = filter_var($request->input('active', $category->active), FILTER_VALIDATE_BOOLEAN);

        $category->update([
            'tab_label' => $request->input('tab_label'),
            'protocol_title' => $request->input('protocol_title'),
            'protocol_desc' => $request->input('protocol_desc'),
            'protocol_image' => $imagePath,
            'services' => $services,
            'sort_order' => $request->has('sort_order') ? (int) $request->input('sort_order', 0) : $category->sort_order,
            'active' => $active,
        ]);

        return response()->json(['success' => true, 'data' => $category]);
    }

    public function destroy($id)
    {
        $category = CareCategory::findOrFail($id);
        $category->delete();

        return response()->json(['success' => true]);
    }

    private function parseServices(mixed $raw): array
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
            if (!is_array($item)) {
                continue;
            }
            $title = trim((string) ($item['title'] ?? ''));
            $desc = trim((string) ($item['desc'] ?? ''));
            $serviceId = trim((string) ($item['serviceId'] ?? ''));

            if ($title === '' && $desc === '') {
                continue;
            }

            $items[] = [
                'title' => $title,
                'desc' => $desc,
                'serviceId' => $serviceId,
            ];
        }

        return $items;
    }

    private function storeImage(Request $request, string $slug): ?string
    {
        if (!$request->hasFile('image')) {
            return null;
        }

        $file = $request->file('image');
        $imageName = time() . '_' . Str::slug($slug) . '.' . $file->guessExtension();
        $file->move(public_path('uploads/care-categories'), $imageName);

        return '/uploads/care-categories/' . $imageName;
    }
}
