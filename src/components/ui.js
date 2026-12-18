import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, TextInput, StyleSheet, Animated, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Rect, Circle, Defs, ClipPath, G } from 'react-native-svg';
import { colors, fonts, radius, type } from '../theme';

// ---------- Text ----------
export function Txt({ v = 'body', style, children, ...rest }) {
  return <Text style={[type[v], style]} {...rest}>{children}</Text>;
}

// ---------- Icons ----------
export function Icon({ name, size = 24, color = colors.text, fill = 'none', strokeWidth = 2.2 }) {
  const p = { stroke: color, strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' };
  let body = null;
  switch (name) {
    case 'mic': body = (<><Rect x="9" y="3" width="6" height="12" rx="3" {...p} /><Path d="M5 11a7 7 0 0 0 14 0M12 18v3" {...p} /></>); break;
    case 'back': body = <Path d="M15 5l-7 7 7 7" {...p} strokeWidth={2.4} />; break;
    case 'plus': body = <Path d="M12 5v14M5 12h14" {...p} strokeWidth={2.4} />; break;
    case 'photo': body = (<><Rect x="3" y="4" width="18" height="16" rx="2" {...p} /><Circle cx="8.5" cy="9" r="1.5" {...p} /><Path d="m21 15-5-5L5 20" {...p} /></>); break;
    case 'x': body = <Path d="M6 6l12 12M18 6L6 18" {...p} strokeWidth={2.4} />; break;
    case 'play': body = <Path d="M7 4l13 8-13 8z" fill={color} stroke="none" />; break;
    case 'save': body = <Path d="M6 3h12v18l-6-4-6 4z" {...p} />; break;
    case 'chat': body = <Path d="M4 5h16v11H9l-5 4z" {...p} strokeWidth={2} />; break;
    case 'person': body = (<><Circle cx="12" cy="8" r="4" {...p} /><Path d="M4 21a8 8 0 0 1 16 0" {...p} /></>); break;
    case 'tank': body = (<><Path d="M8 3h8v3l2 2v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8l2-2z" {...p} strokeWidth={2} /><Path d="M6 14c2-1.5 4 1.5 6 0s4-1.5 6 0" {...p} strokeWidth={2} /></>); break;
    case 'book': body = (<><Path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1z" {...p} strokeWidth={2} /><Path d="M12 6v13" {...p} strokeWidth={2} /></>); break;
    case 'chev': body = <Path d="M9 5l7 7-7 7" {...p} strokeWidth={2.4} />; break;
    case 'bulb': body = <Path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" {...p} />; break;
    case 'slow': body = <Path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5" {...p} />; break;
    case 'q': body = (<><Circle cx="12" cy="12" r="9" {...p} /><Path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01" {...p} /></>); break;
    case 'flag': body = <Path d="M5 21V4h12l-2 4 2 4H5" {...p} />; break;
    case 'bolt': body = <Path d="M13 2 4 14h6l-1 8 11-12h-6l1-8z" {...p} />; break;
    case 'lock': body = (<><Rect x="5" y="11" width="14" height="10" rx="2" {...p} /><Path d="M8 11V8a4 4 0 0 1 8 0v3" {...p} /></>); break;
    case 'check': body = <Path d="M5 12l5 5 9-10" {...p} strokeWidth={2.6} />; break;
    case 'grip': body = <Path d="M4 6h16M4 12h16M4 18h16" {...p} strokeWidth={2} />; break;
    default: body = null;
  }
  return <Svg width={size} height={size} viewBox="0 0 24 24">{body}</Svg>;
}

// ---------- Layout ----------
export function Screen({ children, edges = ['top'], style }) {
  return <SafeAreaView edges={edges} style={[{ flex: 1, backgroundColor: colors.bg }, style]}>{children}</SafeAreaView>;
}
export const Body = ({ children, style }) => <View style={[{ flex: 1, paddingHorizontal: 20, paddingTop: 8, gap: 12 }, style]}>{children}</View>;
export const Row = ({ children, style }) => <View style={[{ flexDirection: 'row', alignItems: 'center' }, style]}>{children}</View>;

export function Card({ children, style, hero }) {
  return <View style={[s.card, hero && { backgroundColor: colors.primary, borderWidth: 0 }, style]}>{children}</View>;
}

// ---------- Buttons ----------
const variants = {
  primary: { bg: colors.primary, fg: '#fff' },
  light: { bg: '#fff', fg: colors.primary },
  ghost: { bg: colors.tint, fg: colors.primary },
  amber: { bg: colors.amber, fg: colors.amberText },
};
export function Btn({ label, onPress, variant = 'primary', icon, full, small, style, iconRight, disabled = false }) {
  const v = variants[variant];
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }}
      style={({ pressed }) => [s.btn, { backgroundColor: v.bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1, height: full ? 52 : 44, paddingHorizontal: small ? 14 : 18 }, full && { alignSelf: 'stretch' }, style]}>
      {icon && !iconRight ? <Icon name={icon} size={16} color={v.fg} /> : null}
      <Text style={{ fontFamily: fonts.bold, fontSize: small ? 14 : 15, color: v.fg }}>{label}</Text>
      {icon && iconRight ? <Icon name={icon} size={16} color={v.fg} /> : null}
    </Pressable>
  );
}
export function Pill({ label, on, onPress, icon }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label}
      style={[s.pill, on && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
      {icon ? <Icon name={icon} size={18} color={on ? '#fff' : colors.primary} /> : null}
      <Text style={{ fontFamily: fonts.bold, fontSize: 13.5, color: on ? '#fff' : colors.primary }}>{label}</Text>
    </Pressable>
  );
}
export function IconBtn({ name, onPress, label }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label}
      style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={name} size={22} />
    </Pressable>
  );
}
export function Tag({ label, amber }) {
  return (
    <View style={{ alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, backgroundColor: amber ? colors.amberTint : colors.tint }}>
      <Text style={{ fontFamily: fonts.bold, fontSize: 12, color: amber ? colors.amberDeep : colors.primary }}>{label}</Text>
    </View>
  );
}
export function Chip({ children }) {
  return <View style={s.chip}>{children}</View>;
}

// ---------- Chat ----------
export function Bubble({ from = 'coach', children, style }) {
  const user = from === 'user';
  return (
    <View style={[{ maxWidth: '86%', paddingVertical: 11, paddingHorizontal: 15, borderRadius: 20 },
      user ? { alignSelf: 'flex-end', backgroundColor: colors.primary, borderBottomRightRadius: 6 }
           : { alignSelf: 'flex-start', backgroundColor: '#fff', borderWidth: 1, borderColor: colors.border, borderBottomLeftRadius: 6 }, style]}>
      {children}
    </View>
  );
}
export function BubbleText({ from, children }) {
  return <Text style={[type.body, { color: from === 'user' ? '#fff' : colors.text }]}>{children}</Text>;
}

export function MicButton({ onPress, size = 52, listening }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={listening ? 'Stop listening' : 'Speak'}
      style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
        listening && { shadowColor: colors.primary, shadowOpacity: 0.3, shadowRadius: 10, borderWidth: 6, borderColor: 'rgba(27,107,106,0.18)' }]}>
      <Icon name="mic" size={size > 60 ? 32 : 24} color="#fff" />
    </Pressable>
  );
}

export function InputBar({ onSubmit, onMic, placeholder = 'Ask anything about Spanish…', accessibilityLabel = 'Ask the coach', listening = false, showMic = true }) {
  const [text, setText] = useState('');
  const send = () => { const t = text.trim(); if (t) { setText(''); onSubmit && onSubmit(t); } };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 12 }}>
      <TextInput value={text} onChangeText={setText} placeholder={placeholder} placeholderTextColor={colors.muted}
        onSubmitEditing={send} returnKeyType="send" accessibilityLabel={accessibilityLabel}
        style={{ flex: 1, height: 52, borderRadius: 26, backgroundColor: '#fff', borderWidth: 1, borderColor: colors.border, paddingHorizontal: 18, fontFamily: fonts.medium, fontSize: 15, color: colors.text }} />
      {showMic ? <MicButton onPress={onMic} listening={listening} /> : null}
    </View>
  );
}

// ---------- Rows ----------
export function PhraseRow({ es, en, onPlay }) {
  return (
    <View style={s.li}>
      <View style={{ flex: 1 }}>
        <Txt v="phraseSm">{es}</Txt>
        <Txt v="gloss">{en}</Txt>
      </View>
      <Pressable onPress={onPlay} accessibilityRole="button" accessibilityLabel={`Play ${es}`}
        style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.tint, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="play" size={16} color={colors.primary} />
      </Pressable>
    </View>
  );
}
export function ProgressBar({ value, color = colors.amber }) {
  return (
    <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: 'hidden' }}>
      <View style={{ width: `${Math.round(value * 100)}%`, height: '100%', backgroundColor: color, borderRadius: 4 }} />
    </View>
  );
}
export function HintCard({ title = 'Hint', text, sub }) {
  return (
    <View style={{ backgroundColor: colors.amberTint, borderColor: '#EBCF8F', borderWidth: 1, borderRadius: 20, padding: 14, gap: 4 }}>
      <Row style={{ gap: 8 }}><Icon name="bulb" size={18} color={colors.amberDeep} /><Text style={{ fontFamily: fonts.xbold, fontSize: 14, color: colors.amberDeep }}>{title}</Text></Row>
      <Txt v="bodyB" style={{ fontSize: 16 }}>{text}</Txt>
      {sub ? <Txt v="gloss">{sub}</Txt> : null}
    </View>
  );
}

// ---------- Toast ----------
export function useToast() {
  const [msg, setMsg] = useState(null);
  const timer = useRef(null);
  const show = (m) => { setMsg(m); clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(null), 1800); };
  const node = msg ? (
    <View pointerEvents="none" style={{ position: 'absolute', top: 70, left: 20, right: 20, zIndex: 10, alignItems: 'center' }}>
      <View style={{ backgroundColor: colors.text, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 16 }}>
        <Text style={{ fontFamily: fonts.bold, color: '#fff', fontSize: 14 }}>{msg}</Text>
      </View>
    </View>
  ) : null;
  return [node, show];
}

// ---------- Tank jar (animated fill) ----------
export function Jar({ pct, width = 104, id = 'jar' }) {
  const anim = useRef(new Animated.Value(pct)).current;
  const [level, setLevel] = useState(pct);
  useEffect(() => {
    const sub = anim.addListener(({ value }) => setLevel(value));
    return () => anim.removeListener(sub);
  }, [anim]);
  useEffect(() => {
    Animated.timing(anim, { toValue: pct, duration: 800, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [pct, anim]);
  const body = 'M52 14h66v18l24 24v118a18 18 0 0 1-18 18H46a18 18 0 0 1-18-18V56l24-24z';
  const top = 30 + (1 - level) * 150;
  return (
    <Svg width={width} height={width * 1.25} viewBox="0 0 170 212">
      <Defs><ClipPath id={id}><Path d={body} /></ClipPath></Defs>
      <Path d={body} fill="#fff" stroke={colors.primary} strokeWidth={4} strokeLinejoin="round" />
      <G clipPath={`url(#${id})`}>
        <Path d="M0 0c20-9 40 9 60 0s40-9 60 0 40 9 60 0V212H0z" transform={`translate(0 ${top})`} fill={colors.amber} />
      </G>
      <Rect x="48" y="8" width="74" height="10" rx="5" fill={colors.primary} />
    </Svg>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: '#fff', borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, paddingVertical: 14, paddingHorizontal: 16 },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: radius.md },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 44, paddingHorizontal: 14, borderRadius: 22, backgroundColor: '#fff', borderWidth: 1, borderColor: colors.border },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.amberTint, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999 },
  li: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
});
export const listStyle = s.li;
