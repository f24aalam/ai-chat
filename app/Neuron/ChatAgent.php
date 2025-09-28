<?php

declare(strict_types=1);

namespace App\Neuron;

use App\Models\Thread;
use Illuminate\Support\Facades\DB;
use NeuronAI\Agent;
use NeuronAI\Chat\History\ChatHistoryInterface;
use NeuronAI\Chat\History\SQLChatHistory;
use NeuronAI\SystemPrompt;
use NeuronAI\Providers\AIProviderInterface;
use NeuronAI\Providers\Gemini\Gemini;
use NeuronAI\Tools\Toolkits\Calendar\CalendarToolkit;

class ChatAgent extends Agent
{
    public function __construct(public Thread $thread) {}

    protected function provider(): AIProviderInterface
    {
        return new Gemini(
            key: env('GEMINI_API_KEY', null),
            model: 'gemini-2.0-flash'
        );
    }

    public function instructions(): string
    {
        return (string) new SystemPrompt(
            background: ["You are a friendly AI Agent."],
        );
    }

    protected function chatHistory(): ChatHistoryInterface
    {
        return new SQLChatHistory(
            thread_id: $this->thread->id,
            pdo: DB::connection()->getPdo(),
            table: 'chat_histories',
            contextWindow: 10000,
        );
    }

    protected function tools(): array
    {
        return [
            CalendarToolkit::make(),
        ];
    }
}
