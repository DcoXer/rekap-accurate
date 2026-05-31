<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('summary_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('upload_id')->constrained()->cascadeOnDelete();
            $table->integer('no');
            $table->string('nama_barang');
            $table->string('kode_ref')->nullable();
            $table->integer('qty')->default(0);
            $table->decimal('nilai_satuan', 20, 2)->nullable();
            $table->decimal('total_nilai', 20, 2)->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('summary_items');
    }
};
