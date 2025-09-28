<?php

namespace App\Http\Controllers;

use App\Models\ChatHistory;
use App\Models\Thread;
use App\Neuron\ChatAgent;
use Generator;
use Illuminate\Http\Request;
use Inertia\Inertia;
use NeuronAI\Chat\Messages\UserMessage;

class ChatController extends Controller
{
public function index(Request $request, Thread $thread)
{
    $initialMessage = $request->session()->pull('initial-message');
    $chatHistory = ChatHistory::where('thread_id', $thread->id)->first();

    return Inertia::render('chat', [
        'thread' => $thread,
        'initialMessage' => $initialMessage,
        'history' => $chatHistory?->messages,
    ]);
}

    public function post(Request $request, Thread $thread)
    {
        $message = $request->input('message');

        return response()->stream(function () use ($thread, $message): Generator {
            $stream = ChatAgent::make($thread)->stream(
                new UserMessage($message),
            );

            foreach ($stream as $text) {
                yield $text;
            }
        });
    }
}
