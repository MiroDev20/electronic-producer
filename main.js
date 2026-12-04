'use strict';

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function parseUrl(value, protocols = ['https:']) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return protocols.includes(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

function officialEmbed(item) {
  const url = parseUrl(item.embed);
  if (!url) return null;
  const providerRules = {
    Spotify: url.hostname === 'open.spotify.com' && url.pathname.startsWith('/embed/'),
    YouTube: ['www.youtube.com', 'www.youtube-nocookie.com'].includes(url.hostname) && url.pathname.startsWith('/embed/'),
    SoundCloud: url.hostname === 'w.soundcloud.com' && url.pathname === '/player/',
  };
  if (!providerRules[item.platform]) return null;
  url.searchParams.delete('autoplay');
  url.searchParams.set('auto_play', 'false');
  return url;
}

function externalLink(title, url, className) {
  const link = element('a', className, title);
  link.href = url.href;
  if (url.protocol === 'https:') {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
  return link;
}

function mediaControls(item, title) {
  const embed = officialEmbed(item);
  const fallback = parseUrl(item.url);
  if (!embed && !fallback) return null;
  const controls = element('div', 'media-controls');
  if (embed) {
    const button = element('button', 'outline', title);
    button.type = 'button';
    button.addEventListener('click', () => {
      const frame = element('iframe', 'player');
      frame.title = item.title + ' on ' + item.platform;
      frame.src = embed.href;
      frame.allowFullscreen = true;
      button.replaceWith(frame);
      frame.focus();
    }, { once: true });
    controls.append(button);
  }
  if (fallback) controls.append(externalLink('Open on ' + item.platform + ' ↗', fallback, 'external'));
  return controls;
}

function artwork(item, className, width, height, lazy = true) {
  const image = element('img', className);
  image.src = item.art;
  image.alt = '';
  image.width = width;
  image.height = height;
  image.decoding = 'async';
  if (lazy) image.loading = 'lazy';
  return image;
}

const socialIconPaths = new Map([
  ['spotify', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM7.5 9c3-1 6.5-.7 9.3 1M8 12c2.6-.7 5.4-.4 7.8 1M8.7 15c2-.5 4-.2 5.7.7'],
  ['soundcloud', 'M3 13v3m2-5v6m2-8v8m2-10v10m2-9a5.3 5.3 0 0 1 7 3.2 3.4 3.4 0 0 1 .5 6.8H11Z'],
  ['youtube', 'M7 5.5h10a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-5a4 4 0 0 1 4-4Zm3.5 3.7 5 2.8-5 2.8Z'],
  ['instagram', 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5-1h.01'],
  ['tiktok', 'M14 3v11a4 4 0 1 1-4-4h1m3-7c.5 3 2 4.5 5 4.8v3c-2-.1-3.7-.8-5-2'],
  ['email', 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm0 1 8 7 8-7'],
]);

function socialIcon(name) {
  const pathData = socialIconPaths.get(name);
  if (!pathData) return null;
  const namespace = 'http://www.w3.org/2000/svg';
  const icon = document.createElementNS(namespace, 'svg');
  icon.setAttribute('class', 'link-row__icon');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('aria-hidden', 'true');
  icon.setAttribute('focusable', 'false');
  const path = document.createElementNS(namespace, 'path');
  path.setAttribute('d', pathData);
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.7');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  icon.append(path);
  return icon;
}

function linkRow(item) {
  const row = element('li');
  const placeholder = item.url === '#';
  const url = parseUrl(item.url, ['https:', 'mailto:']);
  const card = url ? externalLink('', url, 'link-row') : element(placeholder ? 'a' : 'div', 'link-row');
  if (placeholder) {
    card.setAttribute('href', '#');
    card.setAttribute('aria-label', [item.name, item.description, 'Link not configured'].filter(Boolean).join('. '));
    card.setAttribute('title', 'Link not configured');
    card.addEventListener('click', (event) => event.preventDefault());
    card.addEventListener('auxclick', (event) => event.preventDefault());
  }
  const group = element('div', 'link-row__content');
  const text = element('div', 'link-row__text');
  text.append(element('strong', '', item.name), element('small', '', item.description));
  const icon = socialIcon(item.icon);
  if (icon) group.append(icon);
  group.append(text);
  card.append(group);
  if (url || placeholder) card.append(element('span', 'status', '↗'));
  row.append(card);
  return row;
}

function releaseCard(item, index) {
  const featured = index === 0;
  const card = element('article', featured ? 'release featured' : 'release compact');
  if (featured) {
    card.id = 'featured-release';
    card.tabIndex = -1;
  }
  const copy = element('div', 'card-copy');
  if (featured) copy.append(element('p', 'meta', 'Featured release'));
  copy.append(element('h3', '', item.title), element('p', 'meta', item.detail));
  if (item.description) copy.append(element('p', '', item.description));
  const controls = mediaControls(item, 'Play preview');
  if (controls) copy.append(controls);
  card.append(artwork(item, '', 640, 640), copy);
  return card;
}

function sessionCard(item) {
  const card = element('article', 'session');
  const copy = element('div', 'card-copy');
  copy.append(element('h3', '', item.title), element('p', 'meta', item.detail));
  const controls = mediaControls(item, 'Play session');
  if (controls) copy.append(controls);
  card.append(artwork(item, '', 640, 360), copy);
  return card;
}

function setupAudioPlayer(tracks) {
  const audio = document.querySelector('#audio-player');
  const images = [document.querySelector('#audio-art'), document.querySelector('#audio-thumbnail')];
  const fallbackArt = images[0].getAttribute('src');
  const selected = document.querySelector('#audio-selected');
  const count = document.querySelector('#audio-count');
  const error = document.querySelector('#audio-error');
  const previous = document.querySelector('#audio-previous');
  const next = document.querySelector('#audio-next');
  const playButton = document.querySelector('#audio-play');
  const playIcon = playButton.querySelector('.audio-player__play-icon');
  const pauseIcon = playButton.querySelector('.audio-player__pause-icon');
  const progress = document.querySelector('#audio-progress');
  const time = document.querySelector('#audio-time');
  let currentIndex = 0;
  let playRequestId = 0;

  images.forEach((image) => {
    image.addEventListener('error', () => {
      if (image.getAttribute('src') !== fallbackArt) image.src = fallbackArt;
    });
  });

  if (!tracks.length) {
    selected.textContent = 'No tracks available.';
    previous.disabled = true;
    next.disabled = true;
    playButton.disabled = true;
    return;
  }

  function formatTime(seconds) {
    const total = Math.floor(Number.isFinite(seconds) ? seconds : 0);
    return Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0');
  }

  function updateProgress() {
    const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
    const current = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
    progress.max = String(duration);
    progress.value = String(Math.min(current, duration));
    progress.disabled = duration === 0;
    time.textContent = formatTime(current);
    progress.setAttribute('aria-valuetext', formatTime(current) + (duration ? ' of ' + formatTime(duration) : ''));
  }

  function updatePlayButton() {
    const playing = !audio.paused && !audio.ended;
    playButton.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    playIcon.toggleAttribute('hidden', playing);
    pauseIcon.toggleAttribute('hidden', !playing);
  }

  function startPlayback() {
    const request = ++playRequestId;
    audio.play().catch(() => {
      if (request === playRequestId && !audio.error) {
        error.textContent = 'Playback could not start. Press play to try again or choose another track.';
      }
    });
  }

  function selectTrack(index, play = false) {
    ++playRequestId;
    currentIndex = index;
    const track = tracks[index];
    audio.pause();
    audio.src = track.src;
    images.forEach((image) => { image.src = track.art || fallbackArt; });
    selected.textContent = track.title;
    count.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(tracks.length).padStart(2, '0');
    error.textContent = '';
    previous.disabled = index === 0;
    next.disabled = index === tracks.length - 1;
    updateProgress();
    updatePlayButton();
    if (play) startPlayback();
  }

  previous.addEventListener('click', () => selectTrack(currentIndex - 1, true));
  next.addEventListener('click', () => selectTrack(currentIndex + 1, true));
  playButton.addEventListener('click', () => {
    if (audio.paused || audio.ended) {
      startPlayback();
    } else {
      ++playRequestId;
      audio.pause();
      updatePlayButton();
    }
  });
  progress.addEventListener('input', () => {
    audio.currentTime = Number(progress.value);
    updateProgress();
  });
  audio.addEventListener('play', updatePlayButton);
  audio.addEventListener('pause', updatePlayButton);
  audio.addEventListener('ended', updatePlayButton);
  audio.addEventListener('loadedmetadata', updateProgress);
  audio.addEventListener('durationchange', updateProgress);
  audio.addEventListener('timeupdate', updateProgress);
  audio.addEventListener('playing', () => {
    error.textContent = '';
  });
  audio.addEventListener('error', () => {
    updatePlayButton();
    updateProgress();
    error.textContent = 'This track could not be loaded. Check the file or choose another track.';
  });
  selectTrack(0);
}

document.querySelector('#artist-bio').textContent = dfrContent.bio;
document.querySelector('#links').append(...dfrContent.links.map(linkRow));
setupAudioPlayer(dfrContent.tracks);
document.querySelector('#releases').append(...dfrContent.releases.map(releaseCard));
document.querySelector('#sessions').append(...dfrContent.sessions.map(sessionCard));

const form = document.querySelector('form');
const submit = document.querySelector('#booking-submit');
const result = document.querySelector('#booking-result');
const bookingEndpoint = parseUrl(dfrContent.bookingEndpoint);
if (bookingEndpoint) {
  document.querySelector('#booking-note').textContent = 'Your details will be shared with the booking team to respond to your proposal.';
  submit.textContent = 'Send proposal ↗';
}
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!bookingEndpoint) {
    result.textContent = 'Validation passed. Your message was not sent.';
    return;
  }
  submit.disabled = true;
  result.textContent = 'Sending your proposal…';
  try {
    const response = await fetch(bookingEndpoint, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) throw new Error('Booking submission failed');
    result.textContent = 'Proposal sent.';
    form.reset();
  } catch {
    result.textContent = 'Your proposal could not be sent. Please try again.';
  } finally {
    submit.disabled = false;
  }
});
