import { BrainDumpItem, DoneStyle, Page, TodoItem } from '@/types/todo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

const VISIBLE_PAGE_KEY = '@ledger_visible_page'; // Stores the current "active" page
const SETTINGS_KEY = '@ledger_settings';
const HISTORY_KEY_PREFIX = '@ledger_history_'; // @ledger_history_YYYY-MM-DD

// Helper to get today's date string YYYY-MM-DD
export function getTodayStr(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

const DEFAULT_SETTINGS = {
    historyEnabled: false,
    retentionDays: 7,
};

const EMPTY_PAGE = (date: string): Page => ({
    date,
    brainDump: [],
    todos: [],
});

export function useLedgerStore() {
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState<Page>(EMPTY_PAGE(getTodayStr()));
    const [yesterdayPage, setYesterdayPage] = useState<Page | null>(null);
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);

    // If today is NOT the date of currentPage, we are in "Read Only / Flip" mode
    const isNewDay = currentPage.date !== getTodayStr();

    // Load state on mount
    useEffect(() => {
        loadState();
    }, []);

    // Auto-save current page whenever it changes
    useEffect(() => {
        if (!loading && currentPage) {
            AsyncStorage.setItem(VISIBLE_PAGE_KEY, JSON.stringify(currentPage)).catch(e =>
                console.warn('Failed to save page', e)
            );
        }
    }, [currentPage, loading]);

    // Settings persistence
    useEffect(() => {
        if (!loading) {
            AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)).catch(e =>
                console.warn('Failed to save settings', e)
            );
        }
    }, [settings, loading]);

    const loadState = async () => {
        try {
            setLoading(true);

            const [storedPage, storedSettings] = await Promise.all([
                AsyncStorage.getItem(VISIBLE_PAGE_KEY),
                AsyncStorage.getItem(SETTINGS_KEY),
            ]);

            if (storedSettings) {
                setSettings(JSON.parse(storedSettings));
            }

            const today = getTodayStr();

            if (storedPage) {
                const parsedPage: Page = JSON.parse(storedPage);

                // Check if the stored page is from a previous day
                if (parsedPage.date !== today) {
                    // It's a new day! 
                    // 1. Set the stored page as "yesterday" (for the flip animation)
                    setYesterdayPage(parsedPage);

                    // 2. We don't verify archiving yet. Use 'flipPage' action to actually archive and reset.
                    // For now, we just keep the old page as "currentPage" but the UI will see isNewDay=true
                    setCurrentPage(parsedPage);
                } else {
                    // It's still today
                    setCurrentPage(parsedPage);
                    setYesterdayPage(null);
                }
            } else {
                // First launch ever
                setCurrentPage(EMPTY_PAGE(today));
            }
        } catch (e) {
            console.warn('Failed to load ledger', e);
        } finally {
            setLoading(false);
        }
    };

    const flipToNewDay = useCallback(async () => {
        const today = getTodayStr();
        if (currentPage.date === today) return; // Already on today

        // Archive the old page if enabled
        if (settings.historyEnabled) {
            try {
                await AsyncStorage.setItem(
                    `${HISTORY_KEY_PREFIX}${currentPage.date}`,
                    JSON.stringify(currentPage)
                );
                // Prune old history logic usually goes here
            } catch (e) {
                console.warn('Failed to archive page', e);
            }
        }

        // Reset to fresh page
        const newPage = EMPTY_PAGE(today);
        setCurrentPage(newPage);
        setYesterdayPage(null); // Clear yesterday view
    }, [currentPage, settings.historyEnabled]);

    const addToBrainDump = useCallback((text: string) => {
        const trimmed = text.trim();
        if (!trimmed) return;

        setCurrentPage(prev => ({
            ...prev,
            brainDump: [
                {
                    id: Date.now().toString(36) + Math.random().toString(36).substring(2),
                    text: trimmed,
                    createdAt: new Date().toISOString(),
                },
                ...prev.brainDump, // Newest on top? Or bottom? Let's go newest on top for brain dump
            ],
        }));
    }, []);

    const promoteToTodo = useCallback((id: string) => {
        setCurrentPage(prev => {
            // Check limits
            if (prev.todos.length >= 3) return prev;

            const itemIndex = prev.brainDump.findIndex(i => i.id === id);
            if (itemIndex === -1) return prev;

            const item = prev.brainDump[itemIndex];
            const newTodo: TodoItem = {
                id: item.id,
                text: item.text,
                done: false,
                promotedAt: new Date().toISOString(),
            };

            return {
                ...prev,
                brainDump: prev.brainDump.filter(i => i.id !== id),
                todos: [...prev.todos, newTodo],
            };
        });
    }, []);

    const demoteToBrainDump = useCallback((id: string) => {
        setCurrentPage(prev => {
            const itemIndex = prev.todos.findIndex(i => i.id === id);
            if (itemIndex === -1) return prev;

            const item = prev.todos[itemIndex];
            const newBrainDumpItem: BrainDumpItem = {
                id: item.id,
                text: item.text,
                createdAt: item.promotedAt, // Keep original time?
            };

            return {
                ...prev,
                todos: prev.todos.filter(i => i.id !== id),
                brainDump: [newBrainDumpItem, ...prev.brainDump],
            };
        });
    }, []);

    const markDone = useCallback((id: string) => {
        setCurrentPage(prev => {
            const idx = prev.todos.findIndex(t => t.id === id);
            if (idx === -1) return prev;

            const todo = prev.todos[idx];
            if (todo.done) {
                // Uncheck? Or is it permanent? PRD says "no more looking back", but uncheck is usually needed for errors.
                // Let's allow uncheck.
                const updatedTodos = [...prev.todos];
                updatedTodos[idx] = { ...todo, done: false, doneStyle: undefined, doneAt: undefined };
                return { ...prev, todos: updatedTodos };
            }

            // Mark done with random style
            const styles: DoneStyle[] = ['scratch', 'scribble', 'check', 'double', 'triple'];
            const randomStyle = styles[Math.floor(Math.random() * styles.length)];

            const updatedTodos = [...prev.todos];
            updatedTodos[idx] = {
                ...todo,
                done: true,
                doneStyle: randomStyle,
                doneAt: new Date().toISOString()
            };

            return { ...prev, todos: updatedTodos };
        });
    }, []);

    const updateSettings = useCallback((newSettings: Partial<AppSettings>) => {
        setSettings(prev => ({ ...prev, ...newSettings }));
    }, []);

    return {
        currentPage,
        yesterdayPage,
        isNewDay,
        loading,
        settings,
        actions: {
            addToBrainDump,
            promoteToTodo,
            demoteToBrainDump,
            markDone,
            flipToNewDay,
            updateSettings
        }
    };
}
