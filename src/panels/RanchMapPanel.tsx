import React, {useRef, useState} from 'react';
import {
  Alert,
  Dimensions,
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, {Marker, Region} from 'react-native-maps';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {ScreenFrame} from '../widgets/ScreenFrame';
import {BrandHeader} from '../widgets/BrandHeader';
import {PrimaryAction} from '../widgets/PrimaryAction';
import {palette} from '../core/palette';
import {rounding} from '../core/layout';
import {typography} from '../core/typography';
import {locationsRegistry} from '../domain/registry/locationsRegistry';
import {RootStackParams} from '../routing/RouteTypes';

type Nav = NativeStackNavigationProp<RootStackParams>;

const IS_IOS = Platform.OS === 'ios';

const INITIAL_REGION: Region = {
  latitude: 30,
  longitude: 10,
  latitudeDelta: 120,
  longitudeDelta: 120,
};

const {height: SH} = Dimensions.get('window');
const MAP_HEIGHT = Math.max(280, Math.round(SH * 0.4));

const projectLat = (lat: number) => ((90 - lat) / 180) * 0.7 + 0.12;
const projectLng = (lng: number) => (lng + 180) / 360;

export const RanchMapPanel: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const mapRef = useRef<MapView>(null);
  const regionRef = useRef<Region>(INITIAL_REGION);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = locationsRegistry.find(l => l.id === selectedId) ?? null;

  const animateTo = (r: Region) => {
    regionRef.current = r;
    if (IS_IOS) {
      mapRef.current?.animateToRegion(r, 300);
    }
  };

  const zoomIn = () => {
    const r = regionRef.current;
    animateTo({
      ...r,
      latitudeDelta: Math.max(0.02, r.latitudeDelta / 2),
      longitudeDelta: Math.max(0.02, r.longitudeDelta / 2),
    });
  };
  const zoomOut = () => {
    const r = regionRef.current;
    animateTo({
      ...r,
      latitudeDelta: Math.min(160, r.latitudeDelta * 2),
      longitudeDelta: Math.min(160, r.longitudeDelta * 2),
    });
  };
  const reset = () => {
    setSelectedId(null);
    animateTo(INITIAL_REGION);
  };

  const focus = (id: string) => {
    const l = locationsRegistry.find(x => x.id === id);
    if (!l) {
      return;
    }
    setSelectedId(id);
    animateTo({
      latitude: l.latitude,
      longitude: l.longitude,
      latitudeDelta: 8,
      longitudeDelta: 8,
    });
  };

  const openRoute = async () => {
    if (!selected) {
      return;
    }
    const url = `https://www.google.com/maps/dir/?api=1&destination=${selected.latitude},${selected.longitude}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Unable to open route');
    }
  };

  return (
    <ScreenFrame withHubBar edges={['top']}>
      <BrandHeader />
      <Text style={styles.kicker}>Navigate</Text>
      <Text style={styles.title}>Ranch Map</Text>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}>
        <View style={[styles.mapWrap, {height: MAP_HEIGHT}]}>
          {IS_IOS ? (
            <MapView
              ref={mapRef}
              style={StyleSheet.absoluteFillObject}
              initialRegion={INITIAL_REGION}
              onRegionChangeComplete={r => {
                regionRef.current = r;
              }}
              showsPointsOfInterest={false}
              showsBuildings={false}
              showsTraffic={false}
              mapType="mutedStandard">
              {locationsRegistry.map(loc => (
                <Marker
                  key={loc.id}
                  coordinate={{
                    latitude: loc.latitude,
                    longitude: loc.longitude,
                  }}
                  onPress={() => focus(loc.id)}>
                  <View
                    style={[
                      styles.pin,
                      selectedId === loc.id && styles.pinActive,
                    ]}>
                    <Text style={styles.pinEmoji}>📍</Text>
                  </View>
                </Marker>
              ))}
            </MapView>
          ) : (
            <View style={styles.flatMap}>
              {Array.from({length: 5}).map((_, i) => (
                <View
                  key={`fh-${i}`}
                  style={[
                    styles.gridLineH,
                    {top: `${((i + 1) * 100) / 6}%`},
                  ]}
                />
              ))}
              {Array.from({length: 8}).map((_, i) => (
                <View
                  key={`fv-${i}`}
                  style={[
                    styles.gridLineV,
                    {left: `${((i + 1) * 100) / 9}%`},
                  ]}
                />
              ))}
              {locationsRegistry.map(loc => {
                const left = projectLng(loc.longitude) * 100;
                const top = projectLat(loc.latitude) * 100;
                const isActive = selectedId === loc.id;
                return (
                  <Pressable
                    key={loc.id}
                    onPress={() => focus(loc.id)}
                    hitSlop={8}
                    style={[
                      styles.flatPin,
                      {left: `${left}%`, top: `${top}%`},
                      isActive && styles.flatPinActive,
                    ]}>
                    <Text style={styles.flatPinEmoji}>📍</Text>
                  </Pressable>
                );
              })}
            </View>
          )}
          <View style={styles.controls} pointerEvents="box-none">
            {(IS_IOS
              ? [
                  {icon: '＋', onPress: zoomIn},
                  {icon: '−', onPress: zoomOut},
                  {icon: '🧭', onPress: reset},
                ]
              : [{icon: '🧭', onPress: reset}]
            ).map((b, i) => (
              <Pressable
                key={i}
                onPress={b.onPress}
                hitSlop={8}
                style={({pressed}) => [
                  styles.controlBtn,
                  pressed && {opacity: 0.8, transform: [{scale: 0.95}]},
                ]}>
                <Text style={styles.controlText}>{b.icon}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {selected ? (
          <View style={styles.selectedCard}>
            <Image source={selected.image} style={styles.selectedImg} />
            <View style={{flex: 1}}>
              <View style={styles.selectedTop}>
                <Text style={styles.selectedTitle} numberOfLines={1}>
                  {selected.name}
                </Text>
                <Pressable
                  onPress={() => setSelectedId(null)}
                  hitSlop={8}>
                  <Text style={styles.close}>✕</Text>
                </Pressable>
              </View>
              <View style={styles.pinRow}>
                <Text style={styles.pinLabel}>📍 {selected.country}</Text>
              </View>
              <View style={styles.actionRow}>
                <PrimaryAction
                  small
                  label="Get Route"
                  leading="➤"
                  onPress={openRoute}
                  style={{flex: 1}}
                />
                <PrimaryAction
                  small
                  label="Details"
                  trailing="›"
                  variant="secondary"
                  onPress={() =>
                    navigation.navigate('LocationDetails', {
                      locationId: selected.id,
                    })
                  }
                  style={{flex: 1}}
                />
              </View>
            </View>
          </View>
        ) : (
          <Text style={styles.hint}>Tap a pin to select a location</Text>
        )}

        <View style={styles.list}>
          {locationsRegistry.map(loc => (
            <Pressable
              key={loc.id}
              onPress={() => focus(loc.id)}
              style={({pressed}) => [
                styles.listItem,
                selectedId === loc.id && styles.listItemActive,
                pressed && {opacity: 0.9},
              ]}>
              <View style={styles.listIcon}>
                <Text style={{fontSize: 14}}>📍</Text>
              </View>
              <View style={{flex: 1}}>
                <Text style={styles.listTitle}>{loc.name}</Text>
                <Text style={styles.listSub}>{loc.country}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </ScreenFrame>
  );
};

const styles = StyleSheet.create({
  kicker: {
    ...typography.caption,
    color: palette.textSecondary,
  },
  title: {
    ...typography.display,
    marginBottom: 12,
  },
  scroll: {
    gap: 12,
    paddingBottom: 12,
  },
  mapWrap: {
    borderRadius: rounding.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: palette.rim,
    backgroundColor: palette.surfaceSoft,
  },
  flatMap: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#13163C',
    overflow: 'hidden',
  },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(180, 190, 240, 0.08)',
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(180, 190, 240, 0.08)',
  },
  flatPin: {
    position: 'absolute',
    width: 32,
    height: 36,
    marginLeft: -16,
    marginTop: -18,
    borderRadius: rounding.pill,
    backgroundColor: palette.accent,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  flatPinActive: {
    width: 38,
    height: 44,
    marginLeft: -19,
    marginTop: -22,
    backgroundColor: palette.accentGlow,
    borderColor: palette.accent,
    shadowColor: palette.accent,
    shadowOpacity: 0.7,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 0},
    elevation: 8,
  },
  flatPinEmoji: {
    fontSize: 14,
  },
  pin: {
    width: 30,
    height: 38,
    backgroundColor: palette.accent,
    borderRadius: rounding.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  pinActive: {
    width: 36,
    height: 44,
    backgroundColor: palette.accentGlow,
    borderColor: palette.accent,
  },
  pinEmoji: {
    fontSize: 14,
  },
  controls: {
    position: 'absolute',
    right: 10,
    top: 10,
    gap: 8,
  },
  controlBtn: {
    width: 42,
    height: 42,
    borderRadius: rounding.md,
    backgroundColor: 'rgba(14,16,48,0.85)',
    borderWidth: 1,
    borderColor: palette.rimStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlText: {
    color: palette.accent,
    fontSize: 18,
    fontWeight: '700',
  },
  selectedCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: palette.surface,
    padding: 12,
    borderRadius: rounding.lg,
    borderWidth: 1,
    borderColor: palette.rim,
  },
  selectedImg: {
    width: 52,
    height: 52,
    borderRadius: rounding.md,
  },
  selectedTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectedTitle: {
    ...typography.body,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  close: {
    color: palette.textMuted,
    fontSize: 16,
  },
  pinRow: {
    marginTop: 2,
  },
  pinLabel: {
    ...typography.caption,
    color: palette.textSecondary,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  hint: {
    ...typography.caption,
    color: palette.textMuted,
    textAlign: 'center',
    paddingVertical: 6,
  },
  list: {
    gap: 8,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: palette.surface,
    padding: 12,
    borderRadius: rounding.md,
    borderWidth: 1,
    borderColor: palette.rim,
  },
  listItemActive: {
    borderColor: palette.accent,
  },
  listIcon: {
    width: 32,
    height: 32,
    borderRadius: rounding.sm,
    backgroundColor: palette.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listTitle: {
    ...typography.body,
    fontWeight: '700',
  },
  listSub: {
    ...typography.caption,
    color: palette.textSecondary,
  },
});
