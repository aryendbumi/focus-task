import { Fonts } from '@/constants/theme';
import { useSensoryFeedback } from '@/hooks/use-sensory-feedback';
import React, { useEffect } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withSequence,
    withSpring,
    withTiming
} from 'react-native-reanimated';

interface PageFlipProps {
    onFlip: () => void;
    color: string;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export function PageFlip({ onFlip, color }: PageFlipProps) {
    const translateY = useSharedValue(0);
    const opacity = useSharedValue(0);
    const arrowY = useSharedValue(0);
    const sensor = useSensoryFeedback();

    useEffect(() => {
        // Fade in the prompt
        opacity.value = withDelay(1000, withTiming(1, { duration: 500 }));

        // Bounce the arrow
        arrowY.value = withRepeat(
            withSequence(
                withTiming(-10, { duration: 600 }),
                withTiming(0, { duration: 600 })
            ),
            -1,
            true // reverse
        );
    }, []);

    const pan = Gesture.Pan()
        .onChange((event) => {
            // Only allow dragging UP (negative translation)
            if (event.translationY < 0) {
                translateY.value = event.translationY;
            }
        })
        .onFinalize(() => {
            if (translateY.value < -SCREEN_HEIGHT * 0.25) {
                // Trigger flip
                translateY.value = withTiming(-SCREEN_HEIGHT, { duration: 300 }, () => {
                    runOnJS(sensor.trigger)('undo'); // Page flip sound
                    runOnJS(onFlip)();
                });
            } else {
                // Reset
                translateY.value = withSpring(0);
            }
        });

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }],
    }));

    const arrowStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: arrowY.value }],
        opacity: opacity.value,
    }));

    return (
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
            {/* 
         We render a transparent overlay at the bottom that catches the gesture.
         Visually, we show a hint to "Flip Page".
       */}
            <GestureDetector gesture={pan}>
                <Animated.View style={[styles.sheet, animatedStyle]}>
                    <View style={styles.promptContainer}>
                        <Animated.Text style={[styles.arrow, { color }, arrowStyle]}>
                            ↑
                        </Animated.Text>
                        <Animated.Text style={[styles.text, { color, opacity: opacity.value, fontFamily: Fonts.heading }]}>
                            FLIP TO TODAY
                        </Animated.Text>
                    </View>

                    {/* The "New Page" peeking from bottom? 
                Actually, this component overlays the OLD page. 
                Move the entire screen up? 
                
                For this MVP interaction: 
                We are on "Yesterday" page. User swipes up.
                Visually, we want the CURRENT (Yesterday) page to slide UP and reveal Today?
                Or Today to slide UP over it?
                
                Standard notebook flip: You lift the current page UP to reveal the next one underneath.
                
                So my logic in `app/index` renders `PaperPage` (Yesterday).
                I can wrap `PaperPage` in an animated view that slides UP.
                
                But `PageFlip` is currently inside `app/index` as a sibling.
                
                Let's make `PageFlip` just the *gesture handler* and *visual prompt*. application of the transform needs to happen to the Page itself.
                
                Refactoring `PageFlip` to be `PageFlipPrompt` and moving animation logic to `index.tsx` would be cleaner, 
                BUT I can also make `PageFlip` a wrapper.
                
                Let's stick to the prompt overlay for simplicity, but maybe visual feedback isn't perfect if the page doesn't move with finger.
                
                Wait, `Animated.View style={[styles.sheet, animatedStyle]}` -- `sheet` fills absolute?
                If I make `sheet` contain the prompt, only the prompt moves?
                
                Let's simplify:
                New Day -> Show Yesterday Page.
                Overlay "Swipe Up to Flip".
                When swipe detected -> Transition logic.
                
                I'll leave `PageFlip` as just the prompt + detector. The actual "Page Moving" animation might be too complex 
                to coordinate across components without context.
                
                Better: `PageFlip` sets a state `flipping`?
                
                Let's make `PageFlip` render a visually distinct footer that you drag.
           */}
                    <View style={styles.touchArea} />
                </Animated.View>
            </GestureDetector>
        </View>
    );
}

const styles = StyleSheet.create({
    sheet: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    promptContainer: {
        alignItems: 'center',
        paddingBottom: 40,
    },
    touchArea: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 150, // Active drag area
        // backgroundColor: 'rgba(255,0,0,0.1)', // Debug
    },
    text: {
        fontSize: 14,
        letterSpacing: 2,
        fontWeight: '600',
        marginTop: 8,
    },
    arrow: {
        fontSize: 32,
        fontWeight: '300',
    },
});
