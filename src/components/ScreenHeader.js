import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONT, FONT_SIZE } from '@/constants/theme';

export default function ScreenHeader({ title, subtitle }) {
    return (
        <View style={styles.header}>
            <Text style={styles.headerTitle}>{title}</Text>
            <Text style={styles.headerSubtitle}>{subtitle}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        paddingHorizontal: 15,
        paddingTop: 15,
        paddingBottom: 15,
        backgroundColor: COLORS.background,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    headerTitle: {
        color: COLORS.primary,
        fontSize: FONT_SIZE.display,
        marginBottom: 5,
        fontFamily: FONT,
    },
    headerSubtitle: {
        color: COLORS.textMuted,
        fontSize: FONT_SIZE.small,
        fontFamily: FONT,
    },
});
