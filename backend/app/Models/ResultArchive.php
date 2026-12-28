<?php

namespace App\Models;

use App\Models\Concerns\HasAssetUrls;
use Illuminate\Database\Eloquent\Model;

class ResultArchive extends Model
{
    protected $guarded = [];
    public $incrementing = false;
    protected $keyType = 'string';

    protected $casts = [
        'images' => 'array',
        'sort_order' => 'integer',
        'active' => 'boolean',
    ];

    public function toArray()
    {
        $data = parent::toArray();

        if (is_array($data['images'] ?? null)) {
            $data['images'] = array_map(function ($item) {
                if (is_string($item)) {
                    $path = $item;
                    return [
                        'path' => $path,
                        'url' => HasAssetUrls::assetUrl($path),
                        'alt' => '',
                        'caption' => '',
                    ];
                }
                $path = $item['path'] ?? $item['url'] ?? '';
                return [
                    'path' => $path,
                    'url' => HasAssetUrls::assetUrl($path),
                    'alt' => $item['alt'] ?? '',
                    'caption' => $item['caption'] ?? '',
                ];
            }, $data['images']);
        }

        return $data;
    }
}
