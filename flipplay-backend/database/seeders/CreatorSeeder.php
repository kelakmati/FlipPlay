<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class CreatorSeeder extends Seeder
{
   public function run(): void
   {
    User::create([
        'name' => 'Creator FlipPlay',
        'email' => 'creator@flipplay.com',
        'password' => 'password123',
        'role' => 'creator',
        ]);
}
}
