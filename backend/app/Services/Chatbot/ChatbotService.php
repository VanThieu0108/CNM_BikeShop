<?php

namespace App\Services\Chatbot;

use App\Models\ChatConversation;
use App\Models\ChatMessage;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ChatbotService
{
    public function __construct(private readonly ProductAdvisor $advisor) {}

    /**
     * @return Collection<int, array<string, mixed>>
     */
    public function conversations(User $user): Collection
    {
        return $user->chatConversations()
            ->withCount('messages')
            ->latest('updated_at')
            ->limit(50)
            ->get()
            ->map(fn (ChatConversation $conversation) => $this->summary($conversation));
    }

    public function createConversation(User $user, ?string $title = null): array
    {
        $conversation = $user->chatConversations()->create(['title' => $title]);

        return $this->summary($conversation);
    }

    /**
     * @return array{conversation: array<string, mixed>, messages: array<int, array<string, mixed>>}
     */
    public function show(User $user, int $id): array
    {
        $conversation = $user->chatConversations()->findOrFail($id);

        $messages = $conversation->messages()
            ->orderBy('created_at')
            ->orderBy('id')
            ->limit(200)
            ->get()
            ->map(fn (ChatMessage $message) => $this->messagePayload($message))
            ->all();

        return [
            'conversation' => $this->summary($conversation),
            'messages' => $messages,
        ];
    }

    public function deleteConversation(User $user, int $id): void
    {
        $user->chatConversations()->whereKey($id)->firstOrFail()->delete();
    }

    /**
     * @return array{conversation: array<string, mixed>, user_message: array<string, mixed>, assistant_message: array<string, mixed>}
     */
    public function postMessage(User $user, int $conversationId, string $content): array
    {
        return DB::transaction(function () use ($user, $conversationId, $content): array {
            $conversation = $user->chatConversations()
                ->whereKey($conversationId)
                ->lockForUpdate()
                ->firstOrFail();

            $userMessage = $conversation->messages()->create([
                'role' => 'user',
                'content' => trim($content),
            ]);

            $reply = $this->advisor->reply($content);
            $assistantMessage = $conversation->messages()->create([
                'role' => 'assistant',
                'content' => $reply['content'],
                'metadata' => $reply['metadata'] !== [] ? $reply['metadata'] : null,
            ]);

            if ($conversation->title === null) {
                $conversation->title = Str::limit(trim($content), 60, '');
            }
            $conversation->save();

            return [
                'conversation' => $this->summary($conversation->fresh()->loadCount('messages')),
                'user_message' => $this->messagePayload($userMessage),
                'assistant_message' => $this->messagePayload($assistantMessage),
            ];
        });
    }

    /**
     * @return array<string, mixed>
     */
    private function summary(ChatConversation $conversation): array
    {
        return [
            'id' => $conversation->id,
            'title' => $conversation->title ?? 'Cuộc trò chuyện',
            'messages_count' => $conversation->messages_count ?? $conversation->messages()->count(),
            'created_at' => $conversation->created_at?->toIso8601String(),
            'updated_at' => $conversation->updated_at?->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function messagePayload(ChatMessage $message): array
    {
        return [
            'id' => $message->id,
            'role' => $message->role,
            'content' => $message->content,
            'metadata' => $message->metadata,
            'created_at' => $message->created_at?->toIso8601String(),
        ];
    }
}
