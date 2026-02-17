import { PageFlip } from '@/components/page-flip';
import { PaperPage } from '@/components/paper-page';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useLedgerStore } from '@/hooks/use-ledger-store';
import { useNotifications } from '@/hooks/use-notifications';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function LedgerScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];
    const insets = useSafeAreaInsets();

    const {
        currentPage,
        yesterdayPage,
        isNewDay,
        actions
    } = useLedgerStore();

    useNotifications(); // Keep notifications running

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <View style={[styles.container, { backgroundColor: colors.background }]}>

                {/* If it's a new day, we might show yesterday's page "underneath" or as the primary view 
            until flipped. But for simplicity, let's just render the current page (which is loaded from store).
            
            Wait, if isNewDay logic in store didn't reset yet, currentPage IS yesterday's page?
            
            In useLedgerStore:
            if (storedPage.date !== today) { setYesterdayPage(storedPage); setCurrentPage(storedPage); }
            
            So yes, 'currentPage' holds the old data, but we track 'isNewDay' (derived).
            
            If isNewDay is true:
             - We are technically looking at the old page data.
             - We should show it as "ReadOnly".
             - And show the "Flip" prompt.
             
            If user flips:
             - actions.flipToNewDay() gets called.
             - store updates currentPage to EMPTY_PAGE(today).
             - isNewDay becomes false.
        */}

                <PaperPage
                    page={currentPage}
                    readOnly={isNewDay} // Can't edit yesterday's page
                    actions={actions}
                />

                {/* Page Flip Overlay / Prompt */}
                {isNewDay && (
                    <PageFlip
                        onFlip={actions.flipToNewDay}
                        color={colors.textSecondary}
                    />
                )}

            </View>
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
