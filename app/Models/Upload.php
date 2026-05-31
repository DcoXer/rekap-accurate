<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Upload extends Model
{
    protected $fillable = ['category_id', 'original_filename', 'stored_path', 'period_date', 'status'];

    protected $casts = [
        'period_date' => 'date',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function summaryItems(): HasMany
    {
        return $this->hasMany(SummaryItem::class);
    }
}
