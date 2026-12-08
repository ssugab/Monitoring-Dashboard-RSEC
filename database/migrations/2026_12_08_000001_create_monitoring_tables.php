<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('locations', function (Blueprint $table) {
            $table->id();
            $table->string('building_name');
            $table->string('floor_name');
            $table->string('room_name');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('device_references', function (Blueprint $table) {
            $table->id();
            $table->string('device_label');
            $table->string('device_category'); // komputer, jaringan, printer, finger_bpjs, webcam_bpjs, lainnya
            $table->foreignId('location_id')->constrained('locations')->cascadeOnDelete();
            $table->string('optional_asset_code')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('checklist_templates', function (Blueprint $table) {
            $table->id();
            $table->string('device_category')->unique();
            $table->string('name');
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('checklist_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('template_id')->constrained('checklist_templates')->cascadeOnDelete();
            $table->string('item_label');
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('maintenance_schedules', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->foreignId('location_id')->constrained('locations')->cascadeOnDelete();
            $table->foreignId('device_reference_id')->nullable()->constrained('device_references')->nullOnDelete();
            $table->string('device_category')->nullable();
            $table->string('frequency')->default('monthly'); // one_time, weekly, monthly, custom
            $table->integer('custom_interval_days')->nullable();
            $table->date('next_due_date');
            $table->string('status')->default('scheduled'); // scheduled, completed, cancelled
            $table->foreignId('assigned_to_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('monitoring_sessions', function (Blueprint $table) {
            $table->id();
            $table->string('session_code')->unique();
            $table->string('session_type'); // routine, assigned, follow_up, preventive_maintenance
            $table->date('session_date');
            $table->time('start_time')->nullable();
            $table->time('end_time')->nullable();
            $table->foreignId('inspector_id')->constrained('users');
            $table->foreignId('location_id')->constrained('locations');
            $table->string('assignment_reference')->nullable();
            $table->unsignedBigInteger('follow_up_finding_id')->nullable();
            $table->foreignId('maintenance_schedule_id')->nullable()->constrained('maintenance_schedules')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->string('status')->default('draft'); // draft, completed
            $table->timestamps();
        });

        Schema::create('inspection_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('session_id')->constrained('monitoring_sessions')->cascadeOnDelete();
            $table->foreignId('device_reference_id')->constrained('device_references');
            $table->string('device_label_snapshot');
            $table->string('device_category_snapshot');
            $table->string('location_snapshot');
            $table->string('inspection_result'); // normal, needs_attention, problem_found
            $table->text('notes')->nullable();
            $table->timestamp('inspected_at')->nullable();
            $table->foreignId('inspected_by')->constrained('users');
            $table->timestamps();
        });

        Schema::create('inspection_checklist_results', function (Blueprint $table) {
            $table->id();
            $table->foreignId('inspection_record_id')->constrained('inspection_records')->cascadeOnDelete();
            $table->foreignId('checklist_item_id')->nullable()->constrained('checklist_items')->nullOnDelete();
            $table->string('item_label_snapshot');
            $table->string('status')->default('not_checked'); // normal, needs_attention, problem, not_checked, na
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('findings', function (Blueprint $table) {
            $table->id();
            $table->string('finding_code')->unique();
            $table->foreignId('inspection_record_id')->constrained('inspection_records')->cascadeOnDelete();
            $table->foreignId('device_reference_id')->constrained('device_references');
            $table->foreignId('location_id')->constrained('locations');
            $table->string('issue_title');
            $table->text('issue_description');
            $table->string('issue_category'); // Hardware, Jaringan, Perangkat BPJS, Aplikasi SIMRS, Kelistrikan, Lainnya
            $table->string('impact_level')->default('medium'); // low, medium, high, critical
            $table->string('current_follow_up_status')->default('needs_follow_up'); // needs_follow_up, reported, in_progress, waiting, resolved, verified, reopened
            $table->text('resolution_notes')->nullable();
            $table->timestamp('resolved_at')->nullable();
            $table->foreignId('resolved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('finding_status_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('finding_id')->constrained('findings')->cascadeOnDelete();
            $table->string('previous_status')->nullable();
            $table->string('new_status');
            $table->foreignId('changed_by')->constrained('users');
            $table->timestamp('changed_at');
            $table->text('change_note')->nullable();
        });

        Schema::create('maintenance_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('maintenance_schedule_id')->constrained('maintenance_schedules')->cascadeOnDelete();
            $table->foreignId('monitoring_session_id')->constrained('monitoring_sessions')->cascadeOnDelete();
            $table->foreignId('executed_by')->constrained('users');
            $table->timestamp('executed_at');
            $table->text('summary_notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('maintenance_records');
        Schema::dropIfExists('finding_status_histories');
        Schema::dropIfExists('findings');
        Schema::dropIfExists('inspection_checklist_results');
        Schema::dropIfExists('inspection_records');
        Schema::dropIfExists('monitoring_sessions');
        Schema::dropIfExists('maintenance_schedules');
        Schema::dropIfExists('checklist_items');
        Schema::dropIfExists('checklist_templates');
        Schema::dropIfExists('device_references');
        Schema::dropIfExists('locations');
    }
};
