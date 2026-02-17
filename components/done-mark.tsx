import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { DoneStyle } from '@/types/todo';
import React, { useEffect } from 'react';
import Animated, {
    Easing,
    useAnimatedProps,
    useSharedValue,
    withTiming
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface DoneMarkProps {
    style: DoneStyle;
    width?: number; // Approximate width of the text to cover
    height?: number;
}

export function DoneMark({ style, width = 100, height = 24 }: DoneMarkProps) {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const progress = useSharedValue(0);

    useEffect(() => {
        progress.value = 0;
        progress.value = withTiming(1, { duration: 400, easing: Easing.bezier(0.25, 0.1, 0.25, 1) });
    }, [style]);

    const animatedProps = useAnimatedProps(() => ({
        strokeDashoffset: 300 * (1 - progress.value),
    }));

    // Generating varied paths based on style
    // Using simple relative SVG commands
    // M = move to, Q = quadratic bezier, L = line to

    const getPath = () => {
        switch (style) {
            case 'scratch':
                // A single aggressive line through - slightly curved
                return `M 0,${height / 2 + 4} Q ${width / 2},${height / 2 - 8} ${width},${height / 2}`;

            case 'scribble':
                // A messy loop
                return `M 0,${height / 2} Q ${width * 0.2},${height / 2 - 12} ${width * 0.4},${height / 2} T ${width * 0.8},${height / 2} T ${width},${height / 2}`;

            case 'double':
                // Two parallel lines, slightly offset
                return `M 0,${height / 2 - 4} L ${width},${height / 2 - 6} M 5,${height / 2 + 4} L ${width - 5},${height / 2 + 2}`;

            case 'triple':
                // Three rapid strikes
                return `M 0,${height / 2 - 6} L ${width},${height / 2 - 6} M 2,${height / 2} L ${width - 2},${height / 2} M 0,${height / 2 + 6} L ${width},${height / 2 + 6}`;

            case 'check':
                // A large checkmark overlaid - adjusted for typical aspect ratio
                return `M ${width * 0.1},${height * 0.4} L ${width * 0.4},${height * 0.9} L ${width * 0.9},${height * -0.2}`;

            default:
                return `M 0,${height / 2} L ${width},${height / 2}`;
        }
    };

    const strokeColor = style === 'check' ? colors.success : colors.text;
    const strokeWidth = style === 'check' ? 4 : 2;

    // Random rotation for organic feel (-1 to 1 degrees)
    const rotation = Math.random() * 2 - 1;

    return (
        <Svg
            height={height}
            width={width * 1.2}
            style={{
                position: 'absolute',
                left: 0,
                top: 0,
                transform: [{ rotate: `${rotation}deg` }],
                opacity: 0.85 // Slight transparency to blend with text
            }}
        >
            <AnimatedPath
                d={getPath()}
                stroke={strokeColor}
                strokeWidth={strokeWidth}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={300}
                animatedProps={animatedProps}
            />
        </Svg>
    );
}
