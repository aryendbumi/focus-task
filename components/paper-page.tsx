import { Colors, Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Page } from '@/types/todo';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ImageBackground, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { BrainDump } from './brain-dump';
import { TodayTasks } from './today-tasks';

// Fallback Torn Edge SVG
const TornEdge = ({ color }: { color: string }) => (
    <Svg height="24" width="100%" style={styles.tornEdge} preserveAspectRatio="none">
        <Path
            d="M0,0 L0,10 L5,2 L10,12 L15,4 L20,14 L25,4 L30,12 L35,2 L40,12 L45,4 L50,14 L55,4 L60,12 L65,2 L70,12 L75,4 L80,14 L85,4 L90,12 L95,2 L100,12 L100,24 L0,24 Z"
            fill={color}
            transform="scale(4 1)"
        />
    </Svg>
);

interface PaperPageProps {
    page: Page;
    readOnly?: boolean;
    actions: {
        addToBrainDump: (text: string) => void;
        promoteToTodo: (id: string) => void;
        demoteToBrainDump: (id: string) => void;
        markDone: (id: string) => void;
    };
}

export function PaperPage({ page, readOnly = false, actions }: PaperPageProps) {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const insets = useSafeAreaInsets();

    // Use textures if available, otherwise fallback to color (handled by ImageBackground style)
    const textureSource = colorScheme === 'dark'
        ? require('@/assets/images/leather.jpg')
        : require('@/assets/images/paper.jpg');

    // Format date: "Wednesday, October 24"
    const dateObj = new Date(page.date);
    const dateString = dateObj.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
    });

    return (
        <ImageBackground
            source={textureSource}
            style={[styles.page]}
            imageStyle={{ opacity: 1 }}
            resizeMode="cover"
        >
            <View style={[StyleSheet.absoluteFill, { backgroundColor: colorScheme === 'dark' ? 'rgba(0,0,0,0.3)' : 'transparent' }]} />

            <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />

            {/* Ruled Lines Removed by Request */}
            {colorScheme === 'light' && null}

            <ScrollView
                contentContainerStyle={{
                    paddingTop: insets.top + 20,
                    paddingBottom: insets.bottom + 40,
                    paddingHorizontal: 24,
                }}
                showsVerticalScrollIndicator={false}
            >
                {/* Date Header */}
                <Text style={[styles.dateHeader, { color: colors.textSecondary, fontFamily: Fonts.heading }]}>
                    {dateString.toUpperCase()}
                </Text>

                <View style={styles.contentContainer}>
                    {/* Brain Dump Section */}
                    <BrainDump
                        items={page.brainDump}
                        onAdd={readOnly ? () => { } : actions.addToBrainDump}
                        onPromote={readOnly ? () => { } : actions.promoteToTodo}
                    />

                    {/* Divider */}
                    <View style={[styles.divider, { backgroundColor: colors.border }]} />

                    {/* Today's Tasks */}
                    <TodayTasks
                        todos={page.todos}
                        onMarkDone={readOnly ? () => { } : actions.markDone}
                        onDemote={readOnly ? () => { } : actions.demoteToBrainDump}
                    />
                </View>
            </ScrollView>

            {/* Torn Edge at bottom for transition hint */}
            <TornEdge color={colorScheme === 'dark' ? '#1C1B1A' : '#F2F0E5'} />
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    page: {
        flex: 1,
    },
    ruledLine: {
        width: '100%',
        height: 1,
        borderBottomWidth: 1,
        position: 'absolute',
    },
    marginLine: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        width: 1,
        borderRightWidth: 1,
    },
    dateHeader: {
        fontSize: 14,
        letterSpacing: 1.5,
        marginBottom: 4,
        textAlign: 'right',
        opacity: 0.7,
    },
    contentContainer: {
        minHeight: 600,
    },
    divider: {
        height: 2,
        marginVertical: 32,
        borderRadius: 2,
        opacity: 0.5,
    },
    tornEdge: {
        position: 'absolute',
        bottom: -10,
        left: 0,
        right: 0,
        opacity: 0.8,
    }
});
