import ChatController from '@/actions/App/Http/Controllers/ChatController';
import {
    Conversation,
    ConversationContent,
    ConversationEmptyState,
    ConversationScrollButton,
} from '@/components/ai-elements/conversation';
import { Message, MessageContent } from '@/components/ai-elements/message';
import {
    PromptInput,
    PromptInputBody,
    PromptInputSubmit,
    PromptInputTextarea,
    PromptInputToolbar,
    PromptInputTools,
} from '@/components/ai-elements/prompt-input';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { useStream } from '@laravel/stream-react';
import { MessageSquare } from 'lucide-react';
import { useMemo, useState } from 'react';

type ChatMessage = {
    id: number;
    role: 'user' | 'assistant';
    content: string;
};

interface ChatProps {
    thread: any;
    initialMessage: string;
    csrfToken: string;
    history: any;
}

export default function Chat({
    thread,
    initialMessage,
    csrfToken,
    history,
}: ChatProps) {
    // Initialize messages state with the initial message (if any)
    const initialMessages = useMemo(() => {
        const historyMessages =
            history?.map((m) => ({
                id: Date.now() + Math.random(),
                role: m.role,
                content: m.content,
            })) ?? [];

        if (initialMessage) {
            historyMessages.push({
                id: Date.now(),
                role: 'user',
                content: initialMessage,
            });
        }
        return historyMessages;
    }, [history, initialMessage]);

    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);

    // Setting up streaming
    const { send } = useStream(ChatController.post(thread.id).url, {
        csrfToken,
        initialInput: initialMessage
            ? {
                  message: initialMessage,
              }
            : undefined,
        onData: (chunk: string) => {
            setMessages((prev) => {
                const updated = [...prev];
                const last = updated[updated.length - 1];

                if (last && last.role === 'assistant') {
                    last.content += chunk; // Append streaming chunk to last assistant message
                } else {
                    updated.push({
                        id: Date.now(),
                        role: 'assistant',
                        content: chunk,
                    });
                }

                return updated;
            });
        },
    });

    // Breadcrumbs for layout
    const breadcrumbs = useMemo<BreadcrumbItem[]>(
        () => [
            {
                title: 'Chat',
                href: ChatController.index(thread.id).url,
            },
        ],
        [thread.id],
    );

    // Handle user message submission
    const handleSubmit = () => {
        if (!message.trim()) return;

        const newMessage: ChatMessage = {
            id: Date.now(),
            role: 'user',
            content: message.trim(),
        };

        // Send message to server stream
        send({ message });

        setMessages((prev) => [...prev, newMessage]);
        setMessage('');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Chat" />
            <div className="mx-auto flex h-[calc(100vh-5rem)] w-full flex-col px-4">
                <Conversation className="relative h-full w-full">
                    <ConversationContent>
                        {messages.length === 0 ? (
                            <ConversationEmptyState
                                icon={<MessageSquare className="size-12" />}
                                title="No messages yet"
                                description="Start a conversation to see messages here"
                            />
                        ) : (
                            messages.map((msg) => (
                                <Message from={msg.role} key={msg.id}>
                                    <MessageContent>
                                        {msg.content}
                                    </MessageContent>
                                </Message>
                            ))
                        )}
                    </ConversationContent>
                    <ConversationScrollButton />
                </Conversation>

                <PromptInput
                    onSubmit={handleSubmit}
                    className="relative mt-4 w-full"
                >
                    <PromptInputBody>
                        <PromptInputTextarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                        />
                    </PromptInputBody>
                    <PromptInputToolbar className="p-2">
                        <PromptInputTools>
                            <div className="text-gray-500">
                                Please enter your message to start
                            </div>
                        </PromptInputTools>
                        <PromptInputSubmit
                            disabled={!message.trim()}
                            status="ready"
                        />
                    </PromptInputToolbar>
                </PromptInput>
            </div>
        </AppLayout>
    );
}
