import React, { useCallback, useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, KeyboardAvoidingView, RefreshControl, Platform, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '@/lib/supabase';
import { getBaseTypeIcon } from '@/lib/constants';
import { formatRelativeDate } from '@/lib/format';
import { confirmAction, showMessage } from '@/lib/dialogs';
import { SUBMISSION_COLUMNS, deleteRejectedSubmission } from '@/lib/baseSubmission';
import { useAuth } from '@/features/auth/AuthContext';
import ScreenHeader from '@/components/ScreenHeader';
import SignInPrompt from '@/components/SignInPrompt';
import BaseForm from '@/components/BaseForm';
import InfoBadge from '@/components/ui/InfoBadge';
import { COLORS, FONT, REFRESH_CONTROL_THEME, FONT_SIZE, RADIUS } from '@/constants/theme';
import { COLUMN_MIN_WIDTH, useGrid } from '@/lib/layout';

const STATUS_GROUPS = [
    { status: 'pending', title: 'En revisión', icon: 'time-outline', color: COLORS.textMuted },
    { status: 'approved', title: 'Aprobadas', icon: 'checkmark-circle-outline', color: COLORS.primary },
    { status: 'rejected', title: 'Rechazadas', icon: 'close-circle-outline', color: COLORS.danger },
];

function SubmissionItem({ submission, onDelete }) {
    const isRejected = submission.status === 'rejected';

    return (
        <View style={[styles.submission, isRejected && styles.submissionRejected]}>
            <View style={styles.submissionRow}>
                <InfoBadge icon="castle" label={submission.level_th} />
                <InfoBadge icon={getBaseTypeIcon(submission.type)} label={submission.type} />
                <Text style={styles.dateText} numberOfLines={1}>{formatRelativeDate(submission.created_at)}</Text>
            </View>
            {isRejected && (
                <View style={styles.rejection}>
                    <Text style={styles.noteText} numberOfLines={2}>
                        <Text style={styles.noteLabel}>Motivo: </Text>
                        {submission.review_note || 'sin indicar'}
                    </Text>
                    <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => onDelete(submission)}
                        accessibilityRole="button"
                        accessibilityLabel="Eliminar base rechazada"
                    >
                        <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
                        <Text style={styles.deleteText}>Eliminar</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

function SubmissionGroups({ submissions, onDelete }) {
    return STATUS_GROUPS.map(({ status, title, icon, color }) => {
        const items = submissions.filter(submission => submission.status === status);
        if (items.length === 0) return null;

        return (
            <View key={status} style={styles.group}>
                <View style={styles.groupHeader}>
                    <Ionicons name={icon} size={16} color={color} />
                    <Text style={[styles.groupTitle, { color }]}>{title}</Text>
                </View>
                {items.map(submission => (
                    <SubmissionItem key={submission.id} submission={submission} onDelete={onDelete} />
                ))}
            </View>
        );
    });
}

export default function ContributeScreen() {
    const { user } = useAuth();
    const [submissions, setSubmissions] = useState([]);
    const [loadingSubmissions, setLoadingSubmissions] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const { columns, onLayout } = useGrid(COLUMN_MIN_WIDTH);
    const split = columns > 1;

    const userId = user?.id;

    const fetchSubmissions = useCallback(async () => {
        if (!userId) return;

        const { data, error } = await supabase
            .from('bases')
            .select(SUBMISSION_COLUMNS)
            .eq('author_id', userId)
            .order('created_at', { ascending: false });

        if (!error) setSubmissions(data);
    }, [userId]);

    useEffect(() => {
        setSubmissions([]);
        if (!userId) return;

        setLoadingSubmissions(true);
        fetchSubmissions().finally(() => setLoadingSubmissions(false));
    }, [userId, fetchSubmissions]);

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchSubmissions();
        setRefreshing(false);
    }, [fetchSubmissions]);

    const handleSubmitted = (submission) => {
        setSubmissions(previous => [submission, ...previous]);
        showMessage('¡Base enviada!', 'Un administrador la revisará. Puedes ver su estado en Mis envíos.');
    };

    const handleDelete = async (submission) => {
        const confirmed = await confirmAction(
            '¿Eliminar este envío?',
            'Se quitará de Mis envíos. No se puede deshacer.',
            'Eliminar',
            { icon: 'trash-outline' },
        );
        if (!confirmed) return;

        try {
            await deleteRejectedSubmission(submission.id);
            setSubmissions(previous => previous.filter(item => item.id !== submission.id));
        } catch (error) {
            showMessage('No se pudo eliminar', error.message);
        }
    };

    if (!user) {
        return (
            <SafeAreaView style={styles.container} edges={['top', 'right']}>
                <ScreenHeader title="Contribuir" subtitle="Comparte tu diseño con la comunidad" />
                <SignInPrompt icon="add-circle-outline" message="Inicia sesión para compartir tus bases." />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top', 'right']}>
            <ScreenHeader title="Contribuir" subtitle="Comparte tu diseño con la comunidad" />
            <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <ScrollView
                    contentContainerStyle={styles.content}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    onLayout={onLayout}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={handleRefresh}
                            {...REFRESH_CONTROL_THEME}
                        />
                    }
                >
                    <View style={[styles.layout, split && styles.layoutSplit]}>
                        <View style={[styles.layout, split && styles.column]}>
                            <View style={styles.notice}>
                                <Ionicons name="information-circle-outline" size={20} color={COLORS.primary} />
                                <Text style={styles.noticeText}>
                                    Revisa que la base no esté repetida y que la captura sea clara. Las bases aprobadas aparecen para todos.
                                </Text>
                            </View>

                            <BaseForm userId={userId} onSubmitted={handleSubmitted} />
                        </View>

                        <View style={[styles.card, split && styles.column]}>
                            <Text style={styles.cardTitle}>Mis envíos</Text>
                            {loadingSubmissions ? (
                                <ActivityIndicator color={COLORS.primary} style={styles.submissionsLoader} />
                            ) : submissions.length > 0 ? (
                                <View style={styles.submissions}>
                                    <SubmissionGroups submissions={submissions} onDelete={handleDelete} />
                                </View>
                            ) : (
                                <Text style={styles.emptyText}>Aún no has enviado bases.</Text>
                            )}
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    flex: {
        flex: 1,
    },
    content: {
        padding: 15,
        gap: 15,
    },
    layout: {
        gap: 15,
    },
    layoutSplit: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    column: {
        flex: 1,
    },
    notice: {
        flexDirection: 'row',
        gap: 10,
        padding: 15,
        borderRadius: RADIUS.md,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: 'rgba(250, 204, 21, 0.2)',
    },
    noticeText: {
        flex: 1,
        color: COLORS.textMuted,
        fontSize: FONT_SIZE.small,
        fontFamily: FONT,
        lineHeight: 18,
    },
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: RADIUS.md,
        padding: 15,
    },
    cardTitle: {
        color: COLORS.primary,
        fontSize: FONT_SIZE.title,
        fontFamily: FONT,
        marginBottom: 5,
    },
    submissionsLoader: {
        paddingVertical: 20,
    },
    submissions: {
        gap: 18,
        marginTop: 10,
    },
    group: {
        gap: 10,
    },
    groupHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    groupTitle: {
        fontSize: FONT_SIZE.small,
        fontFamily: FONT,
    },
    submission: {
        borderRadius: RADIUS.md,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.surfaceAlt,
        overflow: 'hidden',
    },
    submissionRejected: {
        borderColor: 'rgba(239, 68, 68, 0.4)',
    },
    submissionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        padding: 12,
    },
    rejection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        backgroundColor: 'rgba(239, 68, 68, 0.15)',
    },
    noteLabel: {
        color: COLORS.danger,
    },
    noteText: {
        flex: 1,
        color: COLORS.dangerSoft,
        fontSize: FONT_SIZE.caption,
        fontFamily: FONT,
    },
    deleteButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        height: 36,
        paddingHorizontal: 14,
        borderRadius: RADIUS.sm,
        backgroundColor: COLORS.surface,
    },
    deleteText: {
        color: COLORS.danger,
        fontSize: FONT_SIZE.small,
        fontFamily: FONT,
    },
    dateText: {
        flex: 1,
        textAlign: 'right',
        color: COLORS.textMuted,
        fontSize: FONT_SIZE.caption,
        fontFamily: FONT,
    },
    emptyText: {
        color: COLORS.textMuted,
        fontSize: FONT_SIZE.small,
        fontFamily: FONT,
        textAlign: 'center',
        paddingVertical: 20,
    },
});
