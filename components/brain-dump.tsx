import { Colors, Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useSensoryFeedback } from '@/hooks/use-sensory-feedback';
import { BrainDumpItem } from '@/types/todo';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

interface BrainDumpProps {
    items: BrainDumpItem[];
    onAdd: (text: string) => void;
    onPromote: (id: string) => void;
}

export function BrainDump({ items, onAdd, onPromote }: BrainDumpProps) {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const [text, setText] = useState('');
    const sensor = useSensoryFeedback();

    const handleSubmit = () => {
        if (!text.trim()) return;
        sensor.trigger('add');
        onAdd(text);
        setText('');
    };

    return (
        <View style={styles.container}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary, fontFamily: Fonts.heading }]}>
                BRAIN DUMP
            </Text>

            {/* Input Area */}
            <View style={[styles.inputContainer, { borderBottomColor: colors.accent }]}>
                <TextInput
                    style={[styles.input, { color: colors.text, fontFamily: Fonts.serif }]}
                    placeholder="What's on your mind?"
                    placeholderTextColor={colors.textTertiary}
                    value={text}
                    onChangeText={setText}
                    onSubmitEditing={handleSubmit}
                    returnKeyType="done"
                    blurOnSubmit={false} // Keep keyboard open for rapid entry
                />
            </View>

            {/* Items List */}
            <View style={styles.list}>
                {items.map((item) => (
                    <Animated.View
                        key={item.id}
                        layout={LinearTransition}
                        entering={FadeIn}
                        paddingVertical={4}
                    >
                        <Pressable
                            onPress={() => {
                                sensor.trigger('undo'); // Selection sound
                                onPromote(item.id);
                            }}
                            style={({ pressed }) => [
                                styles.itemRow,
                                { opacity: pressed ? 0.5 : 1 }
                            ]}
                        >
                            <Text style={[styles.bullet, { color: colors.textTertiary }]}>•</Text>
                            <Text style={[styles.itemText, { color: colors.textSecondary, fontFamily: Fonts.serif }]}>
                                {item.text}
                            </Text>
                        </Pressable>
                    </Animated.View>
                ))}

                {items.length === 0 && (
                    <Text style={[styles.emptyText, { color: colors.textTertiary, fontFamily: Fonts.serif }]}>
                        Empty mind, fresh page...
                    </Text>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        marginTop: 12,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        letterSpacing: 2,
        marginBottom: 8,
    },
    inputContainer: {
        borderBottomWidth: 3, // Thick prompt line
        marginBottom: 16,
        paddingBottom: 4,
    },
    input: {
        fontSize: 20,
        fontStyle: 'italic',
        paddingVertical: 8,
    },
    list: {
        paddingBottom: 40,
    },
    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    bullet: {
        fontSize: 18,
        marginRight: 8,
        lineHeight: 22,
    },
    itemText: {
        fontSize: 18,
        lineHeight: 24,
        flex: 1,
    },
    emptyText: {
        marginTop: 20,
        fontStyle: 'italic',
        textAlign: 'center',
        fontSize: 16,
    },
});
