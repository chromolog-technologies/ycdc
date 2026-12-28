<?php

namespace App\Models;

use App\Models\Concerns\HasAssetUrls;
use Illuminate\Database\Eloquent\Model;

class CareCategory extends Model
{
    use HasAssetUrls;

    protected array $assetUrls = ['protocol_image' => 'protocol_image_url'];

    protected $guarded = [];
    public $incrementing = false;
    protected $keyType = 'string';

    protected $casts = [
        'services' => 'array',
        'sort_order' => 'integer',
        'active' => 'boolean',
    ];
}
