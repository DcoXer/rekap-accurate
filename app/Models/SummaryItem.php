<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SummaryItem extends Model
{
    protected $fillable = ['upload_id', 'no', 'nama_barang', 'kode_ref', 'qty', 'nilai_satuan', 'total_nilai'];

    protected $casts = [
        'nilai_satuan' => 'float',
        'total_nilai' => 'float',
        'qty' => 'integer',
        'no' => 'integer',
    ];

    public function upload(): BelongsTo
    {
        return $this->belongsTo(Upload::class);
    }
}
