import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

// Only set up the handler if NOT on web
if (Platform.OS !== 'web') {
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowAlert: true,
            shouldPlaySound: true,
            shouldSetBadge: false,
        }),
    });
}

async function registerForPushNotificationsAsync() {
    if (Platform.OS === 'web') {
        return;
    }

    let token;
    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
            name: 'Default',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#FF231F7C',
        });
    }

    if (Device.isDevice) {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;
        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }
        if (finalStatus !== 'granted') {
            console.log('Failed to get push token for push notification!');
            return;
        }
    }

    return token;
}

export function useNotifications() {
    const notificationListener = useRef<Notifications.Subscription | null>(null);
    const responseListener = useRef<Notifications.Subscription | null>(null);

    const setupNotifications = async () => {
        if (Platform.OS === 'web') return;

        // Set up categories (Actionable Notifications)
        await Notifications.setNotificationCategoryAsync('DAILY_REMINDER', [
            {
                identifier: 'SNOOZE',
                buttonTitle: 'Snooze 15m',
                options: { opensAppToForeground: false },
            },
            {
                identifier: 'OPEN',
                buttonTitle: 'Open Journal',
                options: { opensAppToForeground: true },
            },
        ]);

        // Schedule Evening Reflection (9:00 PM)
        await Notifications.scheduleNotificationAsync({
            identifier: 'evening-reflection',
            content: {
                title: "Evening Reflection 🌙",
                body: "Take a moment to write down tomorrow's tasks.",
                sound: true,
                categoryIdentifier: 'DAILY_REMINDER',
            },
            trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DAILY,
                hour: 21,
                minute: 0,
            },
        });

        // Schedule Morning Briefing (7:00 AM)
        await Notifications.scheduleNotificationAsync({
            identifier: 'morning-briefing',
            content: {
                title: "Morning Briefing ☀️",
                body: "The sun is up. Your ledger awaits.",
                sound: true,
                categoryIdentifier: 'DAILY_REMINDER',
            },
            trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DAILY,
                hour: 7,
                minute: 0,
            },
        });
    };

    useEffect(() => {
        if (Platform.OS === 'web') return;

        registerForPushNotificationsAsync();

        // Cancel all then re-schedule to ensure we have the latest config
        // In production, we might want to check if they exist first, but this ensures updates apply
        Notifications.cancelAllScheduledNotificationsAsync().then(() => {
            setupNotifications();
        });

        notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
            // Handle foreground
        });

        responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
            const { actionIdentifier } = response;
            if (actionIdentifier === 'SNOOZE') {
                // Schedule a one-off notification for 15 minutes later
                Notifications.scheduleNotificationAsync({
                    content: {
                        title: "Reminding you...",
                        body: "Ready to plan now?",
                        sound: true,
                    },
                    trigger: {
                        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
                        seconds: 15 * 60,
                        repeats: false,
                    },
                });
            }
        });

        return () => {
            notificationListener.current?.remove();
            responseListener.current?.remove();
        };
    }, []);

    return {};
}
