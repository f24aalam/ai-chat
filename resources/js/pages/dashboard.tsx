import DashboardController from '@/actions/App/Http/Controllers/DashboardController';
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
import { Head, useForm } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: DashboardController.index().url,
    },
];

export default function Dashboard() {
    const { post, data, setData } = useForm({
        message: '',
    });

    const handleSubmit = () => {
        post(DashboardController.post().url);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="mx-auto flex h-full w-1/2 items-center justify-center">
                <PromptInput onSubmit={handleSubmit} className="relative mt-4">
                    <PromptInputBody>
                        <PromptInputTextarea
                            onChange={(e) => {
                                setData({ message: e.target.value });
                            }}
                            value={data.message}
                        />
                    </PromptInputBody>
                    <PromptInputToolbar className="p-2">
                        <PromptInputTools>
                            <div className="text-gray-500">
                                Please enter you message to start
                            </div>
                        </PromptInputTools>
                        <PromptInputSubmit disabled={false} status={'ready'} />
                    </PromptInputToolbar>
                </PromptInput>
            </div>
        </AppLayout>
    );
}
