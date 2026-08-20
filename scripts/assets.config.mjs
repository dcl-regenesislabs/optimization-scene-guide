/**
 * Single manifest driving the whole asset pipeline:
 *   fetch-sources.mjs  — downloads every `url` into assets-src/<category>/<name>.glb
 *   build-shell.mjs    — assembles the KayKit pieces into the monolithic dungeon shell
 *   worsen.mjs         — produces the deliberately-heavy GLBs in assets/Models/
 *   report.mjs         — measures the damage
 *
 * This file is part of the guide: it documents exactly how every asset was
 * sourced and exactly how it was made heavy. Later commits reverse each knob.
 *
 * worsen knobs:
 *   upscale          texture upscale target (4096 / 2048 / 1024) — bloat, zero visual gain
 *   format           'png' (max bloat) or 'jpeg' q92 (normal/occlusion maps stay png)
 *   unshareTextures  embed a private copy of the texture per material (dedup lesson)
 *   duplicate        write N byte-identical files <out>_01..NN.glb (engine loads N copies)
 */

const OPENDCL = (cid) => ({
  url: `https://models.dclregenesislabs.xyz/blobs/${cid}`,
  license: 'OpenDCL free model catalog (models.dclregenesislabs.xyz)'
})

const KAYKIT_BASE =
  'https://raw.githubusercontent.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0/main/addons/kaykit_dungeon_remastered/Assets/gltf'
const KAYKIT = (file) => ({
  url: `${KAYKIT_BASE}/${file}`,
  license: 'CC0 — KayKit Dungeon Remastered by Kay Lousberg (kaylousberg.com)'
})

export const SHELL_PIECES = [
  { name: 'floor_tile_large', category: 'kaykit', ...KAYKIT('floor_tile_large.gltf.glb') },
  { name: 'floor_wood_large', category: 'kaykit', ...KAYKIT('floor_wood_large.gltf.glb') },
  { name: 'wall', category: 'kaykit', ...KAYKIT('wall.gltf.glb') },
  { name: 'wall_doorway', category: 'kaykit', ...KAYKIT('wall_doorway.glb') },
  { name: 'wall_arched', category: 'kaykit', ...KAYKIT('wall_arched.gltf.glb') },
  // same download as wall_doorway: fetch-sources extracts ONLY the door leaf
  // (hinge pivot at origin) so the scene can swing it open at runtime
  { name: 'door', category: 'kaykit', ...KAYKIT('wall_doorway.glb') }
]

/**
 * The dungeon architecture ships as individually-duplicated KayKit tile GLBs,
 * placed piece-by-piece as entities (642 of them) by src/dungeon/layout/shell.ts.
 * Every file re-embeds its own copy of the same 1024 KayKit atlas.
 */
export const SHELL_PIECE_MODELS = [
  { name: 'floor_tile_large', category: 'kaykit',
    worsen: { out: 'shell/floor_stone', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 12 } },
  { name: 'floor_wood_large', category: 'kaykit',
    worsen: { out: 'shell/floor_wood', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 4 } },
  { name: 'wall', category: 'kaykit',
    worsen: { out: 'shell/wall', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 12 } },
  { name: 'wall_doorway', category: 'kaykit',
    worsen: { out: 'shell/doorway_open', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 2 } },
  { name: 'wall_arched', category: 'kaykit',
    worsen: { out: 'shell/arch', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 1 } },
  { name: 'door', category: 'kaykit',
    worsen: { out: 'shell/door', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 6 } }
]

export const MODELS = [
  // ── structure accents ────────────────────────────────────────────────────
  { name: 'castle-cell-door', category: 'structure', animated: true, ...OPENDCL('bafybeighdrxh6oqlprebusgkfo2xjp4x7rf6l3laxizqps5et6bddymo2a'),
    worsen: { out: 'structure/cell_door', upscale: 2048, format: 'jpeg', unshareTextures: true, duplicate: 4 } },
  { name: 'puzzle04-library-door', category: 'structure', ...OPENDCL('bafybeicb4cjauarxusjn2lhfkxh6ox5pu6bgb2klewllygbww6dpjqlcde'),
    worsen: { out: 'structure/library_door', upscale: 2048, format: 'jpeg', unshareTextures: true, duplicate: 0 } },
  { name: 'pillar-cat-01', category: 'structure', ...OPENDCL('bafkreicnjsif2du3bj4wwxuykqcqqmotip4kl5ylentke3nm7zpgrnepma'),
    worsen: { out: 'structure/pillar', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 6 } },

  // ── heroes (the 4K poster children) ──────────────────────────────────────
  { name: 'tombs', category: 'props', ...OPENDCL('bafybeigic6xaaliukxadqx2suirhy45xckhbbywr4lbh7ypmqoqan37nze'),
    worsen: { out: 'props/tombs', upscale: 4096, format: 'png', unshareTextures: false, duplicate: 0 } },
  { name: 'scene-base', category: 'furniture', ...OPENDCL('bafybeiad32pfmy4cyfrutfwxgjrrz5zouy52lcnbaukxxfga5u23wdqrie'),
    worsen: { out: 'furniture/study_desk', upscale: 1024, format: 'jpeg', unshareTextures: false, duplicate: 2 } },
  { name: 'dungeon-props1', category: 'props', ...OPENDCL('bafybeicnyvdt6e7gqw2mwrou5diqaeam5l274wdrpz7ehr7ycrbgudysfq'),
    worsen: { out: 'props/dungeon_clutter', upscale: 1024, format: 'jpeg', unshareTextures: false, duplicate: 0 } },

  // ── furniture ────────────────────────────────────────────────────────────
  { name: 'tables', category: 'furniture', ...OPENDCL('bafkreids6km4rg4dclkzu5irudwmpzysyaxpklpbvafmuro3zymty2islu'),
    worsen: { out: 'furniture/tavern_tables', upscale: 2048, format: 'jpeg', unshareTextures: true, duplicate: 0 } },
  { name: 'fireplace', category: 'furniture', ...OPENDCL('bafkreihsms6jyvt2h5gyjgtwydsuxgndr7wmsglav7ptbuwqymfeka2tdq'),
    worsen: { out: 'furniture/fireplace', upscale: 2048, format: 'jpeg', unshareTextures: true, duplicate: 2 } },
  { name: 'bookshelf', category: 'furniture', ...OPENDCL('bafkreieuw7cjux7wd7bps2pywc62kfxfhntqph2lh6g4t6ofl7gprn3724'),
    worsen: { out: 'furniture/bookshelf', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 10 } },
  { name: 'chair-01', category: 'furniture', ...OPENDCL('bafybeif4nglnapbgcajhpfwy3a4lccari5hphxkesctfekuxb47d2ai2de'),
    worsen: { out: 'furniture/chair', upscale: 2048, format: 'jpeg', unshareTextures: true, duplicate: 4 } },
  { name: 'puzzle04-globe', category: 'furniture', ...OPENDCL('bafkreie25jx5n44fgbyhxrcrpz3utfve2mez3ehlekmvgcspkyyc5uq5xi'),
    worsen: { out: 'furniture/globe', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 0 } },
  { name: 'shelf-clickable', category: 'furniture', ...OPENDCL('bafkreia7ircwksgps6yzrkevlvi4r3wbpmg5nrt5f7uzstcgg7oweqiwoy'),
    worsen: { out: 'furniture/weapon_rack', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 4 } },
  { name: 'carpet', category: 'furniture', ...OPENDCL('bafybeifevkvhp4xvfeksh3r47amov2knhj7n6jdditcq3vymess7rs4f3m'),
    worsen: { out: 'furniture/carpet', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 3 } },

  // ── props ────────────────────────────────────────────────────────────────
  { name: 'antorcha', category: 'props', animated: true, ...OPENDCL('bafkreifr564lwpzbtxhz56yo653n52lripbabef4p5fyn3qliublamb2hi'),
    worsen: { out: 'props/torch', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 18 } },
  { name: 'statue-01', category: 'props', ...OPENDCL('bafkreicrcvgjylxakmowervart5zqzis5zw2vyfl2un6dhxk7x44jglnji'),
    worsen: { out: 'props/statue', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 8 } },
  { name: 'knight-statue', category: 'props', animated: true, ...OPENDCL('bafybeiaoc4l5fya4f7cuc5nm3wfiowkhxgwrind4uc4rc3olw2t4kjduie'),
    worsen: { out: 'props/knight_statue', upscale: 2048, format: 'jpeg', unshareTextures: true, duplicate: 4 } },
  { name: 'barrel-4', category: 'props', ...OPENDCL('bafkreiaekfuwym67avmkpnup33filplkcideiwtzdqsl4l4gaugelcqva4'),
    worsen: { out: 'props/barrel', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 8 } },
  { name: 'crate', category: 'props', ...OPENDCL('bafkreied5y23h6xtxh2udisbaap2zidnitpvlxigvjxydv3pemxadwtxz4'),
    worsen: { out: 'props/crate', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 10 } },
  { name: 'crate-long-02', category: 'props', ...OPENDCL('bafkreidzlfdzubsm3cpsvb3zz6hdtalrdwfjmbod7glv42lxgifmdij5zq'),
    worsen: { out: 'props/crate_long', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 4 } },
  { name: 'sword', category: 'props', ...OPENDCL('bafkreihwuuexytrgmly6bzl4t33vhs573fgrq2rjxxu4bgra4qldejdtlu'),
    worsen: { out: 'props/sword', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 10 } },
  { name: 'shield', category: 'props', animated: true, ...OPENDCL('bafkreigtdgoqedak2gqb3ycdo7xy4pt5wsjktmcftpdiv6ts2ztta4touu'),
    worsen: { out: 'props/shield', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 6 } },
  { name: 'cage', category: 'props', animated: true, ...OPENDCL('bafybeibwvmnuj5nn5u73245bily32b3hh2ad2fnc5bczddf4s5scfgbism'),
    worsen: { out: 'props/cage', upscale: 2048, format: 'jpeg', unshareTextures: true, duplicate: 3 } },
  { name: 'bones-skull-01', category: 'props', ...OPENDCL('bafkreibkqflvnidinpzob4ftar5tdpohg2jg3232ncbqevfwettqnzb6gq'),
    worsen: { out: 'props/bones_skull', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 8 } },
  { name: 'skull-01', category: 'props', animated: true, ...OPENDCL('bafkreigra6nqpiprrzktb43lymbma6fbaqcvdfocxctbit3svqgqrnxvbq'),
    worsen: { out: 'props/glow_skull', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 2 } },
  { name: 'crypt01', category: 'props', animated: true, ...OPENDCL('bafkreih3hvgt3rsvubpggo4ihbb2ctj7niwxjsjzezm6knr3ldwuctt244'),
    worsen: { out: 'props/crypt_a', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 0 } },
  { name: 'crypt02', category: 'props', animated: true, ...OPENDCL('bafkreia7r5uhqwjbc7mbcjdvycz2tesnxk52fsyzyt2fn26xk3oo5x4cy4'),
    worsen: { out: 'props/crypt_b', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 0 } },
  { name: 'crypt03', category: 'props', animated: true, ...OPENDCL('bafkreiginppshojrvplgkl5epxm6hobbi2vnp2qrou2igpitkl6vxu6igq'),
    worsen: { out: 'props/crypt_c', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 0 } },
  { name: 'french-grave', category: 'props', animated: true, ...OPENDCL('bafybeiaqcznakwvg7dywiwbqbodyn3b2ddg5aqj5zma6kt6dz2fdstrjju'),
    worsen: { out: 'props/french_grave', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 0 } },
  { name: 'chest', category: 'props', animated: true, ...OPENDCL('bafybeifwacvjice4kgjzm7mw56c3g4e5zsnmho6gge5z45utf4pillmoki'),
    worsen: { out: 'props/chest', upscale: 2048, format: 'jpeg', unshareTextures: true, duplicate: 4 } },
  { name: 'chest-pirates', category: 'props', animated: true, ...OPENDCL('bafkreibgwokrwgwjc44ah7yucmisphrtme4ua43ze3dfqp2qa6edh2g7ry'),
    worsen: { out: 'props/pirate_chest', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 0 } },
  { name: 'anvil-01', category: 'props', ...OPENDCL('bafkreid4r6mc2qvna3pw75huolo5kerttjkcanbikif6w6ce3544yecmaq'),
    worsen: { out: 'props/anvil', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 0 } },
  { name: 'armor', category: 'props', animated: true, ...OPENDCL('bafkreifjcxorkrnqojy3r7e2ljrrrfgjuboasgrz4yarr6bkmti6hpxthi'),
    worsen: { out: 'props/armor_pickup', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 0 } },
  { name: 'flag-01', category: 'props', animated: true, ...OPENDCL('bafybeic2ifhi23h3b4r67hau73wjb64rbo2zqxzeexexd6nsrifjygmw5m'),
    worsen: { out: 'props/wall_flag', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 2 } },

  // ── fx ───────────────────────────────────────────────────────────────────
  { name: 'big-flame', category: 'fx', animated: true, ...OPENDCL('bafybeiapjqysuo77ijdcphb3xkr56qksc2p4xshmaxze3oa5nbhpb35chy'),
    worsen: { out: 'fx/brazier_flame', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 4 } },

  // ── creatures ────────────────────────────────────────────────────────────
  { name: 'king', category: 'creatures', animated: true, ...OPENDCL('bafybeidrhe74ea3xbcwkxl2naro4ycifn7xbqhe2rigufasmx33td7eqii'),
    worsen: { out: 'creatures/king', upscale: 2048, format: 'jpeg', unshareTextures: true, duplicate: 0 } },
  { name: 'tomb-chaser', category: 'creatures', animated: true, ...OPENDCL('bafybeiayeu72llqjn35fgkzgtuanp6a6zojn4c56jicaj5znn5yrhbgbgy'),
    worsen: { out: 'creatures/ghost', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 0 } },
  { name: 'skeleton', category: 'creatures', animated: true, ...OPENDCL('bafybeidnsiuvx63ehekqakuevleeffrdbvkh4mbtgkfpcdboyfswr6edsu'),
    worsen: { out: 'creatures/skeleton', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 0 } },
  { name: 'skeleton-hands', category: 'creatures', animated: true, ...OPENDCL('bafybeidsl7o3wixgvnm7irepvowt2wcdfjmwnncp27guco474zciyruoai'),
    worsen: { out: 'creatures/skeleton_hands', upscale: 1024, format: 'jpeg', unshareTextures: true, duplicate: 0 } }
]

export const ALL_SOURCES = [...SHELL_PIECES, ...MODELS]
