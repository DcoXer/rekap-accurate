<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SoUpload extends Model
{
    protected $fillable = ['category_id', 'original_filename', 'stored_path', 'period_date'];

    protected $casts = ['period_date' => 'date'];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function soItems(): HasMany
    {
        return $this->hasMany(SoItem::class);
    }
}
