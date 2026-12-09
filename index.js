import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
    Client,
    GatewayIntentBits,
    Partials,
    Events,
    REST,
    Routes,
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType,
    ActivityType,
    MessageFlags,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    StringSelectMenuBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ComponentType,
    AttachmentBuilder,
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    SectionBuilder,
    ThumbnailBuilder,
    MediaGalleryBuilder,
    MediaGalleryItemBuilder,
} from 'discord.js';

import { createRequire } from 'node:module';
import { joinVoiceChannel, getVoiceConnection, VoiceConnectionStatus } from '@discordjs/voice';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const TOKEN = process.env.DISCORD_TOKEN;
const DEV_GUILD_ID = process.env.DEV_GUILD_ID || null;
const BOT_VERSION = '1.0.0';

const COLOR_PRIMARY = 0x5865f2;
const COLOR_SUCCESS = 0x57f287;
const COLOR_DANGER = 0xed4245;
const COLOR_WARNING = 0xfee75c;

const THAI_PROVINCES = [
    'กรุงเทพมหานคร', 'กระบี่', 'กาญจนบุรี', 'กาฬสินธุ์', 'กำแพงเพชร', 'ขอนแก่น',
    'จันทบุรี', 'ฉะเชิงเทรา', 'ชลบุรี', 'ชัยนาท', 'ชัยภูมิ', 'ชุมพร', 'เชียงราย',
    'เชียงใหม่', 'ตรัง', 'ตราด', 'ตาก', 'นครนายก', 'นครปฐม', 'นครพนม',
    'นครราชสีมา', 'นครศรีธรรมราช', 'นครสวรรค์', 'นนทบุรี', 'นราธิวาส', 'น่าน',
    'บึงกาฬ', 'บุรีรัมย์', 'ปทุมธานี', 'ประจวบคีรีขันธ์', 'ปราจีนบุรี', 'ปัตตานี',
    'พระนครศรีอยุธยา', 'พะเยา', 'พังงา', 'พัทลุง', 'พิจิตร', 'พิษณุโลก',
    'เพชรบุรี', 'เพชรบูรณ์', 'แพร่', 'ภูเก็ต', 'มหาสารคาม', 'มุกดาหาร',
    'แม่ฮ่องสอน', 'ยโสธร', 'ยะลา', 'ร้อยเอ็ด', 'ระนอง', 'ระยอง', 'ราชบุรี',
    'ลพบุรี', 'ลำปาง', 'ลำพูน', 'เลย', 'ศรีสะเกษ', 'สกลนคร', 'สงขลา', 'สตูล',
    'สมุทรปราการ', 'สมุทรสงคราม', 'สมุทรสาคร', 'สระแก้ว', 'สระบุรี', 'สิงห์บุรี',
    'สุโขทัย', 'สุพรรณบุรี', 'สุราษฎร์ธานี', 'สุรินทร์', 'หนองคาย', 'หนองบัวลำภู',
    'อ่างทอง', 'อำนาจเจริญ', 'อุดรธานี', 'อุตรดิตถ์', 'อุทัยธานี', 'อุบลราชธานี',
];
const PROVINCE_ROLE_PREFIX = '';
const PROVINCE_CHUNK_SIZE = 25;

const EMOJI_IDS = {
    help: '1573875933469745232',
    check: '1573875930806493284',
    partner: '1573875928461742140',
    bug: '1573875926075310080',
    glance: '1573875923093037167',
    info: '1573875920429908059',
    web: '1573875917867188254',
    community: '1573875915165933620',
    key: '1573875912087183573',
    policy: '1573875909663137852',
    pings: '1573875907016532068',
    update: '1573875903895699537',
    use: '1573875901114875935',
    data: '1573875897029623899',
    support: '1573875894471106781',
    staff: '1573875892072087602',
    apply: '1573875889111040030',
    premium: '1573875886271496223',
    enforce: '1573875884362960977',
    announce: '1573875882035253248',
    ticket: '1573875879430324305',
    bolt: '1573875877127917568',
    steps: '1573875874120335441',
    wait: '1573875871461281902',
    script: '1573875868978253834',
    cart: '1573875866608476210',
    tos: '1573875864184299641',
    link: '1573875861164265472',
    rules: '1573875858421055498',
    tiktok: '1573875855552155729',
    privacy: '1573875852628983941',
    giveaway: '1573875849889845348',
    paypal: '1573875847037845557',
    mobile: '1573875844965859490',
    card: '1573875841295712368',
    youtube: '1573875838582263909',
};

const EMOJI_FALLBACK = {
    help: '❓', check: '✅', partner: '🤝', bug: '🐛', glance: '👀', info: 'ℹ️', web: '🌐', community: '👥',
    key: '🔑', policy: '🛡️', pings: '🔔', update: '🔄', use: '⚠️', data: '🗄️', support: '🎧', staff: '👤',
    apply: '📋', premium: '👑', enforce: '🔨', announce: '📢', ticket: '🎫', bolt: '⚡', steps: '📝',
    wait: '⏳', script: '📜', cart: '🛒', tos: '📄', link: '🔗', rules: '📜', tiktok: '🎵', privacy: '🔒',
    giveaway: '🎁', paypal: '💳', mobile: '📱', card: '💳', youtube: '▶️',
};

const appEmojis = new Map();

function emojiData(key) {
    const name = `oh_${key}`;
    const found = appEmojis.get(name);
    if (found) return found;
    const id = EMOJI_IDS[key];
    return id ? { id, name, animated: false } : null;
}

function E(key) {
    const d = emojiData(key);
    return d ? `<${d.animated ? 'a' : ''}:${d.name}:${d.id}>` : EMOJI_FALLBACK[key] ?? '';
}

function btnEmoji(key) {
    const d = emojiData(key);
    return d ? { id: d.id, name: d.name, animated: d.animated } : EMOJI_FALLBACK[key];
}

const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

function loadStore() {
    try {
        if (!fs.existsSync(STORE_PATH)) return {};
        return JSON.parse(fs.readFileSync(STORE_PATH, 'utf-8'));
    } catch {
        return {};
    }
}

function saveStore(data) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

const storage = {
    getGuild(guildId) {
        const data = loadStore();
        return data[String(guildId)] || {};
    },
    setGuild(guildId, updates) {
        const data = loadStore();
        const gid = String(guildId);
        data[gid] = { ...(data[gid] || {}), ...updates };
        saveStore(data);
        return data[gid];
    },
    getValue(guildId, key, fallback = null) {
        const val = storage.getGuild(guildId)[key];
        return val === undefined ? fallback : val;
    },
    setValue(guildId, key, value) {
        storage.setGuild(guildId, { [key]: value });
    },
    getUser(guildId, userId, namespace) {
        const bucket = storage.getGuild(guildId)[namespace] || {};
        return bucket[String(userId)] || {};
    },
    setUser(guildId, userId, namespace, updates) {
        const bucket = storage.getGuild(guildId)[namespace] || {};
        bucket[String(userId)] = { ...(bucket[String(userId)] || {}), ...updates };
        storage.setValue(guildId, namespace, bucket);
        return bucket[String(userId)];
    },
};

function panelContainer(title, desc) {
    const container = new ContainerBuilder()
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(`### ${title}`))
        .addSeparatorComponents(new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small));
    if (desc) container.addTextDisplayComponents(new TextDisplayBuilder().setContent(desc));
    return container;
}

function plainContainer(text) {
    return new ContainerBuilder().addTextDisplayComponents(new TextDisplayBuilder().setContent(text));
}

function row(...components) {
    return new ActionRowBuilder().addComponents(...components);
}

function statusContainer(title, desc, color = COLOR_SUCCESS) {
    const icon = color === COLOR_DANGER ? E('use') : color === COLOR_WARNING ? E('info') : E('check');
    return new ContainerBuilder()
        .setAccentColor(color)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(`### ${icon} ${title}\n${desc}`));
}

function statusReply(title, desc, color = COLOR_SUCCESS, ephemeral = false) {
    return {
        components: [statusContainer(title, desc, color)],
        flags: MessageFlags.IsComponentsV2 | (ephemeral ? MessageFlags.Ephemeral : 0),
    };
}

function noPermissionReply() {
    return statusReply('ไม่มีสิทธิ์', 'คุณไม่มีสิทธิ์ใช้คำสั่งนี้', COLOR_DANGER, true);
}

function hasPerm(interaction, ...flags) {
    return Boolean(interaction.memberPermissions?.has(flags));
}

async function denyIfMissingPerm(interaction, ...flags) {
    if (!interaction.inGuild()) {
        await interaction.reply(statusReply('ใช้ได้เฉพาะในเซิร์ฟเวอร์', 'คำสั่งนี้ใช้ได้เฉพาะในเซิร์ฟเวอร์เท่านั้น', COLOR_DANGER, true));
        return true;
    }
    if (!hasPerm(interaction, ...flags)) {
        await interaction.reply(noPermissionReply());
        return true;
    }
    return false;
}

function chunk(array, size) {
    const out = [];
    for (let i = 0; i < array.length; i += size) out.push(array.slice(i, i + size));
    return out;
}

const HELP_SECTIONS = [
    ['ทั่วไป', [
        ['/help', 'เปิดเมนูช่วยเหลือและดูคำอธิบายคำสั่งทั้งหมด'],
        ['/info', 'แสดงข้อมูลพื้นฐานของบอท จำนวนเซิร์ฟเวอร์ จำนวนสมาชิก และเวอร์ชันบอท'],
        ['/serverinfo', 'แสดงข้อมูลเซิร์ฟเวอร์ เช่น สมาชิก ช่อง บูสต์ และยศต่าง ๆ'],
        ['/user', 'ดูข้อมูลสมาชิก Profile, Banner, ข้อมูลทั่วไป หรือยศ'],
    ]],
    ['การดูแลระบบ', [
        ['/ban', 'เปิดหรือปิดระบบแบนสมาชิก'],
        ['/kick', 'เตะสมาชิกออกจากเซิร์ฟเวอร์'],
        ['/mute', 'Mute สมาชิกตามระยะเวลาที่กำหนด หรือยกเลิก Mute'],
        ['/purge', 'ลบข้อความในห้องตามจำนวนที่ระบุ สูงสุด 100 ข้อความ'],
    ]],
    ['ระบบยศ', [
        ['/role addall', 'มอบยศที่เลือกให้สมาชิกทุกคนในเซิร์ฟเวอร์'],
        ['/role removeall', 'ดึงยศที่เลือกออกจากสมาชิกทุกคนในเซิร์ฟเวอร์'],
        ['/role add', 'มอบยศให้สมาชิกที่เลือก'],
        ['/role remove', 'ดึงยศออกจากสมาชิกที่เลือก'],
        ['/สร้างยศ77', 'สร้างยศสำหรับ 77 จังหวัดของประเทศไทย'],
        ['/ระบบรับยศ77', 'ส่งเมนูให้สมาชิกเลือกยศ 77 จังหวัด'],
        ['/autoguildtag', 'ตั้งค่ามอบยศอัตโนมัติเมื่อสมาชิกใส่ Server Tag'],
    ]],
    ['ระบบเซิร์ฟเวอร์', [
        ['/setup-verify', 'ติดตั้งระบบยืนยันตัวตนสมาชิก'],
        ['/embedsystem', 'แสดงวิธีป้องกันการใช้แอปภายนอกในห้อง'],
        ['/ticket-setup', 'ติดตั้งและตั้งค่าระบบ Ticket สำหรับรับเรื่องจากสมาชิก'],
        ['/confess_setup', 'ติดตั้งระบบฝากบอกแบบไม่ระบุตัวตน'],
        ['/voicechat', 'ตั้งค่าบอทให้อยู่ในห้องเสียงแบบ 24/7'],
        ['/ระบบบันทึก-เข้าออกห้อง', 'เปิดหรือปิดระบบบันทึกสมาชิกเข้าและออกห้องเสียง'],
        ['/emoji', 'อัปโหลดรูปภาพและสร้างเป็นอีโมจิของเซิร์ฟเวอร์'],
        ['/panel', 'สร้างหรือแก้ไขพาเนลข้อความ (รูปภาพ + กล่องโค้ด) ในห้องนี้'],
        ['/giveaway', 'เริ่ม จบ หรือสุ่มผู้ชนะใหม่ของระบบ Giveaway'],
    ]],
];

function helpBodyText(rows) {
    return rows.map(([n, d]) => `**\`${n}\`**\n${d}`).join('\n');
}

const HELP_ICONS = ['info', 'enforce', 'key', 'community'];

function buildHelpComponents(sectionIndex = 0) {
    const [title, rows] = HELP_SECTIONS[sectionIndex];
    const select = new StringSelectMenuBuilder()
        .setCustomId('help_category_select')
        .setPlaceholder('เลือกหมวดคำสั่ง...')
        .addOptions(
            HELP_SECTIONS.map((s, i) => ({
                label: s[0],
                value: String(i),
                emoji: btnEmoji(HELP_ICONS[i]),
                default: i === sectionIndex,
            })),
        );

    return [
        panelContainer(`${E('help')} เมนูช่วยเหลือ`, `**${E(HELP_ICONS[sectionIndex])} ${title}**\n\n${helpBodyText(rows)}`),
        row(select),
    ];
}

function buildVerifyComponents(roleId) {
    return [
        panelContainer('Verification', `Click the button below to verify and get the <@&${roleId}> role.`),
        row(new ButtonBuilder().setCustomId('verify_button').setLabel('Verify').setEmoji(btnEmoji('check')).setStyle(ButtonStyle.Success)),
    ];
}

function buildTicketPanelComponents() {
    return [
        panelContainer(`${E('ticket')} ระบบ Ticket`,'กดปุ่มด้านล่างเพื่อติดต่อทีมงาน'),
        row(new ButtonBuilder().setCustomId('ticket_open').setLabel('เปิด Ticket').setEmoji(btnEmoji('ticket')).setStyle(ButtonStyle.Primary)),
    ];
}

function buildTicketChannelComponents(userMention, supportRoleId) {
    const desc =
        (supportRoleId ? `<@&${supportRoleId}>\n` : '') +
        'ทีมงานจะเข้ามาช่วยเหลือคุณโดยเร็วที่สุด กรุณาอธิบายปัญหาหรือคำขอของคุณ';
    return [
        panelContainer(`${E('ticket')} Ticket ของ ${userMention}`, desc),
        row(
            new ButtonBuilder().setCustomId('ticket_claim').setLabel('รับเรื่อง').setEmoji(btnEmoji('staff')).setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('ticket_close').setLabel('ปิด Ticket').setEmoji(btnEmoji('privacy')).setStyle(ButtonStyle.Danger),
        ),
    ];
}

function buildConfessPanelComponents() {
    return [
        panelContainer(`${E('announce')} ฝากบอก`,'กดปุ่มด้านล่างเพื่อฝากบอกแบบไม่ระบุตัวตน ข้อความของคุณจะไม่แสดงชื่อผู้ส่ง'),
        row(new ButtonBuilder().setCustomId('confess_open_modal').setLabel('ฝากบอก').setEmoji(btnEmoji('announce')).setStyle(ButtonStyle.Primary)),
    ];
}

function buildProvinceRoleComponents() {
    const rows = chunk(THAI_PROVINCES, PROVINCE_CHUNK_SIZE).map((group, i) =>
        row(
            new StringSelectMenuBuilder()
                .setCustomId(`province_select_${i}`)
                .setPlaceholder(`จังหวัด (กลุ่มที่ ${i + 1})...`)
                .setMinValues(0)
                .setMaxValues(group.length)
                .addOptions(group.map((p) => ({ label: p, value: p }))),
        ),
    );
    return [panelContainer(`${E('web')} เลือกยศจังหวัดของคุณ`,'เลือกจังหวัดที่ต้องการจากเมนูด้านล่าง (เลือกได้จากทุกกลุ่ม)'), ...rows];
}

const GIVEAWAY_KEY = 'giveaways';

function parseDuration(str) {
    const m = /^(\d+)\s*([smhdw])$/i.exec(str.trim());
    if (!m) return null;
    const unit = { s: 1, m: 60, h: 3600, d: 86400, w: 604800 }[m[2].toLowerCase()];
    return Number(m[1]) * unit * 1000;
}

function pickWinners(entries, count) {
    const pool = [...entries];
    for (let i = pool.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, count);
}

function buildGiveawayComponents(g) {
    const ts = Math.floor(g.endsAt / 1000);
    const lines = [
        `**รางวัล:** ${g.prize}`,
        `**จัดโดย:** <@${g.hostId}>`,
        `**จำนวนผู้ชนะ:** ${g.winners}`,
        `**ผู้เข้าร่วม:** ${g.entries.length}`,
    ];
    if (g.ended) {
        lines.push(
            g.winnerIds.length
                ? `**ผู้ชนะ:** ${g.winnerIds.map((id) => `<@${id}>`).join(' ')}`
                : '**ผู้ชนะ:** ไม่มีผู้เข้าร่วม',
        );
    } else {
        lines.push(`**สิ้นสุด:** <t:${ts}:R> (<t:${ts}:f>)`);
    }

    return [
        panelContainer(`${E('giveaway')} ${g.ended ? 'Giveaway สิ้นสุดแล้ว' : 'Giveaway'}`, lines.join('\n')),
        row(
            new ButtonBuilder()
                .setCustomId('giveaway_join')
                .setLabel(g.ended ? 'สิ้นสุดแล้ว' : 'เข้าร่วม')
                .setEmoji(btnEmoji('giveaway'))
                .setStyle(g.ended ? ButtonStyle.Secondary : ButtonStyle.Success)
                .setDisabled(g.ended),
        ),
    ];
}

async function endGiveaway(guildId, messageId, { reroll = false } = {}) {
    const giveaways = storage.getValue(guildId, GIVEAWAY_KEY, {});
    const g = giveaways[messageId];
    if (!g) return null;
    if (!reroll && g.ended) return null;

    g.winnerIds = pickWinners(g.entries, g.winners);
    g.ended = true;
    giveaways[messageId] = g;
    storage.setValue(guildId, GIVEAWAY_KEY, giveaways);

    const channel = await client.channels.fetch(g.channelId).catch(() => null);
    if (!channel) return g;
    const message = await channel.messages.fetch(messageId).catch(() => null);
    if (message) {
        await message.edit({ components: buildGiveawayComponents(g), flags: MessageFlags.IsComponentsV2 }).catch(() => {});
    }

    const text = g.winnerIds.length
        ? `ยินดีด้วย ${g.winnerIds.map((id) => `<@${id}>`).join(' ')} 🎉\nคุณชนะ **${g.prize}**`
        : `ไม่มีผู้เข้าร่วม Giveaway **${g.prize}**`;
    const payload = {
        components: [panelContainer(`${E('giveaway')} ${reroll ? 'สุ่มผู้ชนะใหม่' : 'ประกาศผู้ชนะ'}`, text)],
        flags: MessageFlags.IsComponentsV2,
        allowedMentions: { users: g.winnerIds, repliedUser: false },
    };
    if (message) await message.reply(payload).catch(() => channel.send(payload).catch(() => {}));
    else await channel.send(payload).catch(() => {});
    return g;
}

async function checkGiveaways() {
    for (const [guildId, data] of Object.entries(loadStore())) {
        for (const [messageId, g] of Object.entries(data[GIVEAWAY_KEY] || {})) {
            if (!g.ended && g.endsAt <= Date.now()) {
                await endGiveaway(guildId, messageId).catch((err) => console.error('[Giveaway] end failed:', err));
            }
        }
    }
}

const PROGRESS_NS = 'progress';

function getProgressState(guildId, userId) {
    return {
        dailyReminder: false,
        claimNotify: false,
        tracking: false,
        pointsCollected: 0,
        xpEarned: 0,
        webhookUrl: null,
        ...storage.getUser(guildId, userId, PROGRESS_NS),
    };
}

function toggleButton(customId, label, enabled, emojiKey) {
    return new ButtonBuilder()
        .setCustomId(customId)
        .setEmoji(btnEmoji(emojiKey))
        .setLabel(`${label}: ${enabled ? 'เปิด' : 'ปิด'}`)
        .setStyle(enabled ? ButtonStyle.Success : ButtonStyle.Secondary);
}

function buildProgressComponents(state) {
    const statusText = state.tracking ? '🟢 กำลังติดตาม' : '⚪ ยังไม่ได้เริ่มติดตาม';

    const settings = panelContainer(
        `${E('steps')} แผงติดตามความคืบหน้า`,
        '**แจ้งเตือนรายวัน**\nส่งข้อความแจ้งเตือนทาง DM หาคุณทุกวัน\n\n' +
            '**แจ้งเตือนเมื่อรับรางวัลได้**\nบอทจะทักคุณทันทีที่ถึงรอบรับรางวัลถัดไป',
    );
    const settingsRow = row(
        toggleButton('progress_toggle_daily', 'แจ้งเตือนรายวัน', state.dailyReminder, 'pings'),
        toggleButton('progress_toggle_claim', 'แจ้งเตือนรับรางวัล', state.claimNotify, 'giveaway'),
    );

    const stats = panelContainer(
        `${E('data')} สถิติกิจกรรม`,
        `สถานะ: **${statusText}**\n` +
            `แต้มที่เก็บได้ทั้งหมด: **${state.pointsCollected}**\n` +
            `XP ที่ได้รับทั้งหมด: **${state.xpEarned}**\n` +
            `Webhook: ${state.webhookUrl ? `${E('check')} ตั้งค่าแล้ว` : '❌ ยังไม่ได้ตั้งค่า'}`,
    );
    const statsRow = row(
        new ButtonBuilder()
            .setCustomId('progress_toggle_tracking')
            .setEmoji(btnEmoji('bolt'))
            .setLabel(state.tracking ? 'หยุดติดตาม' : 'เริ่มติดตาม')
            .setStyle(state.tracking ? ButtonStyle.Danger : ButtonStyle.Success),
        new ButtonBuilder().setCustomId('progress_set_webhook').setEmoji(btnEmoji('link')).setLabel('ตั้งค่า Webhook').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
            .setCustomId('progress_test_webhook')
            .setEmoji(btnEmoji('check'))
            .setLabel('ทดสอบ Webhook')
            .setStyle(ButtonStyle.Secondary)
            .setDisabled(!state.webhookUrl),
    );

    return [settings, settingsRow, stats, statsRow];
}

const panelUploads = new Map();

function buildPanelContainer({ title, image, code }) {
    return new ContainerBuilder()
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(`### ${title}`))
        .addSeparatorComponents(new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small))
        .addMediaGalleryComponents(new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder().setURL(image)))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(`\`\`\`lua\n${code}\n\`\`\``));
}

async function findPanel(channel) {
    const messages = await channel.messages.fetch({ limit: 50 });
    return messages.find((m) => {
        if (m.author.id !== client.user.id || !m.flags.has(MessageFlags.IsComponentsV2)) return false;
        if (m.components.length !== 1) return false;
        const parts = m.components[0].components ?? [];
        return (
            parts.some((p) => p.type === ComponentType.MediaGallery) &&
            parts.some((p) => p.type === ComponentType.TextDisplay && p.content?.startsWith('```lua'))
        );
    });
}

function readPanelContent(message) {
    const parts = message?.components[0]?.components;
    if (!parts) return { title: '', image: '', code: '' };
    const text = parts.filter((p) => p.type === ComponentType.TextDisplay);
    const gallery = parts.find((p) => p.type === ComponentType.MediaGallery);
    return {
        title: text[0]?.content.replace(/^### /, '') ?? '',
        image: gallery?.items[0]?.media.url ?? '',
        code: text[1]?.content.replace(/^```lua\n|\n```$/g, '') ?? '',
    };
}

function panelInput(id, label, value, max, style = TextInputStyle.Short) {
    const field = new TextInputBuilder().setCustomId(id).setLabel(label).setStyle(style).setMaxLength(max).setRequired(true);
    if (value) field.setValue(value.slice(0, max));
    return new ActionRowBuilder().addComponents(field);
}

const commandBuilders = [
    new SlashCommandBuilder().setName('help').setDescription('เปิดเมนูช่วยเหลือและดูคำอธิบายคำสั่งทั้งหมด'),

    new SlashCommandBuilder().setName('info').setDescription('แสดงข้อมูลพื้นฐานของบอท'),

    new SlashCommandBuilder()
        .setName('serverinfo')
        .setDescription('แสดงข้อมูลเซิร์ฟเวอร์')
        .setDMPermission(false),

    new SlashCommandBuilder()
        .setName('user')
        .setDescription('ดูข้อมูลสมาชิก Profile, Banner, ยศ')
        .setDMPermission(false)
        .addUserOption((o) => o.setName('member').setDescription('สมาชิกที่ต้องการดูข้อมูล (ค่าเริ่มต้นคือตัวคุณเอง)')),

    new SlashCommandBuilder()
        .setName('ban')
        .setDescription('เปิดหรือปิดระบบแบนสมาชิก')
        .setDMPermission(false)
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
        .addStringOption((o) =>
            o.setName('state').setDescription('เปิด หรือ ปิด ระบบแบน').setRequired(true)
                .addChoices({ name: 'เปิด', value: 'on' }, { name: 'ปิด', value: 'off' }),
        ),

    new SlashCommandBuilder()
        .setName('kick')
        .setDescription('เตะสมาชิกออกจากเซิร์ฟเวอร์')
        .setDMPermission(false)
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
        .addUserOption((o) => o.setName('member').setDescription('สมาชิกที่ต้องการเตะ').setRequired(true))
        .addStringOption((o) => o.setName('reason').setDescription('เหตุผล (ถ้ามี)')),

    new SlashCommandBuilder()
        .setName('mute')
        .setDescription('Mute สมาชิกตามระยะเวลาที่กำหนด หรือยกเลิก Mute')
        .setDMPermission(false)
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
        .addUserOption((o) => o.setName('member').setDescription('สมาชิกที่ต้องการ mute').setRequired(true))
        .addStringOption((o) => o.setName('duration').setDescription('ระยะเวลา เช่น 10m, 1h, 1d (เว้นว่างเพื่อยกเลิก mute)'))
        .addStringOption((o) => o.setName('reason').setDescription('เหตุผล (ถ้ามี)')),

    new SlashCommandBuilder()
        .setName('purge')
        .setDescription('ลบข้อความในห้องตามจำนวนที่ระบุ สูงสุด 100 ข้อความ')
        .setDMPermission(false)
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        .addIntegerOption((o) => o.setName('amount').setDescription('จำนวนข้อความที่ต้องการลบ (1-100)').setRequired(true).setMinValue(1).setMaxValue(100))
        .addUserOption((o) => o.setName('member').setDescription('ลบเฉพาะข้อความของสมาชิกคนนี้ (ถ้ามี)')),

    new SlashCommandBuilder()
        .setName('role')
        .setDescription('จัดการยศสมาชิก')
        .setDMPermission(false)
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
        .addSubcommand((s) =>
            s.setName('add').setDescription('มอบยศให้สมาชิกที่เลือก')
                .addUserOption((o) => o.setName('member').setDescription('สมาชิก').setRequired(true))
                .addRoleOption((o) => o.setName('role').setDescription('ยศ').setRequired(true)),
        )
        .addSubcommand((s) =>
            s.setName('remove').setDescription('ดึงยศออกจากสมาชิกที่เลือก')
                .addUserOption((o) => o.setName('member').setDescription('สมาชิก').setRequired(true))
                .addRoleOption((o) => o.setName('role').setDescription('ยศ').setRequired(true)),
        )
        .addSubcommand((s) =>
            s.setName('addall').setDescription('มอบยศที่เลือกให้สมาชิกทุกคนในเซิร์ฟเวอร์')
                .addRoleOption((o) => o.setName('role').setDescription('ยศ').setRequired(true)),
        )
        .addSubcommand((s) =>
            s.setName('removeall').setDescription('ดึงยศที่เลือกออกจากสมาชิกทุกคนในเซิร์ฟเวอร์')
                .addRoleOption((o) => o.setName('role').setDescription('ยศ').setRequired(true)),
        ),

    new SlashCommandBuilder()
        .setName('สร้างยศ77')
        .setDescription('สร้างยศสำหรับ 77 จังหวัดของประเทศไทย')
        .setDMPermission(false)
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

    new SlashCommandBuilder()
        .setName('ระบบรับยศ77')
        .setDescription('ส่งเมนูให้สมาชิกเลือกยศ 77 จังหวัด')
        .setDMPermission(false)
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

    new SlashCommandBuilder()
        .setName('autoguildtag')
        .setDescription('ตั้งค่ามอบยศอัตโนมัติเมื่อสมาชิกใส่ Server Tag')
        .setDMPermission(false)
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
        .addRoleOption((o) => o.setName('role').setDescription('ยศที่จะมอบให้อัตโนมัติเมื่อสมาชิกใส่ Server Tag ของเซิร์ฟเวอร์นี้').setRequired(true)),

    new SlashCommandBuilder()
        .setName('setup-verify')
        .setDescription('ติดตั้งระบบยืนยันตัวตนสมาชิก')
        .setDMPermission(false)
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addRoleOption((o) => o.setName('role').setDescription('ยศที่จะมอบให้เมื่อยืนยันตัวตนสำเร็จ').setRequired(true))
        .addChannelOption((o) => o.setName('channel').setDescription('ห้องที่จะส่งข้อความยืนยันตัวตน (ค่าเริ่มต้นคือห้องนี้)').addChannelTypes(ChannelType.GuildText)),

    new SlashCommandBuilder()
        .setName('embedsystem')
        .setDescription('แสดงวิธีป้องกันการใช้แอปภายนอกในห้อง')
        .setDMPermission(false)
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    new SlashCommandBuilder()
        .setName('ticket-setup')
        .setDescription('ติดตั้งและตั้งค่าระบบ Ticket สำหรับรับเรื่องจากสมาชิก')
        .setDMPermission(false)
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addChannelOption((o) => o.setName('channel').setDescription('ห้องที่จะส่งข้อความเปิด ticket (ค่าเริ่มต้นคือห้องนี้)').addChannelTypes(ChannelType.GuildText))
        .addChannelOption((o) => o.setName('category').setDescription('หมวดหมู่ (category) ที่จะสร้างห้อง ticket ไว้ข้างใน').addChannelTypes(ChannelType.GuildCategory))
        .addRoleOption((o) => o.setName('support_role').setDescription('ยศทีมงานที่จะเห็น ticket ทุกอัน (ถ้ามี)')),

    new SlashCommandBuilder()
        .setName('confess_setup')
        .setDescription('ติดตั้งระบบฝากบอกแบบไม่ระบุตัวตน')
        .setDMPermission(false)
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addChannelOption((o) => o.setName('post_channel').setDescription('ห้องที่จะข้อความฝากบอกถูกส่งไปแสดง').setRequired(true).addChannelTypes(ChannelType.GuildText))
        .addChannelOption((o) => o.setName('panel_channel').setDescription('ห้องที่จะแสดงปุ่มฝากบอก (ค่าเริ่มต้นคือห้องนี้)').addChannelTypes(ChannelType.GuildText)),

    new SlashCommandBuilder()
        .setName('voicechat')
        .setDescription('ตั้งค่าบอทให้อยู่ในห้องเสียงแบบ 24/7')
        .setDMPermission(false)
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addChannelOption((o) => o.setName('channel').setDescription('ห้องเสียงที่ต้องการให้บอทเข้าไปอยู่ตลอดเวลา (เว้นว่างเพื่อให้บอทออก)').addChannelTypes(ChannelType.GuildVoice)),

    new SlashCommandBuilder()
        .setName('ระบบบันทึก-เข้าออกห้อง')
        .setDescription('เปิดหรือปิดระบบบันทึกสมาชิกเข้าและออกห้องเสียง')
        .setDMPermission(false)
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addStringOption((o) =>
            o.setName('state').setDescription('เปิด หรือ ปิด ระบบบันทึก').setRequired(true)
                .addChoices({ name: 'เปิด', value: 'on' }, { name: 'ปิด', value: 'off' }),
        )
        .addChannelOption((o) => o.setName('channel').setDescription('ห้องที่จะส่ง log (จำเป็นเมื่อเปิด)').addChannelTypes(ChannelType.GuildText)),

    new SlashCommandBuilder()
        .setName('emoji')
        .setDescription('อัปโหลดรูปภาพและสร้างเป็นอีโมจิของเซิร์ฟเวอร์')
        .setDMPermission(false)
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuildExpressions ?? PermissionFlagsBits.ManageEmojisAndStickers)
        .addStringOption((o) => o.setName('name').setDescription('ชื่ออีโมจิ (2-32 ตัวอักษร, a-z, 0-9, _)').setRequired(true))
        .addAttachmentOption((o) => o.setName('image').setDescription('ไฟล์รูปภาพ (png, jpg, gif) ขนาดไม่เกิน 256KB').setRequired(true)),

    new SlashCommandBuilder()
        .setName('panel')
        .setDescription('สร้างหรือแก้ไขพาเนลข้อความ (รูปภาพ + กล่องโค้ด) ในห้องนี้')
        .setDMPermission(false)
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addAttachmentOption((o) => o.setName('file').setDescription('รูปภาพ/GIF จากเครื่องของคุณ'))
        .addBooleanOption((o) => o.setName('new').setDescription('ส่งพาเนลใหม่แทนการแก้ไขพาเนลล่าสุด')),

    new SlashCommandBuilder()
        .setName('giveaway')
        .setDescription('จัดการระบบ Giveaway')
        .setDMPermission(false)
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addSubcommand((s) =>
            s.setName('start').setDescription('เริ่ม Giveaway ใหม่')
                .addStringOption((o) => o.setName('prize').setDescription('รางวัล').setRequired(true).setMaxLength(200))
                .addStringOption((o) => o.setName('duration').setDescription('ระยะเวลา เช่น 30m, 2h, 1d, 1w').setRequired(true))
                .addIntegerOption((o) => o.setName('winners').setDescription('จำนวนผู้ชนะ (ค่าเริ่มต้น 1)').setMinValue(1).setMaxValue(20))
                .addChannelOption((o) => o.setName('channel').setDescription('ห้องที่จะส่ง Giveaway (ค่าเริ่มต้นคือห้องนี้)').addChannelTypes(ChannelType.GuildText)),
        )
        .addSubcommand((s) =>
            s.setName('end').setDescription('จบ Giveaway ทันที')
                .addStringOption((o) => o.setName('message_id').setDescription('ID ข้อความของ Giveaway').setRequired(true)),
        )
        .addSubcommand((s) =>
            s.setName('reroll').setDescription('สุ่มผู้ชนะใหม่ของ Giveaway ที่จบแล้ว')
                .addStringOption((o) => o.setName('message_id').setDescription('ID ข้อความของ Giveaway').setRequired(true)),
        ),

    new SlashCommandBuilder()
        .setName('progress')
        .setDescription('เปิดแผงติดตามความคืบหน้าและสถิติส่วนตัวของคุณ')
        .setDMPermission(false),
];

const require = createRequire(import.meta.url);
const { DefaultWebSocketManagerOptions } = require(
    require.resolve('@discordjs/ws', { paths: [require.resolve('discord.js')] }),
);
DefaultWebSocketManagerOptions.identifyProperties.browser = 'Discord VR';
console.log('[VR] identify browser =', DefaultWebSocketManagerOptions.identifyProperties.browser);

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildPresences,
    ],
    partials: [Partials.GuildMember, Partials.User],
});

const commandHandlers = {
    async help(interaction) {
        await interaction.reply({ components: buildHelpComponents(0), flags: MessageFlags.IsComponentsV2 });
    },

    async info(interaction) {
        const uptimeSec = Math.floor(process.uptime());
        const h = Math.floor(uptimeSec / 3600);
        const m = Math.floor((uptimeSec % 3600) / 60);
        const s = uptimeSec % 60;
        const memberCount = client.guilds.cache.reduce((sum, g) => sum + (g.memberCount || 0), 0);

        const section = new SectionBuilder()
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`### ${E('info')} ${client.user.username}`),
                new TextDisplayBuilder().setContent(
                    `เวอร์ชันบอท: \`${BOT_VERSION}\`\n` +
                        `เซิร์ฟเวอร์ทั้งหมด: **${client.guilds.cache.size}**\n` +
                        `สมาชิกทั้งหมด: **${memberCount}**\n` +
                        `เวลาทำงาน: **${h}h ${m}m ${s}s**\n` +
                        `Ping: **${Math.round(client.ws.ping)}ms**`,
                ),
            )
            .setThumbnailAccessory(new ThumbnailBuilder().setURL(client.user.displayAvatarURL()));

        const container = new ContainerBuilder().addSectionComponents(section);
        await interaction.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
    },

    async serverinfo(interaction) {
        const guild = interaction.guild;
        const textCh = guild.channels.cache.filter((c) => c.type === ChannelType.GuildText).size;
        const voiceCh = guild.channels.cache.filter((c) => c.type === ChannelType.GuildVoice).size;

        const section = new SectionBuilder()
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`### ${E('community')} ${guild.name}`),
                new TextDisplayBuilder().setContent(
                    `เจ้าของ: <@${guild.ownerId}>\n` +
                        `สมาชิกทั้งหมด: **${guild.memberCount}**\n` +
                        `ช่องข้อความ: **${textCh}** | ช่องเสียง: **${voiceCh}**\n` +
                        `ยศทั้งหมด: **${guild.roles.cache.size}**\n` +
                        `ระดับบูสต์: **${guild.premiumTier}** (${guild.premiumSubscriptionCount || 0} boosts)\n` +
                        `สร้างเมื่อ: <t:${Math.floor(guild.createdTimestamp / 1000)}:D>`,
                ),
            );
        if (guild.iconURL()) section.setThumbnailAccessory(new ThumbnailBuilder().setURL(guild.iconURL()));

        const container = new ContainerBuilder().addSectionComponents(section);
        await interaction.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
    },

    async user(interaction) {
        const targetUser = interaction.options.getUser('member') || interaction.user;
        const member = await interaction.guild.members.fetch(targetUser.id);
        const fetchedUser = await client.users.fetch(targetUser.id, { force: true });
        const roles = [...member.roles.cache.values()]
            .filter((r) => r.id !== interaction.guild.id)
            .sort((a, b) => b.position - a.position)
            .map((r) => r.toString());

        const section = new SectionBuilder()
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`### ${E('staff')} ${member.user.tag}`),
                new TextDisplayBuilder().setContent(
                    `ID: \`${member.id}\`\n` +
                        `เข้าเซิร์ฟเวอร์เมื่อ: <t:${Math.floor(member.joinedTimestamp / 1000)}:R>\n` +
                        `สร้างบัญชีเมื่อ: <t:${Math.floor(member.user.createdTimestamp / 1000)}:R>\n` +
                        `ยศ (${roles.length}): ${roles.length ? roles.join(' ') : '-'}`,
                ),
            )
            .setThumbnailAccessory(new ThumbnailBuilder().setURL(member.displayAvatarURL()));

        const container = new ContainerBuilder().addSectionComponents(section);
        if (fetchedUser.bannerURL()) {
            container.addSeparatorComponents(new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small));
            container.addMediaGalleryComponents(
                new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder().setURL(fetchedUser.bannerURL({ size: 1024 }))),
            );
        }

        await interaction.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
    },

    async ban(interaction) {
        if (await denyIfMissingPerm(interaction, PermissionFlagsBits.BanMembers)) return;
        const enabled = interaction.options.getString('state', true) === 'on';
        storage.setValue(interaction.guildId, 'ban_system_enabled', enabled);
        await interaction.reply(
            statusReply('ระบบแบน', `ระบบแบนสมาชิกตอนนี้: **${enabled ? `เปิดใช้งาน ${E('check')}` : 'ปิดใช้งาน ❌'}**`),
        );
    },

    async kick(interaction) {
        if (await denyIfMissingPerm(interaction, PermissionFlagsBits.KickMembers)) return;
        const member = await interaction.guild.members.fetch(interaction.options.getUser('member', true).id).catch(() => null);
        const reason = interaction.options.getString('reason') || 'ไม่ระบุ';
        if (!member) return interaction.reply(statusReply('ผิดพลาด', 'ไม่พบสมาชิกคนนี้ในเซิร์ฟเวอร์', COLOR_DANGER, true));

        const executor = interaction.member;
        if (
            member.roles.highest.position >= executor.roles.highest.position &&
            interaction.user.id !== interaction.guild.ownerId
        ) {
            return interaction.reply(statusReply('ไม่สามารถทำได้', 'ยศของสมาชิกสูงกว่าหรือเท่ากับคุณ', COLOR_DANGER, true));
        }
        try {
            await member.kick(`${reason} | โดย ${interaction.user.tag}`);
        } catch {
            return interaction.reply(statusReply('ผิดพลาด', 'บอทไม่มีสิทธิ์เพียงพอ', COLOR_DANGER, true));
        }
        await interaction.reply(statusReply('เตะสมาชิกสำเร็จ', `เตะ ${member} ออกแล้ว\nเหตุผล: ${reason}`));
    },

    async mute(interaction) {
        if (await denyIfMissingPerm(interaction, PermissionFlagsBits.ModerateMembers)) return;
        const member = await interaction.guild.members.fetch(interaction.options.getUser('member', true).id).catch(() => null);
        if (!member) return interaction.reply(statusReply('ผิดพลาด', 'ไม่พบสมาชิกคนนี้ในเซิร์ฟเวอร์', COLOR_DANGER, true));

        const duration = interaction.options.getString('duration');
        const reason = interaction.options.getString('reason') || 'ไม่ระบุ';

        if (!duration) {
            try {
                await member.timeout(null, `ยกเลิก mute โดย ${interaction.user.tag}`);
            } catch {
                return interaction.reply(statusReply('ผิดพลาด', 'บอทไม่มีสิทธิ์เพียงพอ', COLOR_DANGER, true));
            }
            return interaction.reply(statusReply('ยกเลิก Mute แล้ว', `${member} สามารถพูดได้ตามปกติ`));
        }

        const unit = duration.slice(-1).toLowerCase();
        const amount = parseInt(duration.slice(0, -1), 10);
        if (Number.isNaN(amount)) {
            return interaction.reply(statusReply('รูปแบบผิด', 'ใช้รูปแบบ เช่น `10m`, `1h`, `1d`', COLOR_DANGER, true));
        }
        const unitSeconds = { m: 60, h: 3600, d: 86400 }[unit];
        if (!unitSeconds) {
            return interaction.reply(statusReply('รูปแบบผิด', 'หน่วยเวลาใช้ได้แค่ m, h, d', COLOR_DANGER, true));
        }
        const ms = unitSeconds * amount * 1000;
        if (ms > 28 * 86400 * 1000) {
            return interaction.reply(statusReply('รูปแบบผิด', 'Discord รองรับ timeout สูงสุด 28 วัน', COLOR_DANGER, true));
        }
        try {
            await member.timeout(ms, `${reason} | โดย ${interaction.user.tag}`);
        } catch {
            return interaction.reply(statusReply('ผิดพลาด', 'บอทไม่มีสิทธิ์เพียงพอ', COLOR_DANGER, true));
        }
        const untilTs = Math.floor((Date.now() + ms) / 1000);
        await interaction.reply(statusReply('Mute สำเร็จ', `${member} ถูก mute จนถึง <t:${untilTs}:R>\nเหตุผล: ${reason}`));
    },

    async purge(interaction) {
        if (await denyIfMissingPerm(interaction, PermissionFlagsBits.ManageMessages)) return;
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        const amount = interaction.options.getInteger('amount', true);
        const member = interaction.options.getUser('member');

        let messages = await interaction.channel.messages.fetch({ limit: amount });
        if (member) messages = messages.filter((m) => m.author.id === member.id);
        const deleted = await interaction.channel.bulkDelete(messages, true).catch(() => new Map());
        await interaction.followUp(statusReply('ลบข้อความสำเร็จ', `ลบไปทั้งหมด **${deleted.size}** ข้อความ`, COLOR_SUCCESS, true));
    },

    async role(interaction) {
        if (await denyIfMissingPerm(interaction, PermissionFlagsBits.ManageRoles)) return;
        const sub = interaction.options.getSubcommand();

        if (sub === 'add' || sub === 'remove') {
            const role = interaction.options.getRole('role', true);
            const member = await interaction.guild.members.fetch(interaction.options.getUser('member', true).id).catch(() => null);
            if (!member) return interaction.reply(statusReply('ผิดพลาด', 'ไม่พบสมาชิกคนนี้ในเซิร์ฟเวอร์', COLOR_DANGER, true));

            if (sub === 'add') {
                await member.roles.add(role, `โดย ${interaction.user.tag}`);
                return interaction.reply(statusReply('มอบยศสำเร็จ', `มอบยศ ${role} ให้ ${member}`));
            }
            await member.roles.remove(role, `โดย ${interaction.user.tag}`);
            return interaction.reply(statusReply('ดึงยศสำเร็จ', `ดึงยศ ${role} ออกจาก ${member}`));
        }

        if (sub === 'addall' || sub === 'removeall') {
            if (!hasPerm(interaction, PermissionFlagsBits.ManageGuild)) return interaction.reply(noPermissionReply());
            await interaction.deferReply();
            const role = interaction.options.getRole('role', true);
            await interaction.guild.members.fetch();
            let count = 0;

            if (sub === 'addall') {
                const targets = interaction.guild.members.cache.filter((m) => !m.user.bot && !m.roles.cache.has(role.id));
                for (const m of targets.values()) {
                    try {
                        await m.roles.add(role, `addall โดย ${interaction.user.tag}`);
                        count += 1;
                        await new Promise((r) => setTimeout(r, 250));
                    } catch {
                    }
                }
                return interaction.followUp(statusReply('มอบยศทั้งเซิร์ฟเวอร์สำเร็จ', `มอบยศ ${role} ให้สมาชิก **${count}** คน`));
            }

            const targets = interaction.guild.members.cache.filter((m) => m.roles.cache.has(role.id));
            for (const m of targets.values()) {
                try {
                    await m.roles.remove(role, `removeall โดย ${interaction.user.tag}`);
                    count += 1;
                    await new Promise((r) => setTimeout(r, 250));
                } catch {
                }
            }
            return interaction.followUp(statusReply('ดึงยศทั้งเซิร์ฟเวอร์สำเร็จ', `ดึงยศ ${role} จากสมาชิก **${count}** คน`));
        }
    },

    async 'สร้างยศ77'(interaction) {
        if (await denyIfMissingPerm(interaction, PermissionFlagsBits.ManageRoles)) return;
        await interaction.deferReply();
        const guild = interaction.guild;
        let created = 0;
        let skipped = 0;
        for (const name of THAI_PROVINCES) {
            const fullName = PROVINCE_ROLE_PREFIX + name;
            if (guild.roles.cache.some((r) => r.name === fullName)) {
                skipped += 1;
                continue;
            }
            await guild.roles.create({ name: fullName, reason: `สร้างยศ77 โดย ${interaction.user.tag}` });
            created += 1;
            await new Promise((r) => setTimeout(r, 300));
        }
        await interaction.followUp(statusReply('สร้างยศ 77 จังหวัดเสร็จสิ้น', `สร้างใหม่ **${created}** ยศ, ข้ามที่มีอยู่แล้ว **${skipped}** ยศ`));
    },

    async 'ระบบรับยศ77'(interaction) {
        if (await denyIfMissingPerm(interaction, PermissionFlagsBits.ManageRoles)) return;
        const missing = THAI_PROVINCES.filter((p) => !interaction.guild.roles.cache.some((r) => r.name === PROVINCE_ROLE_PREFIX + p));
        if (missing.length) {
            return interaction.reply(statusReply('ยังไม่มียศจังหวัด', 'กรุณารันคำสั่ง `/สร้างยศ77` ก่อนใช้งานเมนูนี้', COLOR_DANGER, true));
        }
        await interaction.reply({ components: buildProvinceRoleComponents(), flags: MessageFlags.IsComponentsV2 });
    },

    async autoguildtag(interaction) {
        if (await denyIfMissingPerm(interaction, PermissionFlagsBits.ManageRoles)) return;
        const role = interaction.options.getRole('role', true);
        storage.setValue(interaction.guildId, 'guild_tag_role_id', role.id);
        await interaction.reply(
            statusReply(
                'ตั้งค่าสำเร็จ',
                `สมาชิกที่เปิดใช้ Server Tag ของเซิร์ฟเวอร์นี้จะได้รับยศ ${role} อัตโนมัติ\n` +
                    '-# บอทต้องเปิด Presence Intent และตรวจสอบสมาชิกที่ออนไลน์เพื่อให้ทำงานได้ครบถ้วน',
            ),
        );
    },

    async 'setup-verify'(interaction) {
        if (await denyIfMissingPerm(interaction, PermissionFlagsBits.ManageGuild)) return;
        const role = interaction.options.getRole('role', true);
        const channel = interaction.options.getChannel('channel') || interaction.channel;
        storage.setValue(interaction.guildId, 'verify_role_id', role.id);
        await channel.send({
            components: buildVerifyComponents(role.id),
            flags: MessageFlags.IsComponentsV2,
            allowedMentions: { parse: [] },
        });
        await interaction.reply(statusReply('ติดตั้งสำเร็จ', `ระบบยืนยันตัวตนถูกส่งไปที่ ${channel} แล้ว`, COLOR_SUCCESS, true));
    },

    async embedsystem(interaction) {
        if (await denyIfMissingPerm(interaction, PermissionFlagsBits.ManageGuild)) return;
        const container = panelContainer(
            `${E('policy')} ป้องกันการใช้แอปภายนอก (External Apps) ในห้องนี้`,
            '1. ไปที่ **ตั้งค่าห้อง (Edit Channel)** ของห้องที่ต้องการ\n' +
                '2. เลือกแท็บ **สิทธิ์ (Permissions)**\n' +
                '3. เพิ่มยศหรือ `@everyone` แล้วปิดสิทธิ์ **Use External Apps**\n' +
                '4. บันทึกการตั้งค่า — สมาชิกในห้องนี้จะไม่สามารถใช้ apps/integrations ภายนอก (เช่นบอทอื่นที่ผูกกับข้อความ) ได้อีก',
        ).addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
                '-# เคล็ดลับ: ปิดสิทธิ์นี้ในห้องที่ไม่ต้องการให้มีปุ่ม/embed จากแอปภายนอกปรากฏ แต่ embed จากบอทของเซิร์ฟเวอร์เอง (เช่นบอทนี้) จะไม่ได้รับผลกระทบ',
            ),
        );
        await interaction.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
    },

    async 'ticket-setup'(interaction) {
        if (await denyIfMissingPerm(interaction, PermissionFlagsBits.ManageGuild)) return;
        const channel = interaction.options.getChannel('channel') || interaction.channel;
        const category = interaction.options.getChannel('category');
        const supportRole = interaction.options.getRole('support_role');
        storage.setGuild(interaction.guildId, {
            ticket_category_id: category ? category.id : null,
            ticket_support_role_id: supportRole ? supportRole.id : null,
        });
        await channel.send({ components: buildTicketPanelComponents(), flags: MessageFlags.IsComponentsV2 });
        await interaction.reply(statusReply('ติดตั้งสำเร็จ', `ระบบ Ticket ถูกส่งไปที่ ${channel} แล้ว`, COLOR_SUCCESS, true));
    },

    async confess_setup(interaction) {
        if (await denyIfMissingPerm(interaction, PermissionFlagsBits.ManageGuild)) return;
        const postChannel = interaction.options.getChannel('post_channel', true);
        const panelChannel = interaction.options.getChannel('panel_channel') || interaction.channel;
        storage.setValue(interaction.guildId, 'confess_channel_id', postChannel.id);
        await panelChannel.send({ components: buildConfessPanelComponents(), flags: MessageFlags.IsComponentsV2 });
        await interaction.reply(
            statusReply('ติดตั้งสำเร็จ', `ปุ่มฝากบอกถูกส่งไปที่ ${panelChannel}\nข้อความจะถูกโพสต์ที่ ${postChannel}`, COLOR_SUCCESS, true),
        );
    },

    async voicechat(interaction) {
        if (await denyIfMissingPerm(interaction, PermissionFlagsBits.ManageGuild)) return;
        const guild = interaction.guild;
        const channel = interaction.options.getChannel('channel');

        if (!channel) {
            storage.setValue(guild.id, 'voice_247_channel_id', null);
            const conn = getVoiceConnection(guild.id);
            if (conn) conn.destroy();
            return interaction.reply(statusReply('ปิดระบบ 24/7', 'บอทออกจากห้องเสียงแล้ว'));
        }

        storage.setValue(guild.id, 'voice_247_channel_id', channel.id);
        joinVoiceChannel({
            channelId: channel.id,
            guildId: guild.id,
            adapterCreator: guild.voiceAdapterCreator,
            selfDeaf: true,
        });
        await interaction.reply(statusReply('เปิดระบบ 24/7', `บอทจะอยู่ในห้อง ${channel} ตลอดเวลา`));
    },

    async 'ระบบบันทึก-เข้าออกห้อง'(interaction) {
        if (await denyIfMissingPerm(interaction, PermissionFlagsBits.ManageGuild)) return;
        const state = interaction.options.getString('state', true);
        const channel = interaction.options.getChannel('channel');

        if (state === 'on') {
            if (!channel) return interaction.reply(statusReply('ต้องระบุห้อง', 'กรุณาระบุห้องที่จะส่ง log ด้วย', COLOR_DANGER, true));
            storage.setValue(interaction.guildId, 'voice_log_channel_id', channel.id);
            return interaction.reply(statusReply('ตั้งค่าสำเร็จ', `เปิดระบบบันทึกเข้าออกห้องเสียงแล้ว จะส่งไปที่ ${channel}`));
        }
        storage.setValue(interaction.guildId, 'voice_log_channel_id', null);
        return interaction.reply(statusReply('ตั้งค่าสำเร็จ', 'ปิดระบบบันทึกเข้าออกห้องเสียงแล้ว'));
    },

    async emoji(interaction) {
        if (await denyIfMissingPerm(interaction, PermissionFlagsBits.ManageGuildExpressions ?? PermissionFlagsBits.ManageEmojisAndStickers)) return;
        const name = interaction.options.getString('name', true);
        const image = interaction.options.getAttachment('image', true);

        if (!image.contentType?.startsWith('image/')) {
            return interaction.reply(statusReply('ไฟล์ไม่ถูกต้อง', 'กรุณาแนบไฟล์รูปภาพ', COLOR_DANGER, true));
        }
        if (image.size > 256 * 1024) {
            return interaction.reply(statusReply('ไฟล์ใหญ่เกินไป', 'Discord รองรับอีโมจิขนาดไม่เกิน 256KB', COLOR_DANGER, true));
        }

        await interaction.deferReply();
        try {
            const res = await fetch(image.url);
            const buffer = Buffer.from(await res.arrayBuffer());
            const newEmoji = await interaction.guild.emojis.create({
                attachment: buffer,
                name,
                reason: `สร้างโดย ${interaction.user.tag}`,
            });

            const section = new SectionBuilder()
                .addTextDisplayComponents(new TextDisplayBuilder().setContent(`### สร้างอีโมจิสำเร็จ\n${newEmoji} \`:${newEmoji.name}:\``))
                .setThumbnailAccessory(new ThumbnailBuilder().setURL(newEmoji.imageURL()));
            const container = new ContainerBuilder().addSectionComponents(section);
            await interaction.followUp({ components: [container], flags: MessageFlags.IsComponentsV2 });
        } catch (err) {
            await interaction.followUp(statusReply('สร้างอีโมจิไม่สำเร็จ', `เกิดข้อผิดพลาด: ${err.message}`, COLOR_DANGER));
        }
    },

    async panel(interaction) {
        if (await denyIfMissingPerm(interaction, PermissionFlagsBits.Administrator)) return;

        const old = interaction.options.getBoolean('new') ? null : await findPanel(interaction.channel);
        const data = readPanelContent(old);

        const file = interaction.options.getAttachment('file');
        if (file && !file.contentType?.startsWith('image/')) {
            return interaction.reply(statusReply('ไฟล์ไม่ถูกต้อง', 'กรุณาแนบไฟล์รูปภาพหรือ GIF เท่านั้น', COLOR_DANGER, true));
        }
        if (file) panelUploads.set(interaction.user.id, file.url);
        else panelUploads.delete(interaction.user.id);
        if (file) data.image = file.url;

        await interaction.showModal(
            new ModalBuilder()
                .setCustomId(`panel:${old?.id ?? 'new'}`)
                .setTitle(old ? 'แก้ไขพาเนล' : 'สร้างพาเนล')
                .addComponents(
                    ...[
                        panelInput('title', 'หัวข้อ', data.title, 200),
                        file ? null : panelInput('image', 'ลิงก์รูปภาพ/GIF (https://...)', data.image, 1000),
                        panelInput('code', 'ข้อความในกล่องโค้ด', data.code, 1800, TextInputStyle.Paragraph),
                    ].filter(Boolean),
                ),
        );
    },

    async giveaway(interaction) {
        if (await denyIfMissingPerm(interaction, PermissionFlagsBits.ManageGuild)) return;
        const sub = interaction.options.getSubcommand();

        if (sub === 'start') {
            const prize = interaction.options.getString('prize', true).trim();
            const ms = parseDuration(interaction.options.getString('duration', true));
            const winners = interaction.options.getInteger('winners') ?? 1;
            const channel = interaction.options.getChannel('channel') || interaction.channel;

            if (!ms) {
                return interaction.reply(statusReply('รูปแบบผิด', 'ใช้รูปแบบ เช่น `30m`, `2h`, `1d`, `1w`', COLOR_DANGER, true));
            }
            if (ms < 10_000 || ms > 30 * 86400 * 1000) {
                return interaction.reply(statusReply('รูปแบบผิด', 'ระยะเวลาต้องอยู่ระหว่าง 10 วินาที ถึง 30 วัน', COLOR_DANGER, true));
            }

            const g = {
                channelId: channel.id,
                prize,
                hostId: interaction.user.id,
                winners,
                endsAt: Date.now() + ms,
                entries: [],
                ended: false,
                winnerIds: [],
            };
            let msg;
            try {
                msg = await channel.send({
                    components: buildGiveawayComponents(g),
                    flags: MessageFlags.IsComponentsV2,
                    allowedMentions: { parse: [] },
                });
            } catch {
                return interaction.reply(statusReply('ผิดพลาด', 'บอทส่งข้อความในห้องนั้นไม่ได้ กรุณาตรวจสอบสิทธิ์', COLOR_DANGER, true));
            }
            const giveaways = storage.getValue(interaction.guildId, GIVEAWAY_KEY, {});
            giveaways[msg.id] = g;
            storage.setValue(interaction.guildId, GIVEAWAY_KEY, giveaways);
            return interaction.reply(statusReply('เริ่ม Giveaway แล้ว', `ส่งไปที่ ${channel}\nID ข้อความ: \`${msg.id}\``, COLOR_SUCCESS, true));
        }

        const messageId = interaction.options.getString('message_id', true).trim();
        const g = storage.getValue(interaction.guildId, GIVEAWAY_KEY, {})[messageId];
        if (!g) return interaction.reply(statusReply('ไม่พบ Giveaway', 'ตรวจสอบ ID ข้อความอีกครั้ง', COLOR_DANGER, true));

        if (sub === 'end') {
            if (g.ended) return interaction.reply(statusReply('จบไปแล้ว', 'Giveaway นี้สิ้นสุดแล้ว ใช้ `/giveaway reroll` เพื่อสุ่มใหม่', COLOR_WARNING, true));
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });
            await endGiveaway(interaction.guildId, messageId);
            return interaction.followUp(statusReply('จบ Giveaway แล้ว', 'ประกาศผู้ชนะเรียบร้อย', COLOR_SUCCESS, true));
        }

        if (sub === 'reroll') {
            if (!g.ended) return interaction.reply(statusReply('ยังไม่จบ', 'Giveaway นี้ยังไม่สิ้นสุด ใช้ `/giveaway end` ก่อน', COLOR_WARNING, true));
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });
            await endGiveaway(interaction.guildId, messageId, { reroll: true });
            return interaction.followUp(statusReply('สุ่มใหม่แล้ว', 'ประกาศผู้ชนะใหม่เรียบร้อย', COLOR_SUCCESS, true));
        }
    },

    async progress(interaction) {
        const state = getProgressState(interaction.guildId, interaction.user.id);
        await interaction.reply({
            components: buildProgressComponents(state),
            flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
        });
    },
};

async function handleButton(interaction) {
    const id = interaction.customId;

    if (id === 'verify_button') {
        const roleId = storage.getValue(interaction.guildId, 'verify_role_id');
        if (!roleId) return interaction.reply({ content: 'ยังไม่ได้ตั้งค่ายศยืนยันตัวตน', flags: MessageFlags.Ephemeral });
        const role = interaction.guild.roles.cache.get(roleId);
        if (!role) return interaction.reply({ content: 'ไม่พบยศยืนยันตัวตน กรุณาติดต่อแอดมิน', flags: MessageFlags.Ephemeral });
        if (interaction.member.roles.cache.has(role.id)) {
            return interaction.reply({ content: `คุณยืนยันตัวตนแล้ว ${E('check')}`, flags: MessageFlags.Ephemeral });
        }
        await interaction.member.roles.add(role, 'ยืนยันตัวตนผ่านระบบ');
        return interaction.reply({ content: 'ยืนยันตัวตนสำเร็จ ยินดีต้อนรับ! 🎉', flags: MessageFlags.Ephemeral });
    }

    if (id === 'giveaway_join') {
        const giveaways = storage.getValue(interaction.guildId, GIVEAWAY_KEY, {});
        const g = giveaways[interaction.message.id];
        if (!g) return interaction.reply({ content: 'ไม่พบข้อมูล Giveaway นี้', flags: MessageFlags.Ephemeral });
        if (g.ended || g.endsAt <= Date.now()) {
            return interaction.reply({ content: 'Giveaway นี้สิ้นสุดแล้ว', flags: MessageFlags.Ephemeral });
        }

        const userId = interaction.user.id;
        const joined = g.entries.includes(userId);
        g.entries = joined ? g.entries.filter((u) => u !== userId) : [...g.entries, userId];
        giveaways[interaction.message.id] = g;
        storage.setValue(interaction.guildId, GIVEAWAY_KEY, giveaways);

        await interaction.update({ components: buildGiveawayComponents(g), flags: MessageFlags.IsComponentsV2 });
        return interaction.followUp({
            content: joined ? 'ยกเลิกการเข้าร่วม Giveaway แล้ว' : `เข้าร่วม Giveaway แล้ว ${E('check')} กดปุ่มอีกครั้งเพื่อยกเลิก`,
            flags: MessageFlags.Ephemeral,
        });
    }

    if (id === 'ticket_open') {
        const guild = interaction.guild;
        const settings = storage.getGuild(guild.id);
        const category = settings.ticket_category_id ? guild.channels.cache.get(settings.ticket_category_id) : null;
        const supportRoleId = settings.ticket_support_role_id;

        const existing = guild.channels.cache.find((c) => c.name === `ticket-${interaction.user.id}`);
        if (existing) return interaction.reply({ content: `คุณมี ticket ที่เปิดอยู่แล้ว: ${existing}`, flags: MessageFlags.Ephemeral });

        const overwrites = [
            { id: guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
            {
                id: interaction.user.id,
                allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
            },
            {
                id: client.user.id,
                allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels],
            },
        ];
        const validSupportRole = supportRoleId && guild.roles.cache.has(supportRoleId) ? supportRoleId : null;
        if (validSupportRole) {
            overwrites.push({ id: validSupportRole, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] });
        }

        const channel = await guild.channels.create({
            name: `ticket-${interaction.user.id}`,
            type: ChannelType.GuildText,
            parent: category || undefined,
            permissionOverwrites: overwrites,
            topic: `Ticket ของ ${interaction.user.tag} (${interaction.user.id})`,
            reason: 'เปิด ticket ใหม่',
        });

        await channel.send({
            components: buildTicketChannelComponents(interaction.user.toString(), validSupportRole),
            flags: MessageFlags.IsComponentsV2,
        });
        return interaction.reply({ content: `เปิด ticket แล้ว: ${channel}`, flags: MessageFlags.Ephemeral });
    }

    if (id === 'ticket_claim') {
        return interaction.reply(`${interaction.user} รับเรื่องนี้แล้ว`);
    }

    if (id === 'ticket_close') {
        await interaction.reply('กำลังปิด ticket ใน 5 วินาที...');
        await interaction.channel.setName(`closed-${interaction.channel.name}`).catch(() => {});
        setTimeout(() => {
            interaction.channel.delete(`ปิด ticket โดย ${interaction.user.tag}`).catch(() => {});
        }, 5000);
        return;
    }

    if (id === 'confess_open_modal') {
        const targetId = storage.getValue(interaction.guildId, 'confess_channel_id');
        if (!targetId) return interaction.reply({ content: 'ยังไม่ได้ตั้งค่าห้องฝากบอก', flags: MessageFlags.Ephemeral });

        const modal = new ModalBuilder().setCustomId('confess_modal').setTitle('ฝากบอกแบบไม่ระบุตัวตน');
        const text = new TextInputBuilder()
            .setCustomId('confess_text')
            .setLabel('ข้อความของคุณ')
            .setStyle(TextInputStyle.Paragraph)
            .setMaxLength(1500)
            .setPlaceholder('พิมพ์สิ่งที่อยากบอกที่นี่...')
            .setRequired(true);
        modal.addComponents(new ActionRowBuilder().addComponents(text));
        return interaction.showModal(modal);
    }

    if (id.startsWith('progress_')) {
        if (interaction.message.interaction?.user && interaction.message.interaction.user.id !== interaction.user.id) {
            return interaction.reply({ content: 'นี่ไม่ใช่แผงของคุณ', flags: MessageFlags.Ephemeral });
        }

        const guildId = interaction.guildId;
        const userId = interaction.user.id;
        const refresh = () =>
            interaction.update({ components: buildProgressComponents(getProgressState(guildId, userId)), flags: MessageFlags.IsComponentsV2 });

        if (id === 'progress_toggle_daily') {
            const state = getProgressState(guildId, userId);
            storage.setUser(guildId, userId, PROGRESS_NS, { dailyReminder: !state.dailyReminder });
            return refresh();
        }

        if (id === 'progress_toggle_claim') {
            const state = getProgressState(guildId, userId);
            storage.setUser(guildId, userId, PROGRESS_NS, { claimNotify: !state.claimNotify });
            return refresh();
        }

        if (id === 'progress_toggle_tracking') {
            const state = getProgressState(guildId, userId);
            storage.setUser(guildId, userId, PROGRESS_NS, { tracking: !state.tracking });
            return refresh();
        }

        if (id === 'progress_set_webhook') {
            const modal = new ModalBuilder().setCustomId('progress_webhook_modal').setTitle('ตั้งค่า Webhook');
            const input = new TextInputBuilder()
                .setCustomId('webhook_url')
                .setLabel('ลิงก์ Webhook ของ Discord')
                .setStyle(TextInputStyle.Short)
                .setPlaceholder('https://discord.com/api/webhooks/...')
                .setRequired(true);
            modal.addComponents(new ActionRowBuilder().addComponents(input));
            return interaction.showModal(modal);
        }

        if (id === 'progress_test_webhook') {
            const state = getProgressState(guildId, userId);
            if (!state.webhookUrl) return interaction.reply({ content: 'ยังไม่ได้ตั้งค่า Webhook', flags: MessageFlags.Ephemeral });
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });
            try {
                const res = await fetch(state.webhookUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        embeds: [{ title: '✅ ทดสอบ Webhook สำเร็จ', description: `ส่งโดย ${interaction.user.tag} จากแผงติดตามความคืบหน้า`, color: COLOR_SUCCESS }],
                    }),
                });
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return interaction.followUp({ content: 'ส่งข้อความทดสอบไปที่ Webhook แล้ว ✅', flags: MessageFlags.Ephemeral });
            } catch (err) {
                return interaction.followUp({ content: `ส่งไม่สำเร็จ: ${err.message}`, flags: MessageFlags.Ephemeral });
            }
        }
    }
}

async function handleSelect(interaction) {
    if (interaction.customId === 'help_category_select') {
        const idx = parseInt(interaction.values[0], 10);
        return interaction.update({ components: buildHelpComponents(idx), flags: MessageFlags.IsComponentsV2 });
    }

    if (interaction.customId.startsWith('province_select_')) {
        const groupIndex = parseInt(interaction.customId.replace('province_select_', ''), 10);
        const group = chunk(THAI_PROVINCES, PROVINCE_CHUNK_SIZE)[groupIndex] || [];
        const chosen = new Set(interaction.values);
        const guild = interaction.guild;
        const member = interaction.member;

        const toAdd = [];
        const toRemove = [];
        for (const name of group) {
            const role = guild.roles.cache.find((r) => r.name === PROVINCE_ROLE_PREFIX + name);
            if (!role) continue;
            const hasIt = member.roles.cache.has(role.id);
            const wantsIt = chosen.has(name);
            if (wantsIt && !hasIt) toAdd.push(role);
            else if (!wantsIt && hasIt) toRemove.push(role);
        }

        if (toAdd.length) await member.roles.add(toAdd, 'เลือกยศจังหวัด');
        if (toRemove.length) await member.roles.remove(toRemove, 'ยกเลิกยศจังหวัด');

        const summary = [];
        if (toAdd.length) summary.push(`เพิ่ม: ${toAdd.map((r) => r.toString()).join(', ')}`);
        if (toRemove.length) summary.push(`เอาออก: ${toRemove.map((r) => r.toString()).join(', ')}`);
        return interaction.reply({ content: summary.length ? summary.join('\n') : 'ไม่มีการเปลี่ยนแปลง', flags: MessageFlags.Ephemeral });
    }
}

async function handleModal(interaction) {
    if (interaction.customId === 'confess_modal') {
        const targetId = storage.getValue(interaction.guildId, 'confess_channel_id');
        const channel = targetId ? interaction.guild.channels.cache.get(targetId) : null;
        if (!channel) return interaction.reply({ content: 'ไม่พบห้องฝากบอก กรุณาติดต่อแอดมิน', flags: MessageFlags.Ephemeral });

        const number = storage.getValue(interaction.guildId, 'confess_counter', 0) + 1;
        storage.setValue(interaction.guildId, 'confess_counter', number);

        const text = interaction.fields.getTextInputValue('confess_text');
        const container = panelContainer(`${E('announce')} ฝากบอก #${number}`, text);
        await channel.send({ components: [container], flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } });
        return interaction.reply({ content: 'ส่งข้อความของคุณแบบไม่ระบุตัวตนแล้ว ✅', flags: MessageFlags.Ephemeral });
    }

    if (interaction.customId === 'progress_webhook_modal') {
        const url = interaction.fields.getTextInputValue('webhook_url').trim();
        const valid = /^https:\/\/(canary\.|ptb\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/.test(url);
        if (!valid) {
            return interaction.reply({ content: '❌ ลิงก์ไม่ถูกต้อง กรุณาใช้ลิงก์ Webhook ของ Discord เท่านั้น', flags: MessageFlags.Ephemeral });
        }
        storage.setUser(interaction.guildId, interaction.user.id, PROGRESS_NS, { webhookUrl: url });
        return interaction.reply({
            content: 'บันทึก Webhook เรียบร้อย ✅ พิมพ์ `/progress` อีกครั้งเพื่อดูแผงที่อัปเดต',
            flags: MessageFlags.Ephemeral,
        });
    }

    if (interaction.customId.startsWith('panel:')) {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        const get = (id) => interaction.fields.getTextInputValue(id).trim();
        const uploaded = panelUploads.get(interaction.user.id);
        const hasImageField = interaction.fields.fields.has('image');
        const data = {
            title: get('title'),
            image: hasImageField ? get('image') : uploaded,
            code: get('code'),
        };

        if (!/^https?:\/\/\S+$/.test(data.image ?? '')) {
            return interaction.editReply('กรุณาใช้ลิงก์รูปภาพแบบ http(s) หรือรัน /panel อีกครั้งแล้วแนบไฟล์');
        }

        const files = [];
        const url = new URL(data.image);
        if (['cdn.discordapp.com', 'media.discordapp.net'].includes(url.hostname)) {
            const ext = url.pathname.match(/\.(png|jpe?g|gif|webp)$/i)?.[0] ?? '.png';
            files.push(new AttachmentBuilder(data.image, { name: `panel${ext.toLowerCase()}` }));
            data.image = `attachment://${files[0].name}`;
        }

        const payload = {
            components: [buildPanelContainer(data)],
            flags: MessageFlags.IsComponentsV2,
            files,
        };
        const id = interaction.customId.split(':')[1];

        if (id === 'new') await interaction.channel.send(payload);
        else await (await interaction.channel.messages.fetch(id)).edit({ ...payload, attachments: [] });

        return interaction.editReply('เรียบร้อย ✅');
    }
}

client.once(Events.ClientReady, async () => {
    console.log(`[Bot] Logged in as ${client.user.tag}`);
    const updateStatus = () => {
        const servers = client.guilds.cache.size;
        const users = client.guilds.cache.reduce((sum, g) => sum + (g.memberCount || 0), 0);
        client.user.setPresence({
            status: 'online',
            activities: [{
                type: ActivityType.Watching,
                name: `[ 🌎 Servers: ${servers.toLocaleString('en-US')} | 🥳 User: ${users.toLocaleString('en-US')} ]`,
                state: 'ความพ่ายแพ้เป็นครูที่สอนให้เราก้าว',
            }],
        });
    };
    updateStatus();
    setInterval(updateStatus, 5 * 60 * 1000);

    checkGiveaways();
    setInterval(checkGiveaways, 15 * 1000);

    try {
        const emojis = await client.application.emojis.fetch();
        for (const em of emojis.values()) appEmojis.set(em.name, { id: em.id, name: em.name, animated: em.animated });
        const missing = Object.keys(EMOJI_IDS).filter((k) => !appEmojis.has(`oh_${k}`));
        console.log(`[Bot] Loaded ${emojis.size} application emojis` + (missing.length ? ` (not found, using fallback: ${missing.join(', ')})` : ''));
    } catch (err) {
        console.warn('[Bot] Could not fetch application emojis, using built-in IDs:', err.message);
    }

    try {
        const rest = new REST().setToken(TOKEN);
        const body = commandBuilders.map((c) => c.toJSON());
        if (DEV_GUILD_ID) {
            await rest.put(Routes.applicationGuildCommands(client.application.id, DEV_GUILD_ID), { body });
            console.log(`[Bot] Registered ${body.length} slash commands to dev guild ${DEV_GUILD_ID}`);
        } else {
            await rest.put(Routes.applicationCommands(client.application.id), { body });
            console.log(`[Bot] Registered ${body.length} slash commands globally`);
        }
    } catch (err) {
        console.error('[Bot] Failed to register slash commands:', err);
    }
});

client.on(Events.InteractionCreate, async (interaction) => {
    try {
        if (interaction.isChatInputCommand()) {
            const handler = commandHandlers[interaction.commandName];
            if (!handler) return console.warn(`[Bot] No handler for command ${interaction.commandName}`);
            await handler(interaction);
        } else if (interaction.isButton()) {
            await handleButton(interaction);
        } else if (interaction.isStringSelectMenu()) {
            await handleSelect(interaction);
        } else if (interaction.isModalSubmit()) {
            await handleModal(interaction);
        }
    } catch (err) {
        console.error(`[Bot] Error handling interaction (${interaction.type}):`, err);
        const payload = { content: 'เกิดข้อผิดพลาดขณะประมวลผลคำสั่งนี้', flags: MessageFlags.Ephemeral };
        try {
            if (interaction.deferred || interaction.replied) await interaction.followUp(payload);
            else if (interaction.isRepliable()) await interaction.reply(payload);
        } catch {
        }
    }
});

async function syncGuildTagRole(member) {
    if (!member || member.user?.bot || !member.guild) return;
    const roleId = storage.getValue(member.guild.id, 'guild_tag_role_id');
    if (!roleId) return;
    const role = member.guild.roles.cache.get(roleId);
    if (!role) return;

    const primaryGuild = member.user?.primaryGuild;
    const hasTag = Boolean(primaryGuild?.identityEnabled && primaryGuild?.guildId === member.guild.id);

    const memberHasRole = member.roles.cache.has(role.id);
    if (hasTag && !memberHasRole) await member.roles.add(role, 'แสดง Server Tag ของเซิร์ฟเวอร์').catch(() => {});
    else if (!hasTag && memberHasRole) await member.roles.remove(role, 'ไม่ได้แสดง Server Tag ของเซิร์ฟเวอร์แล้ว').catch(() => {});
}

client.on(Events.PresenceUpdate, (_before, after) => {
    if (after?.member) syncGuildTagRole(after.member);
});
client.on(Events.GuildMemberUpdate, (_before, after) => {
    syncGuildTagRole(after);
});

client.on(Events.VoiceStateUpdate, async (before, after) => {
    const member = after.member || before.member;
    if (!member || !member.guild) return;

    if (member.id === client.user.id && !after.channelId) {
        const targetId = storage.getValue(member.guild.id, 'voice_247_channel_id');
        if (targetId && member.guild.channels.cache.has(targetId)) {
            joinVoiceChannel({
                channelId: targetId,
                guildId: member.guild.id,
                adapterCreator: member.guild.voiceAdapterCreator,
                selfDeaf: true,
            });
        }
        return;
    }

    if (member.user.bot) return;

    const logChannelId = storage.getValue(member.guild.id, 'voice_log_channel_id');
    if (!logChannelId) return;
    const logChannel = member.guild.channels.cache.get(logChannelId);
    if (!logChannel) return;

    let text = null;
    if (!before.channelId && after.channelId) {
        text = `🔊 ${member} เข้าห้องเสียง **${after.channel.name}**`;
    } else if (before.channelId && !after.channelId) {
        text = `🔇 ${member} ออกจากห้องเสียง **${before.channel.name}**`;
    } else if (before.channelId !== after.channelId) {
        text = `🔁 ${member} ย้ายจาก **${before.channel.name}** ไป **${after.channel.name}**`;
    }
    if (!text) return;

    await logChannel
        .send({ components: [plainContainer(text)], flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } })
        .catch(() => {});
});

process.on('unhandledRejection', (reason) => {
    console.error('[Unhandled Rejection]', reason);
});
process.on('uncaughtException', (err) => {
    console.error('[Uncaught Exception]', err);
});

async function shutdown(signal) {
    console.log(`[Bot] Received ${signal}, shutting down...`);
    try {
        for (const guild of client.guilds.cache.values()) {
            const conn = getVoiceConnection(guild.id);
            if (conn && conn.state.status !== VoiceConnectionStatus.Destroyed) conn.destroy();
        }
        client.destroy();
    } finally {
        process.exit(0);
    }
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

if (!TOKEN) {
    throw new Error('DISCORD_TOKEN is not set — copy .env.example to .env and fill it in.');
}
client.login(TOKEN);
