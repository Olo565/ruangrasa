<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Minishlink\WebPush\VAPID;

class GenerateVapidKeys extends Command
{
    protected $signature = 'ruangrasa:generate-vapid-keys';

    protected $description = 'Buat pasangan kunci VAPID untuk notifikasi push web.';

    public function handle(): int
    {
        $keys = VAPID::createVapidKeys();
        $this->line('VAPID_PUBLIC_KEY='.$keys['publicKey']);
        $this->line('VAPID_PRIVATE_KEY='.$keys['privateKey']);
        $this->comment('Simpan pasangan ini di .env server. Jangan buat ulang sesudah perangkat berlangganan.');

        return self::SUCCESS;
    }
}
