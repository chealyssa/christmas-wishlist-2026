
// Gift records
const gifts = [
    {
        name: 'SKULLPANDA Attach!',
        icon: '🎀',
        url: 'https://www.popmart.com/us/products/8342/pop-attach-%CE%B8-skullpanda-off-mode-series',
        image: 'assets/skullpanda.png'
    },
    {
        name: 'Smiski Keychain!',
        icon: '💚',
        url: 'https://www.amazon.com/dp/B0GSCVS8G1',
        image: 'assets/smiski.png'
    },
    {
        name: 'Cute Socks!',
        icon: '🧦',
        url: 'https://www.amazon.com/dp/B0F3WR9SHQ',
        image: 'assets/socks.png'
    },
    {
        name: 'Cute Pillow!',
        icon: '♡',
        url: 'https://www.amazon.com/dp/B08BDB8FL5',
        image: 'assets/pillow.png'
    },
    {
        name: 'Sticker Pack!',
        icon: '🌷',
        url: 'https://www.amazon.com/dp/B0FVLKXMQX',
        image: 'assets/stickers.png'
    },
    {
        name: 'Miffy Pencil Pouch!',
        icon: '🐰',
        url: 'https://shop.tiktok.com/us/pdp/cute-miffy-rabbit-pencil-case-large-capacity-soft-plush/1732609556035506647',
        image: 'assets/miffy.png'
    }
];

// Game state
const $ = id => document.getElementById(id);

let order;
let opened;
let busy = false;
let audio;

const wait = ms => new Promise(r => setTimeout(r, ms));


// Randomize gift placement
function shuffle(a) {
    a = [...a];

    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }

    return a;
}


// Unboxing sound
function chime() {
    try {
        audio ??= new (window.AudioContext || window.webkitAudioContext)();
        audio.resume();

        [523.25, 659.25, 783.99].forEach((f, i) => {
            let o = audio.createOscillator();
            let g = audio.createGain();
            let t = audio.currentTime + i * 0.09;

            o.type = 'sine';
            o.frequency.value = f;

            g.gain.setValueAtTime(0, t);
            g.gain.linearRampToValueAtTime(0.045, t + 0.025);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

            o.connect(g).connect(audio.destination);
            o.start(t);
            o.stop(t + 0.36);
        });
    } catch {
        // Continue without sound if audio is unavailable.
    }
}


// Render blind boxes and collection progress
function render() {
    $('shelf').replaceChildren();

    order.forEach((gift, i) => {
        const b = document.createElement('button');

        b.className = 'box' + (opened.has(i) ? ' found' : '');

        b.setAttribute(
            'aria-label',
            opened.has(i) ? gift.name : 'Open mystery box'
        );

        if (opened.has(i)) {
            if (gift.image) {
                let im = document.createElement('img');

                im.src = gift.image;
                im.alt = gift.name;

                im.onerror = () => {
                    im.replaceWith(document.createTextNode(gift.icon));
                };

                b.append(im);
            } else {
                let s = document.createElement('span');

                s.className = 'q';
                s.textContent = gift.icon;

                b.append(s);
            }

            let n = document.createElement('span');

            n.className = 'foundname';
            n.textContent = gift.name;

            b.append(n);
        } else {
            b.innerHTML = `
                <small>CHRISTMAS</small>
                <span class="star">✦</span>
                <span class="q">?</span>
                <span class="star star2">✦</span>
                <small>WISH BOX</small>
            `;
        }

        b.onclick = () => openBox(i, b);

        $('shelf').append(b);
    });

    $('count').textContent = opened.size + ' / 6 wishes discovered';
    $('fill').style.width = opened.size / 6 * 100 + '%';

    $('hint').textContent = opened.size === 6
        ? 'Merry Merry Christmas ♡'
        : 'Choose a mystery box to unwrap ♡';
}


// Sparkle animation
function sparkle(b) {
    let r = b.getBoundingClientRect();

    for (let i = 0; i < 12; i++) {
        let s = document.createElement('span');

        s.className = 'spark';
        s.textContent = '✦';

        s.style.left = r.left + r.width / 2 + 'px';
        s.style.top = r.top + r.height / 2 + 'px';

        s.style.setProperty('--x', Math.cos(i * Math.PI / 6) * 100 + 'px');
        s.style.setProperty('--y', Math.sin(i * Math.PI / 6) * 100 + 'px');

        document.body.append(s);

        setTimeout(() => s.remove(), 700);
    }
}


// Open a blind box
async function openBox(i, b) {
    if (busy) return;

    busy = true;
    $('reset').disabled = true;

    try {
        if (!opened.has(i)) {
            chime();

            b.classList.add('shake');
            await wait(720);

            b.classList.remove('shake');
            b.classList.add('opening');

            sparkle(b);
            await wait(350);

            opened.add(i);
            render();
        }

        let g = order[i];

        $('name').textContent = g.name;
        $('link').href = g.url;

        $('fallback').textContent = g.icon;
        $('photo').hidden = !g.image;
        $('fallback').hidden = !!g.image;

        $('photo').onerror = () => {
            $('photo').hidden = true;
            $('fallback').hidden = false;
        };

        if (g.image) {
            $('photo').src = g.image;
            $('photo').alt = g.name;
        } else {
            $('photo').removeAttribute('src');
        }

        $('close').textContent = opened.size === 6
            ? 'Merry Merry Christmas ♡'
            : 'Keep unboxing ♡';

        $('reveal').style.background = i % 2 === 1
            ? '#f0e2bf'
            : '#efbfd0';

        $('reveal').showModal();

    } finally {
        busy = false;
        $('reset').disabled = false;
    }
}


// Reset game
function reset() {
    order = shuffle(gifts);
    opened = new Set();

    render();
}


// Button event listeners
$('reset').onclick = reset;

$('close').onclick = () => $('reveal').close();


// Spotify player
$('music').onclick = () => {
    let p = $('player');

    p.hidden = !p.hidden;

    if (!p.hidden && !$('embed').firstChild) {
        let f = document.createElement('iframe');

        f.src = 'https://open.spotify.com/embed/playlist/7kaCZN01HznKEEJ4Wvd18U';
        f.title = 'Christmas playlist';
        f.width = '100%';
        f.height = '152';
        f.style.border = '0';

        f.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';

        $('embed').append(f);
    }
};


// Background snowfall
for (let i = 0; i < 35; i++) {
    let s = document.createElement('i');

    s.className = 'snow';

    s.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg"
            viewBox="0 -1800 2048 2048"
            aria-hidden="true">
            <path fill="white" transform="scale(1,-1)" d="M798 1493H918V1389L1058 1470L1158 1297L918 1158V852L1186 1007V1284H1386V1122L1474 1174L1534 1070L1443 1017L1583 936L1483 763L1243 901L977 748L1244 593L1484 732L1584 559L1444 478L1533 426L1473 322L1381 375V214H1181V491L918 643V339L1158 200L1058 27L918 108V4H798V105L658 24L558 197L798 336V645L533 492V215H333V376L242 323L182 427L270 478L130 559L230 733L470 594L737 748L472 901L232 762L132 935L272 1016L180 1069L240 1173L329 1122V1283H529V1006L798 851V1161L558 1300L658 1473L798 1392Z"/>
        </svg>
    `;

    let z = 14 + Math.random() * 8;

    s.style.cssText = `
        font-size: ${z}px;
        left: ${Math.random() * 100}%;
        opacity: ${0.45 + Math.random() * 0.5};
        animation-duration: ${9 + Math.random() * 12}s;
        animation-delay: ${-Math.random() * 20}s;
    `;

    document.body.append(s);
}


// Initialize game
reset();
