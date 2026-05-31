<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SoItem extends Model
{
    protected $fillable = ['so_upload_id', 'no', 'nama_barang', 'type', 'qty'];

    public function soUpload(): BelongsTo
    {
        return $this->belongsTo(SoUpload::class);
    }
}
