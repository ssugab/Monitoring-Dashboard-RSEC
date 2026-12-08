<?php

namespace Database\Seeders;

use App\Models\ChecklistItem;
use App\Models\ChecklistTemplate;
use App\Models\DeviceReference;
use App\Models\Finding;
use App\Models\FindingStatusHistory;
use App\Models\InspectionChecklistResult;
use App\Models\InspectionRecord;
use App\Models\Location;
use App\Models\MaintenanceRecord;
use App\Models\MaintenanceSchedule;
use App\Models\MonitoringSession;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $password = Hash::make('password123');

        $teknisi1 = User::create([
            'name' => 'Andi Pratama',
            'username' => 'teknisi',
            'email' => 'andi.pratama@rsud.local',
            'password' => $password,
            'role' => 'technician',
            'is_active' => true,
        ]);

        $teknisi2 = User::create([
            'name' => 'Rizky Maulana',
            'username' => 'rizky',
            'email' => 'rizky.maulana@rsud.local',
            'password' => $password,
            'role' => 'technician',
            'is_active' => true,
        ]);

        $mentor = User::create([
            'name' => 'Budi Santoso, M.Kom',
            'username' => 'mentor',
            'email' => 'budi.santoso@rsud.local',
            'password' => $password,
            'role' => 'supervisor',
            'is_active' => true,
        ]);

        $admin = User::create([
            'name' => 'Siti Rahmawati',
            'username' => 'admin',
            'email' => 'siti.rahmawati@rsud.local',
            'password' => $password,
            'role' => 'admin',
            'is_active' => true,
        ]);

        // 2. Locations
        $locPoliAnak = Location::create([
            'building_name' => 'Gedung Rawat Jalan',
            'floor_name' => 'Lantai 1',
            'room_name' => 'Poli Anak',
        ]);
        $locLoketSep = Location::create([
            'building_name' => 'Gedung Rawat Jalan',
            'floor_name' => 'Lantai 1',
            'room_name' => 'Loket Pendaftaran & SEP BPJS',
        ]);
        $locPoliDalam = Location::create([
            'building_name' => 'Gedung Rawat Jalan',
            'floor_name' => 'Lantai 2',
            'room_name' => 'Poli Penyakit Dalam',
        ]);
        $locIgd = Location::create([
            'building_name' => 'Gedung IGD',
            'floor_name' => 'Lantai 1',
            'room_name' => 'Ruang Triase & Nurse Station IGD',
        ]);
        $locFarmasi = Location::create([
            'building_name' => 'Gedung Penunjang',
            'floor_name' => 'Lantai 1',
            'room_name' => 'Instalasi Farmasi Rawat Jalan',
        ]);
        $locServer = Location::create([
            'building_name' => 'Gedung Manajemen',
            'floor_name' => 'Lantai 2',
            'room_name' => 'Ruang Server & NOC',
        ]);

        // 3. Checklist Templates & Items (PRD Section 4.2)
        $templatesData = [
            'komputer' => [
                'name' => 'Checklist Komputer / PC',
                'description' => 'Pemeriksaan fisik, daya, performa, penyimpanan, jaringan, dan akses SIMRS.',
                'items' => [
                    'Kondisi fisik casing, monitor, keyboard, dan mouse',
                    'Daya listrik & proses startup / boot sistem',
                    'Performa umum sistem (CPU/RAM tidak hang/lambat)',
                    'Kapasitas penyimpanan (disk space mencukupi)',
                    'Koneksi jaringan LAN/Wi-Fi stabil',
                    'Akses aplikasi SIMRS / PACS / HINTS berjalan normal',
                ],
            ],
            'jaringan' => [
                'name' => 'Checklist Perangkat Jaringan',
                'description' => 'Pemeriksaan switch, access point, lampu indikator, dan konektivitas.',
                'items' => [
                    'Kondisi fisik switch / access point / router',
                    'Lampu indikator power dan port link normal',
                    'Kondisi kabel LAN, patch cord, dan konektor RJ45',
                    'Verifikasi konektivitas jaringan lokal (SIMRS) & internet',
                ],
            ],
            'printer' => [
                'name' => 'Checklist Printer',
                'description' => 'Pemeriksaan fisik, kertas, paper jam, cetak lokal, dan printer sharing.',
                'items' => [
                    'Kondisi fisik printer dan kabel data/power',
                    'Status daya dan lampu indikator (tidak blinking error)',
                    'Ketersediaan kertas & tinta/toner mencukupi',
                    'Pemeriksaan bebas paper jam / roller bersih',
                    'Fungsi cetak lokal (test print) berhasil',
                    'Fungsi printer sharing antar PC poli berjalan',
                ],
            ],
            'finger_bpjs' => [
                'name' => 'Checklist Finger BPJS',
                'description' => 'Pemeriksaan scanner sidik jari untuk validasi peserta BPJS.',
                'items' => [
                    'Kondisi fisik scanner & kabel USB tidak longgar',
                    'Lampu indikator sensor menyala normal',
                    'Deteksi perangkat di Device Manager PC',
                    'Uji pembacaan sidik jari pada aplikasi BPJS (VClaim/Finger)',
                ],
            ],
            'webcam_bpjs' => [
                'name' => 'Checklist Webcam BPJS (FRISTA)',
                'description' => 'Pemeriksaan kamera validasi wajah FRISTA BPJS.',
                'items' => [
                    'Kondisi fisik webcam, dudukan, & kabel USB',
                    'Deteksi kamera di sistem operasi & browser',
                    'Kualitas & fokus tangkapan gambar untuk validasi wajah (FRISTA)',
                ],
            ],
            'lainnya' => [
                'name' => 'Checklist Perangkat Lainnya (UPS / Antrian)',
                'description' => 'Pemeriksaan perangkat pendukung seperti UPS, TV Antrian, atau Barcode Scanner.',
                'items' => [
                    'Kondisi fisik perangkat & kabel daya',
                    'Fungsi utama perangkat berjalan sesuai peruntukan',
                    'Indikator status / baterai (jika UPS) dalam kondisi normal',
                ],
            ],
        ];

        $templateItemsMap = [];
        foreach ($templatesData as $category => $tpl) {
            $template = ChecklistTemplate::create([
                'device_category' => $category,
                'name' => $tpl['name'],
                'description' => $tpl['description'],
                'is_active' => true,
            ]);
            $templateItemsMap[$category] = [];
            foreach ($tpl['items'] as $idx => $label) {
                $templateItemsMap[$category][] = ChecklistItem::create([
                    'template_id' => $template->id,
                    'item_label' => $label,
                    'sort_order' => $idx + 1,
                    'is_active' => true,
                ]);
            }
        }

        // 4. Device References
        $devices = [
            // Poli Anak
            ['PC-POLIANAK-01', 'komputer', $locPoliAnak->id, 'RSUD-IT-101'],
            ['PC-POLIANAK-02', 'komputer', $locPoliAnak->id, 'RSUD-IT-102'],
            ['PRN-POLIANAK-01', 'printer', $locPoliAnak->id, 'RSUD-IT-103'],
            ['SW-RJ-LT1-A', 'jaringan', $locPoliAnak->id, 'RSUD-NET-011'],
            // Loket SEP BPJS
            ['PC-SEP-01', 'komputer', $locLoketSep->id, 'RSUD-IT-201'],
            ['PC-SEP-02', 'komputer', $locLoketSep->id, 'RSUD-IT-202'],
            ['PRN-SEP-01', 'printer', $locLoketSep->id, 'RSUD-IT-203'],
            ['FNG-SEP-01', 'finger_bpjs', $locLoketSep->id, 'RSUD-BPJS-01'],
            ['WBC-SEP-01', 'webcam_bpjs', $locLoketSep->id, 'RSUD-BPJS-02'],
            // Poli Penyakit Dalam
            ['PC-POLIDALAM-01', 'komputer', $locPoliDalam->id, 'RSUD-IT-301'],
            ['PRN-POLIDALAM-01', 'printer', $locPoliDalam->id, 'RSUD-IT-302'],
            ['FNG-POLIDALAM-01', 'finger_bpjs', $locPoliDalam->id, 'RSUD-BPJS-03'],
            ['WBC-POLIDALAM-01', 'webcam_bpjs', $locPoliDalam->id, 'RSUD-BPJS-04'],
            // IGD
            ['PC-IGD-TRIASE-01', 'komputer', $locIgd->id, 'RSUD-IGD-01'],
            ['PC-IGD-NS-02', 'komputer', $locIgd->id, 'RSUD-IGD-02'],
            ['PRN-IGD-01', 'printer', $locIgd->id, 'RSUD-IGD-03'],
            ['AP-IGD-01', 'jaringan', $locIgd->id, 'RSUD-NET-021'],
            ['UPS-IGD-01', 'lainnya', $locIgd->id, 'RSUD-UPS-01'],
            // Farmasi
            ['PC-FARMASI-01', 'komputer', $locFarmasi->id, 'RSUD-FRM-01'],
            ['PRN-ETIKET-01', 'printer', $locFarmasi->id, 'RSUD-FRM-02'],
            // Server
            ['SW-CORE-01', 'jaringan', $locServer->id, 'RSUD-CORE-01'],
            ['UPS-SERVER-01', 'lainnya', $locServer->id, 'RSUD-UPS-02'],
        ];

        $deviceMap = [];
        foreach ($devices as [$label, $cat, $locId, $code]) {
            $deviceMap[$label] = DeviceReference::create([
                'device_label' => $label,
                'device_category' => $cat,
                'location_id' => $locId,
                'optional_asset_code' => $code,
                'is_active' => true,
            ]);
        }

        // Helper to create full checklist results
        $createChecklist = function (InspectionRecord $rec, string $category, string $overallStatus) use ($templateItemsMap) {
            $items = $templateItemsMap[$category] ?? [];
            foreach ($items as $i => $item) {
                $itemStatus = 'normal';
                if ($overallStatus === 'problem_found' && $i === count($items) - 1) {
                    $itemStatus = 'problem';
                } elseif ($overallStatus === 'needs_attention' && $i === 0) {
                    $itemStatus = 'needs_attention';
                }
                InspectionChecklistResult::create([
                    'inspection_record_id' => $rec->id,
                    'checklist_item_id' => $item->id,
                    'item_label_snapshot' => $item->item_label,
                    'status' => $itemStatus,
                ]);
            }
        };

        $today = Carbon::today(); // 2026-12-08

        // 5. Maintenance Schedules
        $sched1 = MaintenanceSchedule::create([
            'title' => 'Pembersihan & Kalibrasi Printer Loket SEP',
            'location_id' => $locLoketSep->id,
            'device_reference_id' => $deviceMap['PRN-SEP-01']->id,
            'device_category' => 'printer',
            'frequency' => 'monthly',
            'next_due_date' => $today->copy()->subDays(2)->toDateString(), // Overdue
            'status' => 'scheduled',
            'assigned_to_id' => $teknisi1->id,
            'notes' => 'Bersihkan roller dan cek head cetak thermal/inkjet.',
        ]);

        $sched2 = MaintenanceSchedule::create([
            'title' => 'Pengecekan Backup Baterai UPS IGD',
            'location_id' => $locIgd->id,
            'device_reference_id' => $deviceMap['UPS-IGD-01']->id,
            'device_category' => 'lainnya',
            'frequency' => 'weekly',
            'next_due_date' => $today->toDateString(), // Due today
            'status' => 'scheduled',
            'assigned_to_id' => $teknisi2->id,
            'notes' => 'Pastikan kapasitas baterai UPS di atas 80% dan tidak bunyi alarm.',
        ]);

        $sched3 = MaintenanceSchedule::create([
            'title' => 'Audit Kabel & Port Core Switch NOC',
            'location_id' => $locServer->id,
            'device_reference_id' => $deviceMap['SW-CORE-01']->id,
            'device_category' => 'jaringan',
            'frequency' => 'monthly',
            'next_due_date' => $today->copy()->addDays(5)->toDateString(), // Scheduled
            'status' => 'scheduled',
            'assigned_to_id' => $teknisi1->id,
            'notes' => 'Cek suhu rak, kerapihan patch cord, dan lampu link.',
        ]);

        $sched4 = MaintenanceSchedule::create([
            'title' => 'Preventive Maintenance PC Poli Anak',
            'location_id' => $locPoliAnak->id,
            'device_category' => 'komputer',
            'frequency' => 'monthly',
            'next_due_date' => $today->copy()->subDays(10)->toDateString(),
            'status' => 'completed',
            'assigned_to_id' => $teknisi1->id,
            'notes' => 'Disk cleanup, update antivirus, dan cek koneksi SIMRS.',
        ]);

        // 6. Historical Sessions & Findings (across last month & today)
        // Session 1: 10 days ago (Poli Anak - Preventive Maintenance completed)
        $s1 = MonitoringSession::create([
            'session_code' => 'MON-20261128-001',
            'session_type' => 'preventive_maintenance',
            'session_date' => $today->copy()->subDays(10)->toDateString(),
            'start_time' => '08:00',
            'end_time' => '08:45',
            'inspector_id' => $teknisi1->id,
            'location_id' => $locPoliAnak->id,
            'maintenance_schedule_id' => $sched4->id,
            'notes' => 'Maintenance rutin bulanan Poli Anak selesai tanpa kendala.',
            'status' => 'completed',
        ]);
        MaintenanceRecord::create([
            'maintenance_schedule_id' => $sched4->id,
            'monitoring_session_id' => $s1->id,
            'executed_by' => $teknisi1->id,
            'executed_at' => $today->copy()->subDays(10)->setTime(8, 45),
            'summary_notes' => 'Semua PC dan printer Poli Anak dalam kondisi bersih dan optimal.',
        ]);
        foreach (['PC-POLIANAK-01', 'PC-POLIANAK-02', 'PRN-POLIANAK-01', 'SW-RJ-LT1-A'] as $lbl) {
            $dev = $deviceMap[$lbl];
            $rec = InspectionRecord::create([
                'session_id' => $s1->id,
                'device_reference_id' => $dev->id,
                'device_label_snapshot' => $dev->device_label,
                'device_category_snapshot' => $dev->device_category,
                'location_snapshot' => $locPoliAnak->full_name,
                'inspection_result' => 'normal',
                'notes' => 'Siap melayani pasien.',
                'inspected_at' => $today->copy()->subDays(10)->setTime(8, 30),
                'inspected_by' => $teknisi1->id,
            ]);
            $createChecklist($rec, $dev->device_category, 'normal');
        }

        // Session 2: 14 days ago (Loket SEP - PRN-SEP-01 problem, resolved & verified)
        $s2 = MonitoringSession::create([
            'session_code' => 'MON-20261124-001',
            'session_type' => 'routine',
            'session_date' => $today->copy()->subDays(14)->toDateString(),
            'start_time' => '07:30',
            'end_time' => '08:00',
            'inspector_id' => $teknisi1->id,
            'location_id' => $locLoketSep->id,
            'notes' => 'Patroli kesiapan pagi Loket SEP.',
            'status' => 'completed',
        ]);
        $r2Prn = InspectionRecord::create([
            'session_id' => $s2->id,
            'device_reference_id' => $deviceMap['PRN-SEP-01']->id,
            'device_label_snapshot' => 'PRN-SEP-01',
            'device_category_snapshot' => 'printer',
            'location_snapshot' => $locLoketSep->full_name,
            'inspection_result' => 'problem_found',
            'notes' => 'Paper jam berulang saat cetak SEP.',
            'inspected_at' => $today->copy()->subDays(14)->setTime(7, 40),
            'inspected_by' => $teknisi1->id,
        ]);
        $createChecklist($r2Prn, 'printer', 'problem_found');

        $f1 = Finding::create([
            'finding_code' => 'TMN-20261124-001',
            'inspection_record_id' => $r2Prn->id,
            'device_reference_id' => $deviceMap['PRN-SEP-01']->id,
            'location_id' => $locLoketSep->id,
            'issue_title' => 'Printer SEP mengalami paper jam berulang',
            'issue_description' => 'Kertas tersangkut di roller penarik saat antrian loket 1 padat.',
            'issue_category' => 'Hardware',
            'impact_level' => 'high',
            'current_follow_up_status' => 'verified',
            'resolution_notes' => 'Roller penarik dibersihkan dengan cairan pembersih dan serpihan kertas dikeluarkan.',
            'resolved_at' => $today->copy()->subDays(13)->setTime(10, 0),
            'resolved_by' => $teknisi1->id,
            'verified_at' => $today->copy()->subDays(13)->setTime(14, 0),
            'verified_by' => $mentor->id,
        ]);
        FindingStatusHistory::insert([
            [
                'finding_id' => $f1->id,
                'previous_status' => null,
                'new_status' => 'needs_follow_up',
                'changed_by' => $teknisi1->id,
                'changed_at' => $today->copy()->subDays(14)->setTime(7, 40),
                'change_note' => 'Temuan otomatis tercatat dari sesi monitoring pagi.',
            ],
            [
                'finding_id' => $f1->id,
                'previous_status' => 'needs_follow_up',
                'new_status' => 'reported',
                'changed_by' => $teknisi1->id,
                'changed_at' => $today->copy()->subDays(14)->setTime(7, 50),
                'change_note' => 'Dilaporkan ke grup WA Tim IT RSUD.',
            ],
            [
                'finding_id' => $f1->id,
                'previous_status' => 'reported',
                'new_status' => 'in_progress',
                'changed_by' => $teknisi1->id,
                'changed_at' => $today->copy()->subDays(14)->setTime(9, 0),
                'change_note' => 'Pembongkaran casing dan pembersihan roller.',
            ],
            [
                'finding_id' => $f1->id,
                'previous_status' => 'in_progress',
                'new_status' => 'resolved',
                'changed_by' => $teknisi1->id,
                'changed_at' => $today->copy()->subDays(13)->setTime(10, 0),
                'change_note' => 'Roller penarik dibersihkan dan uji cetak 10 lembar lancar.',
            ],
            [
                'finding_id' => $f1->id,
                'previous_status' => 'resolved',
                'new_status' => 'verified',
                'changed_by' => $mentor->id,
                'changed_at' => $today->copy()->subDays(13)->setTime(14, 0),
                'change_note' => 'Diverifikasi langsung di Loket SEP 1, hasil cetak normal.',
            ],
        ]);

        // Session 3: 3 days ago (IGD - AP-IGD-01 needs_attention, PC-IGD-TRIASE-01 normal, PRN-IGD-01 normal)
        $s3 = MonitoringSession::create([
            'session_code' => 'MON-20261205-001',
            'session_type' => 'assigned',
            'session_date' => $today->copy()->subDays(3)->toDateString(),
            'start_time' => '09:00',
            'end_time' => '09:35',
            'inspector_id' => $teknisi2->id,
            'location_id' => $locIgd->id,
            'assignment_reference' => 'Penugasan Mentor #042 - Cek stabilitas Wi-Fi IGD',
            'notes' => 'Pengecekan sinyal Access Point IGD pasca laporan perawat.',
            'status' => 'completed',
        ]);
        $r3Ap = InspectionRecord::create([
            'session_id' => $s3->id,
            'device_reference_id' => $deviceMap['AP-IGD-01']->id,
            'device_label_snapshot' => 'AP-IGD-01',
            'device_category_snapshot' => 'jaringan',
            'location_snapshot' => $locIgd->full_name,
            'inspection_result' => 'needs_attention',
            'notes' => 'Konektor RJ45 agak longgar bila tersenggol.',
            'inspected_at' => $today->copy()->subDays(3)->setTime(9, 15),
            'inspected_by' => $teknisi2->id,
        ]);
        $createChecklist($r3Ap, 'jaringan', 'needs_attention');

        $f2 = Finding::create([
            'finding_code' => 'TMN-20261205-001',
            'inspection_record_id' => $r3Ap->id,
            'device_reference_id' => $deviceMap['AP-IGD-01']->id,
            'location_id' => $locIgd->id,
            'issue_title' => 'Konektor RJ45 Access Point IGD longgar',
            'issue_description' => 'Klip pengunci RJ45 patah sehingga koneksi berpotensi putus jika kabel bergerak.',
            'issue_category' => 'Jaringan',
            'impact_level' => 'medium',
            'current_follow_up_status' => 'in_progress',
        ]);
        FindingStatusHistory::insert([
            [
                'finding_id' => $f2->id,
                'previous_status' => null,
                'new_status' => 'needs_follow_up',
                'changed_by' => $teknisi2->id,
                'changed_at' => $today->copy()->subDays(3)->setTime(9, 15),
                'change_note' => 'Temuan dicatat saat inspeksi penugasan IGD.',
            ],
            [
                'finding_id' => $f2->id,
                'previous_status' => 'needs_follow_up',
                'new_status' => 'reported',
                'changed_by' => $teknisi2->id,
                'changed_at' => $today->copy()->subDays(3)->setTime(9, 40),
                'change_note' => 'Sudah dilaporkan ke grup WA IT.',
            ],
            [
                'finding_id' => $f2->id,
                'previous_status' => 'reported',
                'new_status' => 'in_progress',
                'changed_by' => $teknisi2->id,
                'changed_at' => $today->copy()->subDays(2)->setTime(10, 0),
                'change_note' => 'Sedang menyiapkan crimping ulang konektor RJ45 baru.',
            ],
        ]);

        // Session 4: Today 07:30 WIB (Loket SEP - Patroli Pagi, FNG-SEP-01 & PRN-SEP-01 bermasalah)
        $s4 = MonitoringSession::create([
            'session_code' => 'MON-20261208-001',
            'session_type' => 'routine',
            'session_date' => $today->toDateString(),
            'start_time' => '07:30',
            'end_time' => '08:05',
            'inspector_id' => $teknisi1->id,
            'location_id' => $locLoketSep->id,
            'notes' => 'Patroli rutin pagi sebelum jam buka loket pendaftaran.',
            'status' => 'completed',
        ]);

        foreach (['PC-SEP-01', 'PC-SEP-02', 'WBC-SEP-01'] as $lbl) {
            $dev = $deviceMap[$lbl];
            $rec = InspectionRecord::create([
                'session_id' => $s4->id,
                'device_reference_id' => $dev->id,
                'device_label_snapshot' => $dev->device_label,
                'device_category_snapshot' => $dev->device_category,
                'location_snapshot' => $locLoketSep->full_name,
                'inspection_result' => 'normal',
                'notes' => 'Berfungsi normal.',
                'inspected_at' => $today->copy()->setTime(7, 45),
                'inspected_by' => $teknisi1->id,
            ]);
            $createChecklist($rec, $dev->device_category, 'normal');
        }

        // PRN-SEP-01 recurring issue!
        $r4Prn = InspectionRecord::create([
            'session_id' => $s4->id,
            'device_reference_id' => $deviceMap['PRN-SEP-01']->id,
            'device_label_snapshot' => 'PRN-SEP-01',
            'device_category_snapshot' => 'printer',
            'location_snapshot' => $locLoketSep->full_name,
            'inspection_result' => 'problem_found',
            'notes' => 'Printer kembali menarik kertas miring dan macet.',
            'inspected_at' => $today->copy()->setTime(7, 50),
            'inspected_by' => $teknisi1->id,
        ]);
        $createChecklist($r4Prn, 'printer', 'problem_found');

        $f3 = Finding::create([
            'finding_code' => 'TMN-20261208-001',
            'inspection_record_id' => $r4Prn->id,
            'device_reference_id' => $deviceMap['PRN-SEP-01']->id,
            'location_id' => $locLoketSep->id,
            'issue_title' => 'Paper jam berulang pada Printer SEP 01',
            'issue_description' => 'Roller penarik sudah aus sehingga perlu penggantian unit sparepart.',
            'issue_category' => 'Hardware',
            'impact_level' => 'high',
            'current_follow_up_status' => 'waiting',
        ]);
        FindingStatusHistory::insert([
            [
                'finding_id' => $f3->id,
                'previous_status' => null,
                'new_status' => 'needs_follow_up',
                'changed_by' => $teknisi1->id,
                'changed_at' => $today->copy()->setTime(7, 50),
                'change_note' => 'Temuan otomatis dari patroli pagi Loket SEP.',
            ],
            [
                'finding_id' => $f3->id,
                'previous_status' => 'needs_follow_up',
                'new_status' => 'reported',
                'changed_by' => $teknisi1->id,
                'changed_at' => $today->copy()->setTime(8, 10),
                'change_note' => 'Dilaporkan ke mentor dan grup WA IT.',
            ],
            [
                'finding_id' => $f3->id,
                'previous_status' => 'reported',
                'new_status' => 'waiting',
                'changed_by' => $teknisi1->id,
                'changed_at' => $today->copy()->setTime(8, 30),
                'change_note' => 'Menunggu pengadaan roller karet pengganti dari logistik.',
            ],
        ]);

        // FNG-SEP-01 issue
        $r4Fng = InspectionRecord::create([
            'session_id' => $s4->id,
            'device_reference_id' => $deviceMap['FNG-SEP-01']->id,
            'device_label_snapshot' => 'FNG-SEP-01',
            'device_category_snapshot' => 'finger_bpjs',
            'location_snapshot' => $locLoketSep->full_name,
            'inspection_result' => 'problem_found',
            'notes' => 'Sensor sidik jari tidak terbaca di aplikasi VClaim.',
            'inspected_at' => $today->copy()->setTime(7, 55),
            'inspected_by' => $teknisi1->id,
        ]);
        $createChecklist($r4Fng, 'finger_bpjs', 'problem_found');

        $f4 = Finding::create([
            'finding_code' => 'TMN-20261208-002',
            'inspection_record_id' => $r4Fng->id,
            'device_reference_id' => $deviceMap['FNG-SEP-01']->id,
            'location_id' => $locLoketSep->id,
            'issue_title' => 'Finger BPJS tidak terdeteksi di aplikasi VClaim',
            'issue_description' => 'Service biometrik BPJS perlu restart atau driver USB perlu instalasi ulang.',
            'issue_category' => 'Perangkat BPJS',
            'impact_level' => 'critical',
            'current_follow_up_status' => 'needs_follow_up',
        ]);
        FindingStatusHistory::create([
            'finding_id' => $f4->id,
            'previous_status' => null,
            'new_status' => 'needs_follow_up',
            'changed_by' => $teknisi1->id,
            'changed_at' => $today->copy()->setTime(7, 55),
            'change_note' => 'Temuan kritis dicatat saat patroli pagi Loket SEP.',
        ]);

        // Session 5: Today (Poli Penyakit Dalam - all normal except WBC-POLIDALAM-01 needs_attention)
        $s5 = MonitoringSession::create([
            'session_code' => 'MON-20261208-002',
            'session_type' => 'routine',
            'session_date' => $today->toDateString(),
            'start_time' => '08:15',
            'end_time' => '08:40',
            'inspector_id' => $teknisi2->id,
            'location_id' => $locPoliDalam->id,
            'notes' => 'Patroli pagi Poli Penyakit Dalam.',
            'status' => 'completed',
        ]);
        foreach (['PC-POLIDALAM-01', 'PRN-POLIDALAM-01', 'FNG-POLIDALAM-01'] as $lbl) {
            $dev = $deviceMap[$lbl];
            $rec = InspectionRecord::create([
                'session_id' => $s5->id,
                'device_reference_id' => $dev->id,
                'device_label_snapshot' => $dev->device_label,
                'device_category_snapshot' => $dev->device_category,
                'location_snapshot' => $locPoliDalam->full_name,
                'inspection_result' => 'normal',
                'notes' => 'Berfungsi normal.',
                'inspected_at' => $today->copy()->setTime(8, 30),
                'inspected_by' => $teknisi2->id,
            ]);
            $createChecklist($rec, $dev->device_category, 'normal');
        }
        $r5Wbc = InspectionRecord::create([
            'session_id' => $s5->id,
            'device_reference_id' => $deviceMap['WBC-POLIDALAM-01']->id,
            'device_label_snapshot' => 'WBC-POLIDALAM-01',
            'device_category_snapshot' => 'webcam_bpjs',
            'location_snapshot' => $locPoliDalam->full_name,
            'inspection_result' => 'needs_attention',
            'notes' => 'Tangkapan gambar agak redup karena posisi membelakangi jendela.',
            'inspected_at' => $today->copy()->setTime(8, 35),
            'inspected_by' => $teknisi2->id,
        ]);
        $createChecklist($r5Wbc, 'webcam_bpjs', 'needs_attention');

        $f5 = Finding::create([
            'finding_code' => 'TMN-20261208-003',
            'inspection_record_id' => $r5Wbc->id,
            'device_reference_id' => $deviceMap['WBC-POLIDALAM-01']->id,
            'location_id' => $locPoliDalam->id,
            'issue_title' => 'Pencahayaan Webcam FRISTA kurang optimal',
            'issue_description' => 'Gambar wajah peserta agak gelap saat validasi FRISTA, disarankan geser posisi meja atau tambah ring light.',
            'issue_category' => 'Perangkat BPJS',
            'impact_level' => 'low',
            'current_follow_up_status' => 'resolved',
            'resolution_notes' => 'Sudut webcam disesuaikan dan pencahayaan ruangan ditambah.',
            'resolved_at' => $today->copy()->setTime(9, 15),
            'resolved_by' => $teknisi2->id,
        ]);
        FindingStatusHistory::insert([
            [
                'finding_id' => $f5->id,
                'previous_status' => null,
                'new_status' => 'needs_follow_up',
                'changed_by' => $teknisi2->id,
                'changed_at' => $today->copy()->setTime(8, 35),
                'change_note' => 'Dicatat saat patroli pagi Poli Penyakit Dalam.',
            ],
            [
                'finding_id' => $f5->id,
                'previous_status' => 'needs_follow_up',
                'new_status' => 'resolved',
                'changed_by' => $teknisi2->id,
                'changed_at' => $today->copy()->setTime(9, 15),
                'change_note' => 'Sudut webcam disesuaikan dan diuji coba FRISTA berhasil.',
            ],
        ]);
    }
}
