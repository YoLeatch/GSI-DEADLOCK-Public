// Helpers compartilhados pelos overlays (overlay.html, damage-chart.html e
// damage.html).
//
// Os dados vem de overlay/data/catalog.js, gerado por
// tools/generate_overlay_assets.js. Este arquivo nao toca no DOM e nao chama
// fetch: funciona tanto servido por HTTP quanto aberto direto do disco
// (file://), e pode ser carregado no Node (tests/overlay_assets_test.js).
//
//   <script src="./data/catalog.js"></script>
//   <script src="./scripts/common.js"></script>
//
// Ordem importa: o catalogo precisa ser carregado antes das paginas usarem os
// helpers. Se o catalog.js ainda nao foi gerado, as funcoes continuam validas,
// so que sem icones de habilidade, itens e ultimates.

(function (root, factory) {
    const api = factory(root);
    if (typeof module === 'object' && module && module.exports) {
        module.exports = api;
    }
    root.DeadlockOverlay = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
    'use strict';

    const ASSET_ROOT = './assets/panorama/images';
    const HERO_PORTRAITS = ASSET_ROOT + '/heroes/';
    const ABILITY_ROOT = ASSET_ROOT + '/hud/abilities/';
    const ITEM_ROOT = ASSET_ROOT + '/items/';

    // Retrato generico quando o heroi do payload nao tem icone.
    const FALLBACK_ICON = 'genericperson';

    // Nome padrao -> nome interno/desenvolvimento, usado para localizar
    // panorama/images/heroes/<nome sem hero_>_sm_psd.png.
    const HERO_INTERNAL_NAMES = {
        'Abrams': 'hero_bull',
        'Apollo': 'hero_fencer',
        'Baba': 'hero_baba',
        'Bebop': 'hero_bebop',
        'Billy': 'hero_punkgoat',
        'Calico': 'hero_nano',
        'Celeste': 'hero_unicorn',
        'Deadman Danny': 'hero_deadpack',
        'The Doorman': 'hero_doorman',
        'Drifter': 'hero_drifter',
        'Dynamo': 'hero_sumo',
        'Graves': 'hero_necro',
        'Grey Talon': 'hero_archer',
        'Haze': 'hero_haze',
        'Holliday': 'hero_astro',
        'Infernus': 'hero_inferno',
        'Ivy': 'hero_tengu',
        'Kelvin': 'hero_kelvin',
        'Lady Geist': 'hero_spectre',
        'Lash': 'hero_lash',
        'McGinnis': 'hero_engineer',
        'Mina': 'hero_vampirebat',
        'Mirage': 'hero_mirage',
        'Mo & Krill': 'hero_digger',
        'Nurse Harrow': 'hero_nurse',
        'Paige': 'hero_bookworm',
        'Paradox': 'hero_chrono',
        'Pocket': 'hero_synth',
        'Rat King': 'hero_ratking',
        'Rem': 'hero_familiar',
        'Seven': 'hero_gigawatt',
        'Shiv': 'hero_shiv',
        'Silver': 'hero_werewolf',
        'Sinclair': 'hero_magician',
        'Solomon': 'hero_chessmaster',
        'Venator': 'hero_priest',
        'Victor': 'hero_frank',
        'Vindicta': 'hero_hornet',
        'Violet': 'hero_artist',
        'Viscous': 'hero_viscous',
        'Vyper': 'hero_kali',
        'Warden': 'hero_warden',
        'Wraith': 'hero_wraith',
        'Yamato': 'hero_yamato'
    };

    // Fallback por hero_id para os personagens ausentes da tabela acima.
    const HERO_ICONS = {
        1: 'inferno',        // Infernus
        2: 'gigawatt',       // Seven
        3: 'hornet',         // Vindicta
        4: 'spectre',        // Lady Geist
        6: 'bull',           // Abrams
        7: 'wraith',         // Wraith
        8: 'engineer',       // McGinnis
        10: 'chrono',        // Paradox
        11: 'sumo',          // Dynamo
        12: 'kelvin',        // Kelvin
        13: 'haze',          // Haze
        14: 'astro',         // Holliday
        15: 'bebop',         // Bebop
        16: 'nano',          // Calico
        17: 'archer',        // Grey Talon
        18: 'digger',        // Mo & Krill
        19: 'shiv',          // Shiv
        20: 'tengu',         // Ivy
        21: 'kali',          // Kali
        25: 'warden',        // Warden
        27: 'yamato',        // Yamato
        31: 'lash',          // Lash
        35: 'viscous',       // Viscous
        38: 'gunslinger',    // Gunslinger
        39: 'yakuza',        // The Boss
        46: 'genericperson', // Generic Person
        48: 'wrecker',       // Wrecker
        49: 'rutger',        // Rutger
        50: 'synth',         // Pocket
        51: 'thumper',       // Thumper
        52: 'mirage',        // Mirage
        53: 'slork',         // Fathom
        54: 'cadence',       // Cadence
        55: 'targetdummy',   // TargetDummy
        58: 'kali',          // Vyper
        59: 'vandal',        // Vandal
        60: 'magician',      // Sinclair
        61: 'trapper',       // Trapper
        62: 'operative',     // Raven
        63: 'vampirebat',    // Mina
        64: 'drifter',       // Drifter
        65: 'priest',        // Venator
        66: 'frank',         // Victor
        67: 'bookworm',      // Paige
        69: 'doorman',       // The Doorman
        70: 'skyrunner',     // Skyrunner
        71: 'swan',          // Swan
        72: 'punkgoat',      // Billy
        73: 'druid',         // Druid
        74: 'graf',          // Graf
        75: 'fortuna',       // Fortuna
        76: 'necro',         // Graves
        77: 'fencer',        // Apollo
        78: 'deadpack',      // Deadman Danny
        79: 'familiar',      // Rem
        80: 'werewolf',      // Silver
        81: 'unicorn',       // Celeste
        84: 'ratking',       // Rat King
        85: 'chessmaster',   // Solomon
        86: 'artist',        // Violet
        87: 'nurse',         // Nurse Harrow
        88: 'baba'           // Baba
    };

    // O nome da pasta de habilidades no jogo nem sempre e o slug do retrato
    // (Abrams usa "Hero Atlas", McGinnis usa "Hero Forge" etc.).
    const HERO_ABILITY_FOLDER_ALIASES = {
        bull: 'atlas',
        sumo: 'dynamo',
        archer: 'orion',
        spectre: 'ghost',
        engineer: 'forge',
        digger: 'moandkrill'
    };

    // Ids alternativos: o jogo renomeia o upgrade de um item entre patches e o
    // payload passa a mandar o id novo.
    const ITEM_ID_ALIASES = {
        upgrade_headshot_damage: 'upgrade_banshee_slugs',
        upgrade_silence_glyph: 'upgrade_targeted_silence',
        upgrade_weapon_siphon_bullets: 'upgrade_siphon_bullets',
        upgrade_recharging_bullets: 'upgrade_rechargingbullets'
    };

    // O Damage Report manda o dano de arma e de melee por token basico ou canonico.
    const BASIC_ABILITY_TOKEN_ALIASES = {
        weapon: ['weapon_damage', '3756461527', '2482363834'],
        melee: ['melee_damage', '45659397', '1633429680']
    };

    // Prefixos que aparecem no nome dos arquivos de habilidade, usados para
    // transformar o nome do arquivo em rotulo.
    const ICON_PREFIXES = [
        'haze', 'bull', 'inferno', 'kelvin', 'tengu', 'bebop', 'giga',
        'wraith', 'lash', 'spectre', 'engineer', 'hornet', 'vindicta',
        'geist', 'wasp'
    ];
    const TIER_COSTS = { 1: 800, 2: 1600, 3: 3200, 4: 6400, 5: 6400 };

    // ---- Catalogo -------------------------------------------------------

    function catalog() {
        return root && root.DeadlockCatalog ? root.DeadlockCatalog : null;
    }

    function hasCatalog() {
        return Boolean(catalog());
    }

    // Construido uma vez por catalogo carregado. As paginas carregam o
    // catalog.js antes deste script, mas o memo acompanha a identidade do
    // objeto para tolerar injecao posterior (testes).
    const memo = { source: null, value: null };

    function data() {
        const source = catalog();
        if (memo.value && memo.source === source) return memo.value;
        memo.source = source;
        memo.value = build(source);
        return memo.value;
    }

    // "Hero PunkGoat" -> "punkgoat", "Hero Mo and Krill" -> "moandkrill".
    function normalizeHeroKey(value) {
        return String(value || '')
            .replace(/^hero[\s_]+/i, '')
            .replace(/[^a-z0-9]/gi, '')
            .toLowerCase();
    }

    // "Lady Geist" -> "ladygeist".
    function normalizeHero(name) {
        return String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    }

    // "hud/abilities/haze/haze_sleep_dagger.psd"
    //   -> "haze/haze_sleep_dagger_psd.png".
    function abilityIconFile(file) {
        const pathValue = String(file || '');
        const marker = 'hud/abilities/';
        const index = pathValue.indexOf(marker);
        if (index !== -1) {
            return pathValue.slice(index + marker.length)
                .replace(/\.psd$/i, '_psd.png');
        }
        // Alguns icones do catalogo ficam em hud/forge, fora de abilities;
        // ../ preserva o caminho real a partir de hud/abilities/.
        const hudMarker = 'hud/';
        const hudIndex = pathValue.indexOf(hudMarker);
        if (hudIndex === -1) return '';
        return '../' + pathValue.slice(hudIndex + hudMarker.length)
            .replace(/\.psd$/i, '_psd.png');
    }

    function registerToken(map, token, icon) {
        const key = String(token || '').trim().toLowerCase();
        if (!key || !icon || map.has(key)) return;
        map.set(key, icon);
    }

    function build(source) {
        const result = {
            heroesById: new Map(),
            heroesByName: new Map(),
            heroesBySlug: new Map(),
            items: { byId: new Map(), byName: new Map(), byNameLower: new Map() },
            ultimates: new Map(),
            abilityFileByName: new Map(),
            heroAbilities: new Map(),
            heroTokens: new Map(),
            abilityTokens: new Map(),
            vdataIcons: new Map(),
            vdataItemIcons: new Map()
        };
        if (!source) return result;

        // Indice recursivo de assets/panorama/images/hud/abilities construido
        // primeiro para autocorrigir caminhos legados (ex.: wraith/wraith_*.png
        // ou ../forge/engineer_*.png) mesmo em catalog.js antigo no disco.
        const abilityFilesSet = new Set();
        (source.abilityFiles || []).forEach((relative) => {
            const clean = String(relative || '').trim();
            if (!clean) return;
            abilityFilesSet.add(clean);
            const name = clean.split('/').pop();
            if (name && !result.abilityFileByName.has(name)) {
                result.abilityFileByName.set(name, clean);
            }
        });

        function canonicalAbilityRel(rel) {
            const clean = String(rel || '').trim();
            if (!clean) return '';
            if (abilityFilesSet.size > 0) {
                if (abilityFilesSet.has(clean)) return clean;
                const base = clean.split('/').pop();
                if (base && result.abilityFileByName.has(base)) {
                    return result.abilityFileByName.get(base);
                }
            }
            return clean;
        }

        // Herois vindos do heroes.vdata (fonte primaria para slug, retratos e
        // habilidades mapeadas por slot/token).
        (source.heroes || []).forEach((hero) => {
            if (!hero || !hero.slug) return;
            const slug = String(hero.slug).toLowerCase();
            if (hero.id != null) result.heroesById.set(Number(hero.id), hero);
            if (hero.name) result.heroesByName.set(normalizeHero(hero.name), hero);
            if (hero.internal_name) result.heroesByName.set(normalizeHero(hero.internal_name), hero);
            result.heroesBySlug.set(slug, hero);

            if (Array.isArray(hero.slots) && hero.slots.length > 0) {
                const slotIcons = [];
                const heroTokens = result.heroTokens.get(slug) || new Map();
                hero.slots.forEach((slot) => {
                    if (!slot || !slot.icon) return;
                    const icon = canonicalAbilityRel(slot.icon);
                    if (!icon) return;
                    slotIcons.push(icon);
                    if (slot.id) {
                        registerToken(heroTokens, slot.id, icon);
                        registerToken(result.abilityTokens, slot.id, icon);
                        if (!result.vdataIcons.has(String(slot.id).toLowerCase())) {
                            result.vdataIcons.set(String(slot.id).toLowerCase(), icon);
                        }
                    }
                    if (slot.token) {
                        registerToken(heroTokens, slot.token, icon);
                        registerToken(result.abilityTokens, slot.token, icon);
                    }
                    if (slot.slot === 3 && hero.name) {
                        const heroKey = normalizeHero(hero.name);
                        if (!result.ultimates.has(heroKey)) {
                            result.ultimates.set(heroKey, {
                                hero: hero.name,
                                ultimate: slot.name || '',
                                ultimate_file: icon.split('/').pop()
                            });
                        }
                    }
                });
                if (!result.heroAbilities.has(slug) && slotIcons.length > 0) {
                    result.heroAbilities.set(slug, slotIcons);
                }
                if (heroTokens.size > 0) {
                    result.heroTokens.set(slug, heroTokens);
                }
            }
        });

        // development_name (upgrade_*) -> categoria (pasta) + arquivo do icone
        // + nome exibido.
        const items = source.items || {};
        Object.keys(items).forEach((category) => {
            (items[category] || []).forEach((item) => {
                if (!item || !item.file) return;
                const info = {
                    name: item.name || '',
                    category: category,
                    file: item.file,
                    tier: Number(item.tier) || 0,
                    cost: Number(item.cost) || 0
                };
                if (item.development_name) result.items.byId.set(item.development_name, info);
                if (item.name) {
                    result.items.byName.set(item.name, info);
                    result.items.byNameLower.set(String(item.name).trim().toLowerCase(), info);
                }
            });
        });

        (source.ultimates || []).forEach((row) => {
            const hero = normalizeHero(row && row.hero);
            if (hero && row.ultimate_file) result.ultimates.set(hero, row);
        });

        const vdataIcons = source.vdataIcons || {};
        Object.keys(vdataIcons).forEach((id) => {
            const rel = canonicalAbilityRel(vdataIcons[id]);
            if (rel) result.vdataIcons.set(String(id).toLowerCase(), rel);
        });

        const vdataItemIcons = source.vdataItemIcons || {};
        Object.keys(vdataItemIcons).forEach((id) => {
            const rel = vdataItemIcons[id];
            if (rel) result.vdataItemIcons.set(String(id).toLowerCase(), rel);
        });

        // Slug do heroi -> arquivos de icone, e token -> arquivo exato. Faz
        // merge preservando a prioridade de heroes_vdata.json.
        (source.heroAbilities || []).forEach((entry) => {
            if (!entry || !Array.isArray(entry.abilities)) return;
            const key = normalizeHeroKey(entry.hero_folder);
            if (!key) return;

            const icons = [];
            const seen = new Set();
            const heroTokens = result.heroTokens.get(key) || new Map();

            entry.abilities.forEach((ability) => {
                const icon = canonicalAbilityRel(abilityIconFile(ability && ability.file));
                // Entradas como "tokenA - tokenB" compartilham a mesma imagem.
                String(ability && ability.token || '').split(/\s+-\s+/).forEach((part) => {
                    const token = part.trim().toLowerCase();
                    registerToken(heroTokens, token, icon);
                    registerToken(result.abilityTokens, token, icon);
                    (BASIC_ABILITY_TOKEN_ALIASES[token] || []).forEach((alias) => {
                        registerToken(heroTokens, alias, icon);
                        registerToken(result.abilityTokens, alias, icon);
                    });
                });

                // weapon_damage/melee_damage nao entram nas colunas de
                // fallback, mas continuam nos mapas por token.
                if (!icon || /^(weapon|melee)_damage_psd\.png$/i.test(icon)) return;
                if (seen.has(icon)) return;
                seen.add(icon);
                icons.push({
                    icon: icon,
                    ultimate: Boolean(ability.type === 'ultimate')
                });
            });

            // A ultimate fica por ultimo, como nas colunas do grafico.
            icons.sort((a, b) => (a.ultimate === b.ultimate ? 0 : (a.ultimate ? 1 : -1)));
            const existingIcons = result.heroAbilities.get(key);
            if (!existingIcons || icons.length > existingIcons.length) {
                result.heroAbilities.set(key, icons.map((item) => item.icon));
            }
            if (heroTokens.size > 0) {
                result.heroTokens.set(key, heroTokens);
            }
        });

        // Aceita tambem o slug do retrato (bull, sumo, ...) compartilhando o
        // mesmo Map mesclado (heroes_vdata/slug primeiro, depois alias).
        Object.keys(HERO_ABILITY_FOLDER_ALIASES).forEach((slug) => {
            const alias = HERO_ABILITY_FOLDER_ALIASES[slug];
            const slugIcons = result.heroAbilities.get(slug);
            const aliasIcons = result.heroAbilities.get(alias);
            if (slugIcons && (!aliasIcons || slugIcons.length >= aliasIcons.length)) {
                result.heroAbilities.set(alias, slugIcons);
            } else if (aliasIcons) {
                result.heroAbilities.set(slug, aliasIcons);
            }
            const slugTokens = result.heroTokens.get(slug);
            const aliasTokens = result.heroTokens.get(alias);
            if (slugTokens || aliasTokens) {
                const merged = new Map();
                if (slugTokens) slugTokens.forEach((v, k) => registerToken(merged, k, v));
                if (aliasTokens) aliasTokens.forEach((v, k) => registerToken(merged, k, v));
                result.heroTokens.set(slug, merged);
                result.heroTokens.set(alias, merged);
            }
        });

        // Quando heroes_vdata.json traz os 4 slots completos, prioriza a ordem
        // exata de slots (0..3) vinda direto de heroes.vdata.
        (source.heroes || []).forEach((hero) => {
            if (!hero || !hero.slug || !Array.isArray(hero.slots)) return;
            const slug = String(hero.slug).toLowerCase();
            const slotIcons = hero.slots
                .slice()
                .sort((a, b) => Number(a.slot) - Number(b.slot))
                .map((s) => s && canonicalAbilityRel(s.icon))
                .filter(Boolean);
            if (slotIcons.length >= 4) {
                result.heroAbilities.set(slug, slotIcons);
                const alias = HERO_ABILITY_FOLDER_ALIASES[slug];
                if (alias) result.heroAbilities.set(alias, slotIcons);
            }
        });

        return result;
    }

    function itemTable() {
        return data().items;
    }

    function abilityFileIndex() {
        return data().abilityFileByName;
    }

    function abilityTokenMap() {
        return data().abilityTokens;
    }

    function heroTokenMap(slug) {
        const store = data().heroTokens;
        const alias = HERO_ABILITY_FOLDER_ALIASES[slug];
        return store.get(slug) || (alias && store.get(alias)) || null;
    }

    // Icones de habilidade de um heroi, na ordem do catalogo com a ultimate
    // por ultimo.
    function heroAbilityIcons(slug) {
        const store = data().heroAbilities;
        const alias = HERO_ABILITY_FOLDER_ALIASES[slug];
        return store.get(slug) || (alias && store.get(alias)) || [];
    }

    function ultimateRow(hero) {
        return data().ultimates.get(normalizeHero(hero)) || null;
    }

    // ---- Herois ---------------------------------------------------------

    // Slug do retrato, caindo no proprio nome do heroi do payload.
    function heroSlug(player) {
        if (!player) return '';
        const raw = String(player.hero || '').trim();
        const store = data();
        const fromVdata =
            (raw && store.heroesByName.get(normalizeHero(raw))) ||
            (player.hero_id != null && store.heroesById.get(Number(player.hero_id)));
        if (fromVdata && fromVdata.slug) return String(fromVdata.slug).toLowerCase();
        const internal = HERO_INTERNAL_NAMES[raw];
        if (internal) return internal.replace(/^hero_/, '').toLowerCase();
        if (player.hero_id != null && HERO_ICONS[player.hero_id]) {
            return HERO_ICONS[player.hero_id];
        }
        return raw.replace(/^hero_/, '').toLowerCase();
    }

    // Slug do retrato so quando o heroi e conhecido: quem chama prefere nao
    // exibir imagem a exibir o retrato de outro boneco.
    function heroPortraitSlug(player) {
        if (!player) return '';
        const store = data();
        const fromVdata =
            (player.hero && store.heroesByName.get(normalizeHero(player.hero))) ||
            (player.hero_id != null && store.heroesById.get(Number(player.hero_id)));
        if (fromVdata && fromVdata.slug) return String(fromVdata.slug).toLowerCase();
        const internal = HERO_INTERNAL_NAMES[player.hero];
        if (internal) return internal.replace(/^hero_/, '').toLowerCase();
        return HERO_ICONS[player.hero_id] || '';
    }

    function heroEntry(player) {
        if (!player) return null;
        const store = data();
        const raw = String(player.hero || '').trim();
        return (raw && store.heroesByName.get(normalizeHero(raw))) ||
            (player.hero_id != null && store.heroesById.get(Number(player.hero_id))) ||
            null;
    }

    function heroDisplayName(player) {
        if (!player) return '';
        if (player.hero) return String(player.hero);
        const entry = heroEntry(player);
        return (entry && entry.name) || '';
    }

    function heroIconUrl(slug) {
        return slug ? HERO_PORTRAITS + slug + '_sm_psd.png' : '';
    }

    function heroIcon(player) {
        const entry = heroEntry(player);
        if (entry && entry.sm_icon) return HERO_PORTRAITS + entry.sm_icon;
        return heroIconUrl(heroPortraitSlug(player));
    }

    function heroSmallIconCandidates(player) {
        const entry = heroEntry(player);
        const slug = (entry && entry.slug) || heroPortraitSlug(player);
        if (!slug) return [];
        const base = HERO_PORTRAITS + slug;
        const list = [];
        const pushUnique = (url) => {
            if (url && !list.includes(url)) list.push(url);
        };
        if (entry && entry.sm_icon) pushUnique(HERO_PORTRAITS + entry.sm_icon);
        pushUnique(base + '_sm_psd.png');
        if (entry && entry.card_icon) pushUnique(HERO_PORTRAITS + entry.card_icon);
        pushUnique(base + '_card_psd.png');
        pushUnique(base + '_mm_psd.png');
        return list;
    }

    function heroSmallIcon(player, failedSet) {
        const candidates = heroSmallIconCandidates(player);
        for (const url of candidates) {
            if (!failedSet || !failedSet.has(url)) return url;
        }
        return HERO_PORTRAITS + FALLBACK_ICON + '_sm_psd.png';
    }

    function heroCardIcon(player, variant, failedSet) {
        const entry = heroEntry(player);
        const slug = (entry && entry.slug) || heroPortraitSlug(player);
        if (!slug) return '';
        const base = HERO_PORTRAITS + slug;
        const candidates = [];
        if (variant === 'critical') candidates.push(base + '_card_critical_psd.png');
        else if (variant === 'gloat') candidates.push(base + '_card_gloat_psd.png');
        candidates.push(entry && entry.card_icon ? HERO_PORTRAITS + entry.card_icon : base + '_card_psd.png');
        candidates.push(entry && entry.sm_icon ? HERO_PORTRAITS + entry.sm_icon : base + '_sm_psd.png');
        for (const url of candidates) {
            if (!failedSet || !failedSet.has(url)) return url;
        }
        return '';
    }

    function heroAbilitySlotIcon(player, slotIndex, skill) {
        const entry = heroEntry(player);
        const slug = (entry && entry.slug) || heroSlug(player);
        let slotVdataIcon = '';
        if (entry && Array.isArray(entry.slots)) {
            const matched = entry.slots.find((s) => s && Number(s.slot) === Number(slotIndex));
            if (matched && matched.icon) slotVdataIcon = matched.icon;
        }
        const fallbackList = heroAbilityIcons(slug);
        const fallback = slotVdataIcon || fallbackList[slotIndex] || '';
        const resolved = resolveAbilityIcon(skill, slug, fallback);
        if (resolved) return resolved;
        if (Number(slotIndex) === 3) return ultIcon(player);
        return '';
    }

    function ultIcon(player) {
        if (!player) return '';
        const row = ultimateRow(player.hero);
        if (row) {
            const relative = abilityFileIndex().get(row.ultimate_file);
            if (relative) return ABILITY_ROOT + relative;
        }
        const heroVdata = player.hero_id != null
            ? data().heroesById.get(Number(player.hero_id))
            : null;
        if (heroVdata && Array.isArray(heroVdata.slots)) {
            const ult = heroVdata.slots.find((s) => s && s.slot === 3 && s.icon);
            if (ult) return ABILITY_ROOT + ult.icon;
        }
        return '';
    }

    // ---- Itens ----------------------------------------------------------

    function findItem(item) {
        if (!item) return null;
        const table = itemTable();
        const id = String(item.id || item.item_id || '');
        const rawName = String(item.name || '').trim();
        return table.byId.get(id) ||
            table.byId.get(ITEM_ID_ALIASES[id]) ||
            table.byName.get(rawName) ||
            table.byNameLower.get(rawName.toLowerCase()) || null;
    }

    function itemCost(item) {
        if (!item) return 0;
        const direct = Number(item.cost);
        if (Number.isFinite(direct) && direct > 0) return direct;
        const known = findItem(item);
        if (known && known.cost > 0) return known.cost;
        const tier = Number(item.tier) || (known && known.tier) || 0;
        return TIER_COSTS[tier] || 0;
    }

    // Prioriza vdataItemIcons (cobre brawl/seasonal/eventos/disabled e aliases _class);
    // depois a tabela; por ultimo, derivacao pelo designer name.
    function itemIcon(item) {
        if (!item) return '';
        const id = String(item.id || item.item_id || '').trim().toLowerCase();
        const aliasId = String(ITEM_ID_ALIASES[id] || '').toLowerCase();
        const vdataItems = data().vdataItemIcons;
        const vRel = (id && vdataItems.get(id)) || (aliasId && vdataItems.get(aliasId)) || '';
        if (vRel) return ITEM_ROOT + vRel;
        const known = findItem(item);
        if (known) return ITEM_ROOT + known.category + '/' + known.file;
        if (!item.category) return '';
        const slug = String(item.id || '').replace(/^upgrade_/, '');
        if (!slug) return '';
        return ITEM_ROOT + item.category + '/' + slug + '_psd.png';
    }

    // Nome exibido: payload, tabela e, por ultimo, o designer name.
    function itemLabel(item, fallback) {
        const empty = fallback === undefined ? '' : fallback;
        if (!item) return empty;
        const known = findItem(item);
        return item.name || (known && known.name) || item.id || empty;
    }

    // ---- Habilidades por token -----------------------------------------

    function abilitySourceTokenKeys(src) {
        if (!src) return [];
        const keys = [];
        [src.token, src.id, src.name].forEach((value) => {
            const raw = String(value == null ? '' : value).trim().toLowerCase();
            if (!raw) return;
            keys.push(raw);
            const id = raw.replace(/^(?:citadel_)?ability_/, '');
            keys.push(id, id.replace(/_/g, ' '));
        });
        return [...new Set(keys)];
    }

    // Resolve o icone de uma habilidade do payload: primeiro o token do
    // heroi, depois o mapa global, depois o nome do arquivo e, por fim, o
    // fallback posicional do catalogo.
    function resolveAbilityIcon(src, slug, fallbackRelative) {
        if (src) {
            const keys = abilitySourceTokenKeys(src);
            const heroTokens = heroTokenMap(slug);
            for (const key of keys) {
                const relative = heroTokens && heroTokens.get(key);
                if (relative) return ABILITY_ROOT + relative;
            }

            const globalTokens = abilityTokenMap();
            for (const key of keys) {
                const relative = globalTokens.get(key);
                if (relative) return ABILITY_ROOT + relative;
            }

            const vdataIcons = data().vdataIcons;
            if (src.id) {
                const vRel = vdataIcons.get(String(src.id).trim().toLowerCase());
                if (vRel) return ABILITY_ROOT + vRel;
            }

            // Fallback para fontes ainda nao mapeadas pelo catalogo.
            const files = abilityFileIndex();
            const candidates = [];
            const rawId = String(src.id || '')
                .replace(/^(?:citadel_)?ability_/, '')
                .toLowerCase();
            if (rawId) {
                candidates.push(rawId + '_psd.png');
                if (slug) candidates.push(slug + '_' + rawId + '_psd.png');
            }
            const rawName = String(src.name || '')
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '_')
                .replace(/^_+|_+$/g, '');
            if (rawName) {
                candidates.push(rawName + '_psd.png');
                if (slug) candidates.push(slug + '_' + rawName + '_psd.png');
            }
            for (const file of candidates) {
                const relative = files.get(file);
                if (relative) return ABILITY_ROOT + relative;
            }
        }
        return fallbackRelative ? ABILITY_ROOT + fallbackRelative : '';
    }

    // Lista deduplicada de candidatos (caminho canonico primeiro, depois
    // variantes raiz <-> subpasta para tolerar overrides legados).
    function abilityIconCandidates(src, slug, fallbackRelative) {
        const list = [];
        const pushUnique = (url) => {
            const clean = String(url || '').trim();
            if (clean && !list.includes(clean)) list.push(clean);
        };
        const addVariants = (url) => {
            if (!url) return;
            pushUnique(url);
            if (!url.startsWith(ABILITY_ROOT)) return;
            const rel = url.slice(ABILITY_ROOT.length);
            const base = rel.split('/').pop();
            if (!base) return;
            if (rel.includes('/')) {
                pushUnique(ABILITY_ROOT + base);
            } else if (!/^(weapon|melee)_damage_psd\.png$/i.test(base)) {
                const cleanSlug = String(slug || '').trim().toLowerCase();
                if (cleanSlug) {
                    pushUnique(ABILITY_ROOT + cleanSlug + '/' + base);
                    const alias = HERO_ABILITY_FOLDER_ALIASES[cleanSlug];
                    if (alias) pushUnique(ABILITY_ROOT + alias + '/' + base);
                }
            }
        };

        const primary = resolveAbilityIcon(src, slug, fallbackRelative);
        addVariants(primary);

        if (fallbackRelative) {
            const fbClean = String(fallbackRelative).trim();
            if (fbClean) {
                const fbUrl = fbClean.startsWith(ABILITY_ROOT)
                    ? fbClean
                    : ABILITY_ROOT + fbClean;
                addVariants(fbUrl);
            }
        }
        return list;
    }

    // "haze/haze_sleep_dagger_psd.png" -> "Sleep dagger".
    function prettyName(file) {
        const base = String(file || '').split('/').pop().replace(/_psd\.png$/i, '');
        const parts = base.split('_');
        if (parts.length > 1 && ICON_PREFIXES.includes(parts[0])) parts.shift();
        const text = parts.join(' ');
        return text.charAt(0).toUpperCase() + text.slice(1);
    }

    // ---- Formatacao -----------------------------------------------------

    // 12.3k: resumo compacto do dano e das almas.
    function formatDamage(value) {
        if (!Number.isFinite(value) || value <= 0) return '0';
        if (value < 1000) return String(Math.round(value));
        const thousands = value / 1000;
        return (thousands >= 100 ? Math.round(thousands)
            : Math.round(thousands * 10) / 10) + 'k';
    }

    // 25.4k: resumo usado nos cards e no HUD do jogador.
    function formatCompact(value) {
        const number = Number(value) || 0;
        if (number >= 1000) {
            const k = number / 1000;
            return (k >= 100 ? Math.round(k) : k.toFixed(1).replace('.0', '')) + 'k';
        }
        return String(number);
    }

    // 4.800: separador de milhar do jogo.
    function formatFull(value) {
        return String(Math.max(0, Math.round(Number(value) || 0)))
            .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }

    function formatClock(seconds) {
        const value = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
        const total = Math.floor(value);
        const minutes = Math.floor(total / 60);
        const rest = total % 60;
        return minutes + ':' + String(rest).padStart(2, '0');
    }

    function formatPlayerName(value, maxChars) {
        const limit = maxChars === undefined ? 12 : maxChars;
        const chars = Array.from(String(value || ''));
        if (chars.length <= limit) return chars.join('');
        return chars.slice(0, limit - 1).join('') + '\u2026';
    }

    return {
        ASSET_ROOT: ASSET_ROOT,
        HERO_PORTRAITS: HERO_PORTRAITS,
        ABILITY_ROOT: ABILITY_ROOT,
        ITEM_ROOT: ITEM_ROOT,
        FALLBACK_ICON: FALLBACK_ICON,

        HERO_INTERNAL_NAMES: HERO_INTERNAL_NAMES,
        HERO_ICONS: HERO_ICONS,
        HERO_ABILITY_FOLDER_ALIASES: HERO_ABILITY_FOLDER_ALIASES,
        ITEM_ID_ALIASES: ITEM_ID_ALIASES,
        BASIC_ABILITY_TOKEN_ALIASES: BASIC_ABILITY_TOKEN_ALIASES,
        ICON_PREFIXES: ICON_PREFIXES,

        hasCatalog: hasCatalog,
        catalogData: data,
        normalizeHero: normalizeHero,
        normalizeHeroKey: normalizeHeroKey,
        abilityIconFile: abilityIconFile,

        heroEntry: heroEntry,
        heroDisplayName: heroDisplayName,
        heroSlug: heroSlug,
        heroPortraitSlug: heroPortraitSlug,
        heroIconUrl: heroIconUrl,
        heroIcon: heroIcon,
        heroSmallIconCandidates: heroSmallIconCandidates,
        heroSmallIcon: heroSmallIcon,
        heroCardIcon: heroCardIcon,
        heroAbilitySlotIcon: heroAbilitySlotIcon,
        ultimateRow: ultimateRow,
        ultIcon: ultIcon,

        heroAbilityIcons: heroAbilityIcons,
        heroTokenMap: heroTokenMap,
        abilityTokenMap: abilityTokenMap,
        abilityFileIndex: abilityFileIndex,
        abilitySourceTokenKeys: abilitySourceTokenKeys,
        resolveAbilityIcon: resolveAbilityIcon,
        abilityIconCandidates: abilityIconCandidates,

        itemTable: itemTable,
        findItem: findItem,
        itemCost: itemCost,
        itemIcon: itemIcon,
        itemLabel: itemLabel,
        prettyName: prettyName,

        formatDamage: formatDamage,
        formatCompact: formatCompact,
        formatSouls: formatDamage,
        formatFull: formatFull,
        formatClock: formatClock,
        formatPlayerName: formatPlayerName
    };
});
