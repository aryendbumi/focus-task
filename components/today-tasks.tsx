import { Colors, Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useSensoryFeedback } from '@/hooks/use-sensory-feedback';
import { TodoItem } from '@/types/todo';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { DoneMark } from './done-mark';

interface TodayTasksProps {
    todos: TodoItem[];
    onMarkDone: (id: string) => void;
    onDemote: (id: string) => void;
}

export function TodayTasks({ todos, onMarkDone, onDemote }: TodayTasksProps) {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const sensor = useSensoryFeedback();

    const handlePress = (todo: TodoItem) => {
        if (!todo.done) {
            sensor.trigger('complete');
        } else {
            sensor.trigger('undo');
        }
        onMarkDone(todo.id);
    };

    const slots = [0, 1, 2]; // Max 3 slots

    return (
        <View style={styles.container}>
            <Text style={[styles.sectionTitle, { color: colors.accent, fontFamily: Fonts.heading }]}>
                TODAY'S TASKS ({todos.length}/3)
            </Text>

            <View style={styles.list}>
                {slots.map((index) => {
                    const todo = todos[index];

                    if (!todo) {
                        // Empty slot visual
                        return (
                            <View key={`slot-${index}`} style={[styles.slot, { borderColor: colors.border }]}>
                                <Text style={[styles.emptySlotText, { color: colors.border }]}>{index + 1}</Text>
                            </View>
                        );
                    }

                    return (
                        <Animated.View
                            key={todo.id}
                            layout={LinearTransition.springify()}
                            entering={FadeIn}
                        >
                            <Pressable
                                onPress={() => handlePress(todo)}
                                onLongPress={() => {
                                    sensor.trigger('delete'); // Using delete sound for demote
                                    onDemote(todo.id);
                                }}
                                delayLongPress={500}
                                style={[styles.itemContainer, { borderColor: colors.border }]}
                            >
                                <Text style={[styles.todoText, { color: colors.text, fontFamily: Fonts.serif }]}>
                                    {todo.text}
                                </Text>

                                {todo.done && todo.doneStyle && (
                                    <View style={StyleSheet.absoluteFill} pointerEvents="none">
                                        {/* Shifted down to appear more natural/lower as requested */}
                                        <View style={{ position: 'absolute', top: 0, left: -10, right: -10, bottom: 0, alignItems: 'center', justifyContent: 'center', marginTop: 16 }}>
                                            <DoneMark style={todo.doneStyle} width={300} height={40} />
                                        </View>
                                    </View>
                                )}
                            </Pressable>
                        </Animated.View>
                    );
                })}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        letterSpacing: 2,
        marginBottom: 12,
        marginTop: 24,
    },
    list: {
        gap: 12,
    },
    slot: {
        height: 60,
        borderWidth: 2,
        borderStyle: 'dashed',
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptySlotText: {
        fontSize: 24,
        fontWeight: 'bold',
        fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
    },
    itemContainer: {
        minHeight: 60,
        justifyContent: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1, // Ruled line style
        // backgroundColor: 'rgba(0,0,0,0.02)', // Very subtle highlight
    },
    todoText: {
        fontSize: 22,
        lineHeight: 28,
    },
});
