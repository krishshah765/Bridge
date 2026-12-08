export const colors = {
  primary: '#1B6B6A', primaryDark: '#134E4D', tint: '#E3F0EE',
  amber: '#F4B63F', amberTint: '#FCEFD2', amberText: '#4A2F00', amberDeep: '#7A4B00',
  bg: '#F6F4EE', surface: '#FFFFFF', text: '#1D2B2F', muted: '#566468',
  border: '#E2DED3', critical: '#B4421A',
};
export const fonts = {
  medium: 'DMSans_500Medium', semibold: 'DMSans_600SemiBold', bold: 'DMSans_700Bold', xbold: 'DMSans_800ExtraBold',
};
export const radius = { sm: 10, md: 14, lg: 20, pill: 999 };
// Text variants. Target-language phrases are always the largest text on a screen.
export const type = {
  h1: { fontFamily: fonts.xbold, fontSize: 28, lineHeight: 32, letterSpacing: -0.5, color: colors.text },
  h2: { fontFamily: fonts.xbold, fontSize: 22, letterSpacing: -0.3, color: colors.text },
  title: { fontFamily: fonts.xbold, fontSize: 18, color: colors.text },
  phrase: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 26, color: colors.text },
  phraseSm: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 22, color: colors.text },
  body: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 21, color: colors.text },
  bodyB: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 21, color: colors.text },
  gloss: { fontFamily: fonts.medium, fontSize: 14, fontStyle: 'italic', color: colors.muted },
  small: { fontFamily: fonts.medium, fontSize: 13, color: colors.muted },
  label: { fontFamily: fonts.bold, fontSize: 12, letterSpacing: 0.6, textTransform: 'uppercase', color: colors.muted },
};
