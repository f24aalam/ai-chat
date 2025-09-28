<?php

namespace App\Http\Controllers;

use App\Models\Thread;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('dashboard');
    }

    public function post(Request $request)
    {
        $request->validate([
            'message' => 'required'
        ]);

        $thread = new Thread();
        $thread->user_id = Auth::user()->id;
        $thread->title = "New thread";
        $thread->save();

        return to_route('chat', ['thread' => $thread->id])
            ->with('initial-message', $request->message);
    }
}
