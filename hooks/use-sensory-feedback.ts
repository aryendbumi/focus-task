import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef } from 'react';
import { Platform } from 'react-native';

// Map of sound effects. In a real app, these would be require() calls to assets.
// Since we don't have the assets yet, we'll just log or use a placeholder if available.
// Ideally: require('@/assets/sounds/scratch.mp3')
const SOUND_FILES = {
    add: null, // require('@/assets/sounds/scratch.mp3'),
    complete: null, // require('@/assets/sounds/stamp.mp3'),
    delete: null, // require('@/assets/sounds/crumple.mp3'),
    undo: null, // require('@/assets/sounds/page-flip.mp3'),
};

type SoundType = keyof typeof SOUND_FILES;

export function useSensoryFeedback() {
    const sounds = useRef<Record<SoundType, Audio.Sound | null>>({
        add: null,
        complete: null,
        delete: null,
        undo: null,
    });

    useEffect(() => {
        // Determine if we should mute sounds (e.g. if silent mode switch is on)
        // Audio.setAudioModeAsync({ playsInSilentModeIOS: true });

        // Load sounds
        // async function loadSounds() {
        //   for (const [key, source] of Object.entries(SOUND_FILES)) {
        //     if (!source) continue;
        //     try {
        //       const { sound } = await Audio.Sound.createAsync(source);
        //       sounds.current[key as SoundType] = sound;
        //     } catch (error) {
        //       console.warn(`Failed to load sound ${key}`, error);
        //     }
        //   }
        // }
        // loadSounds();

        return () => {
            // Unload sounds
            Object.values(sounds.current).forEach((sound) => {
                sound?.unloadAsync();
            });
        };
    }, []);

    const playSound = useCallback(async (type: SoundType) => {
        if (Platform.OS === 'web') return; // Web audio handling is different, skip for now

        try {
            const sound = sounds.current[type];
            if (sound) {
                await sound.replayAsync();
            } else {
                // Fallback or just log if no sound file
                // console.log(`[Sound] Playing ${type}`);
            }
        } catch (error) {
            // console.warn('Error playing sound', error);
        }
    }, []);

    const trigger = useCallback((type: SoundType) => {
        switch (type) {
            case 'add':
                if (Platform.OS !== 'web') {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                }
                playSound('add');
                break;
            case 'complete':
                if (Platform.OS !== 'web') {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                }
                playSound('complete');
                break;
            case 'delete':
                if (Platform.OS !== 'web') {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                }
                playSound('delete');
                break;
            case 'undo':
                if (Platform.OS !== 'web') {
                    Haptics.selectionAsync();
                }
                playSound('undo');
                break;
        }
    }, [playSound]);

    return { trigger };
}
