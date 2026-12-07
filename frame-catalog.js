// Canvas avatar çerçevelerinin verisi. Yeni çerçeve: buraya bir satır + frame-art-*.js içinde bir register().
// catalog.js bu listeyi mağaza eşyasına çevirir; mağaza ve envanter koduna dokunmak gerekmez.
(function attachFrameData(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PyQuestFrameData = api;
})(globalThis, () => {
  // Fiyatlar tek yerden ayarlanır; satırdaki `price` bunu ezer.
  // Ölçü: tüm dersler+sınavlar+patronlar bir kez ~23.000 PyCoin, sonrası günde birkaç yüz; mitik aylar sürmeli.
  const PRICES = { common: 1500, uncommon: 3000, rare: 6000, epic: 12000, legendary: 25000, mythic: 50000, limited: 20000 };
  const LIMITED_UNTIL = '2027-02-28';

  const CATEGORIES = {
    classic: { name: 'Klasik', en: 'Classic' },
    minimal: { name: 'Minimal', en: 'Minimal', art: 'a' },
    neon: { name: 'Neon', en: 'Neon', art: 'a' },
    cyberpunk: { name: 'Siberpunk', en: 'Cyberpunk', art: 'a' },
    gaming: { name: 'Oyun', en: 'Gaming', art: 'a' },
    fantasy: { name: 'Fantastik', en: 'Fantasy', art: 'b' },
    legendary: { name: 'Efsane', en: 'Legends', art: 'b' },
    mythical: { name: 'Mitolojik', en: 'Mythical', art: 'b' },
    seasonal: { name: 'Mevsimlik', en: 'Seasonal', art: 'c' },
    nature: { name: 'Doğa', en: 'Nature', art: 'c' },
    technology: { name: 'Teknoloji', en: 'Technology', art: 'c' },
  };

  // [id, ad, name, açıklama, description, kategori, nadirlik, ek]
  const FRAMES = [
    ['hairline-orbit', 'İnce Yörünge', 'Hairline Orbit', 'İki ince yay ve çevrende sessizce dönen tek bir boncuk.', 'Two hairline arcs and a single bead circling quietly.', 'minimal', 'common'],
    ['twin-arc', 'İkiz Yay', 'Twin Arc', 'Karşılıklı iki köşeli yay, nefes alır gibi açılıp kapanır.', 'Two opposing bracket arcs that open and close like breathing.', 'minimal', 'common'],
    ['dot-halo', 'Nokta Halesi', 'Dot Halo', 'Noktalardan bir hale; üzerinden bir ışık dalgası geçer.', 'A halo of dots with a wave of light running across it.', 'minimal', 'common'],
    ['porcelain', 'Porselen', 'Porcelain', 'Beyaz porselen çift halka, üzerinde ağır ağır gezen bir parlaklık.', 'A white porcelain double ring with a slow travelling gleam.', 'minimal', 'common', { level: 3 }],

    ['neon-pulse', 'Neon Nabız', 'Neon Pulse', 'İki renkli neon tüpler kalp atışı gibi parlar.', 'Two-tone neon tubes that flare like a heartbeat.', 'neon', 'uncommon'],
    ['soundwave', 'Ses Dalgası', 'Soundwave', 'Çevrende zıplayan dairesel ekolayzır çubukları.', 'A circular equalizer bouncing around you.', 'neon', 'rare'],
    ['plasma-reactor', 'Plazma Reaktörü', 'Plasma Reactor', 'Manyetik halkada kaynayan plazma ve enerji kıvılcımları.', 'Boiling plasma in a magnetic ring, shedding sparks.', 'neon', 'epic'],
    ['electric-storm', 'Elektrik Fırtınası', 'Electric Storm', 'Çatallanan şimşekler halkanın etrafında patlar.', 'Forked lightning cracking all around the ring.', 'neon', 'legendary', { featured: true, isNew: true }],

    ['cyber-core', 'Siber Çekirdek', 'Cyber Core', 'Zıt yönlerde dönen köşeli gösterge dilimleri ve veri işaretleri.', 'Angular HUD segments counter-rotating with data ticks.', 'cyberpunk', 'rare'],
    ['glitch-protocol', 'Glitch Protokolü', 'Glitch Protocol', 'Kayan dilimler, renk ayrışması ve bozuk veri blokları.', 'Slipping slices, colour split and corrupt data blocks.', 'cyberpunk', 'rare'],
    ['digital-ghost', 'Dijital Hayalet', 'Digital Ghost', 'Tarama çizgili hologram bir kabuk, piksel piksel dağılır.', 'A scanlined hologram shell dissolving into pixels.', 'cyberpunk', 'epic'],
    ['crimson-shadow', 'Kızıl Gölge', 'Crimson Shadow', 'Kızıl bıçaklar ve arkalarından süzülen kara duman.', 'Crimson blades trailing black smoke.', 'cyberpunk', 'epic', { isNew: true }],

    ['pixel-quest', 'Piksel Görev', 'Pixel Quest', 'Piksel kalpler, yıldızlar ve altınlar yörüngede.', 'Pixel hearts, stars and coins in orbit.', 'gaming', 'uncommon'],
    ['checkpoint', 'Kontrol Noktası', 'Checkpoint', 'Dilim dilim dolan arcade halkası ve dalgalanan bayrak.', 'An arcade ring filling segment by segment, with a waving flag.', 'gaming', 'uncommon'],
    ['boss-horns', 'Patron Boynuzları', 'Boss Horns', 'Kavisli boynuzlar, kor gibi bir aura ve yükselen kıvılcımlar.', 'Curved horns, a smouldering aura and rising sparks.', 'gaming', 'epic'],
    ['champion-wings', 'Şampiyon Kanatları', 'Champion Wings', 'Çırpınan altın mekanik kanatlar ve zafer yıldızı.', 'Beating golden mech wings under a victory star.', 'gaming', 'legendary', { featured: true }],

    ['fairy-dust', 'Peri Tozu', 'Fairy Dust', 'Kanat çırpan ışık kelebekleri ve parıltı izi.', 'Fluttering light butterflies leaving a sparkle trail.', 'fantasy', 'uncommon'],
    ['ancient-rune', 'Kadim Rün', 'Ancient Rune', 'Dönen taş halkada sırayla uyanan rünler.', 'Runes waking one by one on a turning stone ring.', 'fantasy', 'rare', { level: 15 }],
    ['mystic-portal', 'Gizemli Portal', 'Mystic Portal', 'İçe doğru dönen büyü girdabı ve saçılan ışık.', 'A spiralling magic vortex throwing off light.', 'fantasy', 'epic', { featured: true }],
    ['frost-guardian', 'Buz Muhafızı', 'Frost Guardian', 'Sivri buz kristallerinden taç ve süzülen ayaz.', 'A crown of sharp ice crystals wrapped in drifting frost.', 'fantasy', 'epic', { level: 25 }],

    ['solar-flare', 'Güneş Patlaması', 'Solar Flare', 'Güneş tacı ışınları ve kavisli plazma yayları.', 'Solar corona rays and looping plasma prominences.', 'legendary', 'epic'],
    ['royal-crown', 'Kraliyet Tacı', 'Royal Crown', 'Mücevherli taç, kadife kırmızısı ve altın halka.', 'A jewelled crown over a velvet-red and gold ring.', 'legendary', 'legendary'],
    ['golden-emperor', 'Altın İmparator', 'Golden Emperor', 'Defne yaprakları, güneş ışınları ve akan altın parıltı.', 'Laurel leaves, sunburst rays and a flowing golden sheen.', 'legendary', 'legendary'],
    ['diamond-halo', 'Elmas Hale', 'Diamond Halo', 'Fasetli elmaslardan hale; ışık yüzeylerinde kırılır.', 'A halo of faceted diamonds that splits the light.', 'legendary', 'legendary', { level: 40 }],
    ['phoenix-flame', 'Anka Alevi', 'Phoenix Flame', 'Alevden anka kanatları, kuyruk tüyleri ve korlar.', 'Phoenix wings of living fire with tail plumes and embers.', 'legendary', 'mythic', { featured: true, isNew: true }],

    ['lunar-eclipse', 'Ay Tutulması', 'Lunar Eclipse', 'Tutulan ayın bakır halkası ve gece sisi.', 'The copper rim of an eclipsed moon in night mist.', 'mythical', 'epic'],
    ['celestial-orbit', 'Göksel Yörünge', 'Celestial Orbit', 'Eğik yörüngelerde gezegenler ve takımyıldız çizgileri.', 'Planets on tilted orbits linked by constellations.', 'mythical', 'legendary'],
    ['dark-matter', 'Karanlık Madde', 'Dark Matter', 'Işığı büken karanlık loblar ve mor lifler.', 'Light-bending dark lobes with violet filaments.', 'mythical', 'legendary'],
    ['dragon-coil', 'Ejder Sarmalı', 'Dragon Coil', 'Pulları parlayan bir ejderha avatarının çevresinde döner.', 'A scaled dragon winding around your avatar.', 'mythical', 'mythic', { featured: true }],
    ['void-walker', 'Boşluk Gezgini', 'Void Walker', 'Kara delik diski ve içine çekilen yıldızlar.', 'A black-hole accretion disc swallowing stars.', 'mythical', 'mythic', { isNew: true }],

    ['sakura-bloom', 'Sakura', 'Sakura Bloom', 'Çiçek açan dal ve süzülen pembe yapraklar.', 'A blossoming branch shedding pink petals.', 'seasonal', 'rare'],
    ['pumpkin-night', 'Balkabağı Gecesi', 'Pumpkin Night', 'Gülen balkabakları, yarasalar ve mor sis.', 'Grinning pumpkins, bats and violet fog.', 'seasonal', 'epic'],
    ['snowfall', 'Kar Küresi', 'Snow Globe', 'Kar yığını, yağan taneler ve çam dalları.', 'Snow banks, falling flakes and pine sprigs.', 'seasonal', 'limited', { until: LIMITED_UNTIL, isNew: true }],
    ['new-year', 'Yeni Yıl Ateşi', 'New Year Sparks', 'Çevrende patlayan havai fişekler.', 'Fireworks bursting around you.', 'seasonal', 'limited', { until: LIMITED_UNTIL, featured: true, isNew: true }],
    ['aurora', 'Kuzey Işıkları', 'Aurora', 'Yeşil ve mor ışık perdeleri dalgalanır.', 'Green and violet light curtains rippling.', 'seasonal', 'limited', { until: LIMITED_UNTIL, price: 25000, isNew: true }],

    ['emerald-aura', 'Zümrüt Aura', 'Emerald Aura', 'Sarmaşık yaprakları ve yanıp sönen ateş böcekleri.', 'Vine leaves and blinking fireflies.', 'nature', 'uncommon'],
    ['ocean-tide', 'Okyanus Gelgiti', 'Ocean Tide', 'Dönen dalga katmanları ve yükselen baloncuklar.', 'Rolling wave layers with rising bubbles.', 'nature', 'rare'],
    ['toxic-energy', 'Zehirli Enerji', 'Toxic Energy', 'Damlayan asit yeşili sıvı ve fokurdayan kabarcıklar.', 'Dripping acid-green sludge and popping bubbles.', 'nature', 'rare'],
    ['thorn-rose', 'Dikenli Gül', 'Thorn Rose', 'Dikenli sarmal üzerinde açan kırmızı güller.', 'Red roses opening on a thorned coil.', 'nature', 'epic'],
    ['magma-core', 'Magma Çekirdeği', 'Magma Core', 'Çatlayan kaya halkasından sızan lav.', 'Lava seeping through a cracked rock ring.', 'nature', 'epic'],

    ['gearworks', 'Dişli Düzeneği', 'Gearworks', 'Birbirine geçen pirinç dişliler döner.', 'Interlocking brass gears turning.', 'technology', 'uncommon', { level: 8 }],
    ['quantum-ring', 'Kuantum Halkası', 'Quantum Ring', 'Üç boyutlu yörüngelerde dolaşan elektronlar.', 'Electrons racing on three-dimensional orbits.', 'technology', 'rare'],
    ['holo-circuit', 'Holografik Devre', 'Holographic Circuit', 'Devre yolları boyunca akan holografik veri nabızları.', 'Holographic data pulses flowing along circuit traces.', 'technology', 'rare'],
    ['cosmic-explorer', 'Kozmik Kaşif', 'Cosmic Explorer', 'Küçük bir roket, halkalı gezegen ve yıldız tozu.', 'A tiny rocket, a ringed planet and star dust.', 'technology', 'rare'],
  ];

  function toItem([short, name, en, desc, enDesc, category, rarity, extra = {}]) {
    const id = `frame-${short}`;
    const byLevel = Boolean(extra.level);
    const item = {
      id, slot: 'frame', name, en, desc, enDesc, rarity, category,
      source: byLevel ? 'level' : 'shop',
      price: byLevel ? 0 : (extra.price || PRICES[rarity]),
      assetPath: `frame-art-${CATEGORIES[category].art}.js#${id}`,
      animationType: 'canvas',
      previewAsset: null, // önizleme çalışma anında aynı çiziciden üretilir
      isLimited: rarity === 'limited',
      isAvailable: true,
      unlockCondition: byLevel ? { type: 'level', level: extra.level } : { type: 'purchase' },
      featured: Boolean(extra.featured),
      isNew: Boolean(extra.isNew),
    };
    if (byLevel) item.unlockLevel = extra.level;
    if (extra.until) item.availableUntil = extra.until;
    return item;
  }

  return { PRICES, CATEGORIES, items: () => FRAMES.map(toItem) };
});
