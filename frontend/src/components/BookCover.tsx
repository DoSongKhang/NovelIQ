import { StyleSheet, Text, View } from 'react-native';

interface BookCoverPalette {
  bg: string;
  spine: string;
  accent: string;
  text: string;
  badgeBg: string;
}

const PALETTES: BookCoverPalette[] = [
  { bg: '#1B4965', spine: '#123146', accent: '#62B6CB', text: '#FFFFFF', badgeBg: 'rgba(255,255,255,0.16)' },
  { bg: '#3D405B', spine: '#282A3E', accent: '#F2CC8F', text: '#FFFFFF', badgeBg: 'rgba(255,255,255,0.16)' },
  { bg: '#2A6F5E', spine: '#1C4D41', accent: '#A8DADC', text: '#FFFFFF', badgeBg: 'rgba(255,255,255,0.16)' },
  { bg: '#7A3E48', spine: '#552931', accent: '#F4A261', text: '#FFFFFF', badgeBg: 'rgba(255,255,255,0.18)' },
  { bg: '#4A5759', spine: '#323B3D', accent: '#DEDBD2', text: '#FFFFFF', badgeBg: 'rgba(255,255,255,0.16)' },
  { bg: '#5C4D7D', spine: '#3E3356', accent: '#CDB4DB', text: '#FFFFFF', badgeBg: 'rgba(255,255,255,0.18)' },
  { bg: '#8C4A27', spine: '#62331A', accent: '#FFD166', text: '#FFFFFF', badgeBg: 'rgba(255,255,255,0.16)' },
  { bg: '#1D5B79', spine: '#133D52', accent: '#F3AA60', text: '#FFFFFF', badgeBg: 'rgba(255,255,255,0.16)' },
];

function getPalette(seed: string): BookCoverPalette {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return PALETTES[hash % PALETTES.length];
}

interface BookCoverProps {
  title: string;
  categoryName: string;
  categoryId: string;
  size?: 'card' | 'detail';
}

export function BookCover({
  title,
  categoryName,
  categoryId,
  size = 'card',
}: BookCoverProps) {
  const palette = getPalette(categoryId);
  const isDetail = size === 'detail';

  return (
    <View style={[styles.cover, { backgroundColor: palette.bg }]}>
      <View
        style={[
          styles.spine,
          { backgroundColor: palette.spine, width: isDetail ? 22 : 12 },
        ]}
      />
      <View
        style={[
          styles.accentBar,
          {
            backgroundColor: palette.accent,
            top: isDetail ? 40 : 18,
            right: isDetail ? 28 : 12,
            width: isDetail ? 56 : 28,
            height: isDetail ? 5 : 3,
          },
        ]}
      />

      <View
        style={[
          styles.inner,
          {
            paddingLeft: isDetail ? 40 : 20,
            paddingRight: isDetail ? 28 : 12,
            paddingVertical: isDetail ? 36 : 16,
          },
        ]}>
        <View
          style={[
            styles.categoryPill,
            { backgroundColor: palette.badgeBg },
          ]}>
          <Text
            style={[
              styles.categoryText,
              { color: palette.accent, fontSize: isDetail ? 13 : 9 },
            ]}
            numberOfLines={1}>
            {categoryName}
          </Text>
        </View>

        <Text
          style={[
            styles.title,
            {
              color: palette.text,
              fontSize: isDetail ? 26 : 12,
              lineHeight: isDetail ? 34 : 16,
            },
          ]}
          numberOfLines={isDetail ? 5 : 4}>
          {title}
        </Text>

        <View style={styles.footerRow}>
          <View
            style={[
              styles.footerDot,
              { backgroundColor: palette.accent, width: isDetail ? 10 : 6, height: isDetail ? 10 : 6 },
            ]}
          />
          <Text
            style={[
              styles.footerLabel,
              { color: palette.accent, fontSize: isDetail ? 13 : 9 },
            ]}>
            Tiki Book
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    width: '100%',
    height: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  spine: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
  },
  accentBar: {
    position: 'absolute',
    borderRadius: 4,
    opacity: 0.9,
  },
  inner: {
    flex: 1,
    justifyContent: 'space-between',
  },
  categoryPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 4,
    maxWidth: '82%',
  },
  categoryText: {
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  title: {
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  footerDot: {
    borderRadius: 99,
  },
  footerLabel: {
    fontWeight: '700',
    opacity: 0.95,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
});
