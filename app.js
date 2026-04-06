document.addEventListener('DOMContentLoaded', () => {

    // ============================================================
    // DOM ELEMENTS - LAYOUT & SCREENS
    // ============================================================
    const navHome = document.getElementById('navHome');
    const navPlayer = document.getElementById('navPlayer');
    const homeScreen = document.getElementById('homeScreen');
    const homeTitle = document.getElementById('homeTitle');

    // Player Core
    const audioPlayer = document.getElementById('audioPlayer');
    const playBtn = document.getElementById('playBtn');
    const playIcon = document.getElementById('playIcon');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    // Mini Player Info (Bottom)
    const miniTitle = document.getElementById('miniTitle');
    const miniArtist = document.getElementById('miniArtist');
    const miniArt = document.getElementById('miniArt');

    // Main Player Info (Modern)
    const trackTitle = document.getElementById('trackTitle');
    const trackArtist = document.getElementById('trackArtist');
    const albumArt = document.getElementById('albumArt');       // player-album-img
    const playerBgBlur = document.getElementById('playerBgBlur');   // dynamic blurred background
    const trackMetaTags = document.getElementById('trackMetaTags');  // badge tags

    // Sidebar (Right) / Enhanced Player Elements
    const playerSidebar = document.getElementById('playerSidebar');
    const openLyricsBtn = document.getElementById('openLyricsBtn');
    const upNextContainer = document.getElementById('upNextContainer');
    const nextTitleSmall = document.getElementById('nextTitleSmall');
    const nextArtistSmall = document.getElementById('nextArtistSmall');
    const nextArtSmall = document.getElementById('nextArtSmall');
    const visualizer = document.getElementById('visualizer');

    // Fullscreen Lyrics Overlay
    const lyricsFullscreen = document.getElementById('lyricsFullscreen');
    const hideLyricsBtn = document.getElementById('hideLyricsBtn');
    const lyricsBgBlur = document.getElementById('lyricsBgBlur');
    const fsArt = document.getElementById('fsArt');
    const fsTitle = document.getElementById('fsTitle');
    const fsArtist = document.getElementById('fsArtist');
    const fsLyricsStage = document.getElementById('fsLyricsStage');
    const fsLyricsLines = document.getElementById('fsLyricsLines');
    const fsLyricsEmpty = document.getElementById('fsLyricsEmpty');

    // Theme Customization Elements
    const themePanel = document.getElementById('themePanel');
    const showThemePanelBtn = document.getElementById('showThemePanelBtn');
    const resetThemeBtn = document.getElementById('resetThemeBtn');
    const gradColor1 = document.getElementById('gradColor1');
    const gradColor2 = document.getElementById('gradColor2');
    const gradColor3 = document.getElementById('gradColor3');

    // Controls
    const progressBar = document.getElementById('progressBar');
    const progressWrapper = document.getElementById('progressWrapper');
    const currentTimeEl = document.getElementById('currentTime');
    const totalTimeEl = document.getElementById('totalTime');
    const volumeSlider = document.getElementById('volumeSlider');
    const volumeIcon = document.getElementById('volumeIcon');

    // Bottom Bar Extra Buttons
    const btnBottomLyrics = document.getElementById('btnBottomLyrics');
    const btnBottomQueue = document.getElementById('btnBottomQueue');
    const btnBottomFullscreen = document.getElementById('btnBottomFullscreen');

    // Home Screen List
    const playlistEl = document.getElementById('playlist');
    const searchInput = document.getElementById('searchInput');

    // Library (Playlists)
    const navLibrary = document.getElementById('navLibrary');
    const libraryScreen = document.getElementById('libraryScreen');
    const libraryPlaylistsList = document.getElementById('libraryPlaylistsList');
    const createPlaylistBtnTop = document.getElementById('createPlaylistBtnTop');

    // Playlist Context Actions (Home)
    const currentPlaylistActions = document.getElementById('currentPlaylistActions');
    const addSongsToPlaylistBtn = document.getElementById('addSongsToPlaylistBtn');
    const deletePlaylistBtn = document.getElementById('deletePlaylistBtn');

    // New Playlist Photo Elements
    const playlistPhotoInput = document.getElementById('playlistPhotoInput');
    const playlistPhotoDropArea = document.getElementById('playlistPhotoDropArea');
    const playlistPhotoName = document.getElementById('playlistPhotoName');
    const playlistDescInput = document.getElementById('playlistDescInput');

    // Modals
    const songModal = document.getElementById('songModal');
    const openModalBtn = document.getElementById('openModalBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const createPlaylistModal = document.getElementById('createPlaylistModal');
    const pickSongsModal = document.getElementById('pickSongsModal');

    const songForm = document.getElementById('songForm');
    const modalTitle = document.getElementById('modalTitle');
    const editIndexInput = document.getElementById('editIndex');

    const songNameInput = document.getElementById('songNameInput');
    const songArtistInput = document.getElementById('songArtistInput');
    const songPhotoInput = document.getElementById('songPhotoInput');
    const songAudioInput = document.getElementById('songAudioInput');
    const songLyricsInput = document.getElementById('songLyricsInput');
    const photoFileName = document.getElementById('photoFileName');
    const audioFileName = document.getElementById('audioFileName');
    const photoDropArea = document.getElementById('photoDropArea');
    const audioDropArea = document.getElementById('audioDropArea');
    const photoPreviewImg = document.getElementById('photoPreviewImg');
    const photoPlaceholderIcon = document.getElementById('photoPlaceholderIcon');

    // Quick-add & drag-drop
    const quickAddBtn = document.getElementById('quickAddBtn');
    const quickAddInput = document.getElementById('quickAddInput');

    // ============================================================
    // STATE
    // ============================================================
    let allSongs = [];
    let playlists = [];
    let currentPlaylistId = null; // null = Semua Lagu
    let activeSongList = [];     // List of songs currently shown/playable
    let currentIndex = -1;     // Index of playing song inside activeSongList
    let isPlaying = false;
    let lrcLines = [];
    let activeLrcIndex = -1;
    let dragCounter = 0;

    // ============================================================
    // DATABASE HELPER (IndexedDB)
    // ============================================================
    const DB_VERSION = 2; // Upgraded
    const DB_NAME = "MusicPlayerDB";
    const STORE_SONGS = "playlist";
    const STORE_PLAYLISTS = "playlists_collection";

    const dbHelper = {
        db: null,
        async init() {
            return new Promise((resolve, reject) => {
                const req = indexedDB.open(DB_NAME, DB_VERSION);
                req.onupgradeneeded = (e) => {
                    const db = e.target.result;
                    if (!db.objectStoreNames.contains(STORE_SONGS)) {
                        db.createObjectStore(STORE_SONGS, { keyPath: "id" });
                    }
                    if (!db.objectStoreNames.contains(STORE_PLAYLISTS)) {
                        db.createObjectStore(STORE_PLAYLISTS, { keyPath: "id" });
                    }
                };
                req.onsuccess = (e) => { this.db = e.target.result; resolve(); };
                req.onerror = (e) => reject(e.target.error);
            });
        },
        async getAllSongs() {
            return new Promise((resolve, reject) => {
                const tx = this.db.transaction(STORE_SONGS, "readonly");
                const req = tx.objectStore(STORE_SONGS).getAll();
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => reject(req.error);
            });
        },
        async saveSong(songData) {
            const dataToSave = { ...songData };
            delete dataToSave.url;
            delete dataToSave.photo;

            try {
                if (dataToSave.file instanceof File) {
                    const buffer = await dataToSave.file.arrayBuffer();
                    dataToSave.fileData = new Blob([buffer], { type: dataToSave.file.type || 'audio/mpeg' });
                    dataToSave.fileName = dataToSave.file.name;
                    delete dataToSave.file;
                }
                if (dataToSave.photoBlob instanceof File) {
                    const buffer = await dataToSave.photoBlob.arrayBuffer();
                    dataToSave.photoBlob = new Blob([buffer], { type: dataToSave.photoBlob.type });
                }
            } catch (e) {
                console.error("Gagal kloning File:", e);
            }

            return new Promise((resolve, reject) => {
                const tx = this.db.transaction(STORE_SONGS, "readwrite");
                const req = tx.objectStore(STORE_SONGS).put(dataToSave);
                req.onsuccess = () => resolve();
            });
        },
        async removeSong(id) {
            return new Promise((resolve) => {
                const tx = this.db.transaction(STORE_SONGS, "readwrite");
                const req = tx.objectStore(STORE_SONGS).delete(id);
                req.onsuccess = () => resolve();
            });
        },
        async getAllPlaylists() {
            return new Promise((resolve) => {
                const tx = this.db.transaction(STORE_PLAYLISTS, "readonly");
                const req = tx.objectStore(STORE_PLAYLISTS).getAll();
                req.onsuccess = () => resolve(req.result || []);
            });
        },
        async savePlaylist(playlistData) {
            return new Promise((resolve) => {
                const tx = this.db.transaction(STORE_PLAYLISTS, "readwrite");
                const req = tx.objectStore(STORE_PLAYLISTS).put(playlistData);
                req.onsuccess = () => resolve();
            });
        },
        async removePlaylist(id) {
            return new Promise((resolve) => {
                const tx = this.db.transaction(STORE_PLAYLISTS, "readwrite");
                const req = tx.objectStore(STORE_PLAYLISTS).delete(id);
                req.onsuccess = () => resolve();
            });
        }
    };

    // ============================================================
    // NAVIGATION & SCREENS
    // ============================================================
    navHome.addEventListener('click', () => switchScreen('home'));
    navLibrary.addEventListener('click', () => switchScreen('library'));

    // Klik "Sedang Diputar" di sidebar kiri -> Fokus ke Sidebar Kanan atau buka lyrics?
    // Untuk sekarang, kita buat dia memicu animasi spotlight pada sidebar kanan.
    navPlayer.addEventListener('click', () => {
        if (currentIndex >= 0) {
            lyricsFullscreen.classList.add('active');
            buildLyricsPanel(activeSongList[currentIndex], true);
        } else {
            // Pulse the add button to guide the user
            openModalBtn.style.animation = 'pulse 1s infinite alternate';
            openModalBtn.classList.add('pulse-guide');
            setTimeout(() => {
                openModalBtn.style.animation = '';
                openModalBtn.classList.remove('pulse-guide');
            }, 3000);

            document.getElementById('playerSidebar').style.boxShadow = '0 0 30px var(--primary)';
            setTimeout(() => document.getElementById('playerSidebar').style.boxShadow = '', 1000);
        }
    });

    function switchScreen(screen) {
        // Karena Player sekarang adalah Sidebar (Kanan), kita tidak menyembunyikan menu Utama
        // Kita hanya beralih antara Home (Lagu) dan Library (Playlist)
        homeScreen.classList.remove('active');
        libraryScreen.classList.remove('active');

        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));

        if (screen === 'home') {
            navHome.classList.add('active');
            homeScreen.classList.add('active');
            if (currentPlaylistId) loadPlaylist(null);
        } else if (screen === 'library') {
            navLibrary.classList.add('active');
            libraryScreen.classList.add('active');
            renderLibraryPlaylistsList();
        }
        // Menu 'player' diabaikan karena sifatnya permanen di sidebar kanan
    }

    // Fullscreen Lyrics Actions
    openLyricsBtn.addEventListener('click', () => {
        if (currentIndex >= 0 && activeSongList[currentIndex]) {
            lyricsFullscreen.classList.add('active');
            if (btnBottomLyrics) btnBottomLyrics.classList.add('active');
            buildLyricsPanel(activeSongList[currentIndex], true);
        }
    });
    hideLyricsBtn.addEventListener('click', () => {
        lyricsFullscreen.classList.remove('active');
        themePanel.classList.remove('active');
        if (btnBottomLyrics) btnBottomLyrics.classList.remove('active');
    });

    // Bottom Bar Icon Listeners
    if (btnBottomLyrics) {
        btnBottomLyrics.addEventListener('click', () => {
            if (currentIndex >= 0) {
                const isActive = lyricsFullscreen.classList.toggle('active');
                btnBottomLyrics.classList.toggle('active', isActive);
                if (isActive) buildLyricsPanel(activeSongList[currentIndex], true);
            }
        });
    }

    if (btnBottomQueue) {
        btnBottomQueue.addEventListener('click', () => {
            switchScreen('library');
            btnBottomQueue.classList.add('active');
            setTimeout(() => btnBottomQueue.classList.remove('active'), 500);
        });
    }

    if (btnBottomFullscreen) {
        btnBottomFullscreen.addEventListener('click', () => {
            if (currentIndex >= 0) {
                lyricsFullscreen.classList.add('active');
                btnBottomLyrics.classList.add('active');
                buildLyricsPanel(activeSongList[currentIndex], true);
            }
        });
    }

    // Theme Gradient Logic
    showThemePanelBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        themePanel.classList.toggle('active');
    });

    // Close theme panel if clicking elsewhere in fullscreen
    lyricsFullscreen.addEventListener('click', (e) => {
        if (!themePanel.contains(e.target) && e.target !== showThemePanelBtn) {
            themePanel.classList.remove('active');
        }
    });

    const updateGradient = () => {
        const c1 = gradColor1.value;
        const c2 = gradColor2.value;
        const c3 = gradColor3.value;

        document.documentElement.style.setProperty('--grad-1', c1);
        document.documentElement.style.setProperty('--grad-2', c2);
        document.documentElement.style.setProperty('--grad-3', c3);

        localStorage.setItem('melody_theme_colors', JSON.stringify({ c1, c2, c3 }));
    };

    [gradColor1, gradColor2, gradColor3].forEach(input => {
        input.addEventListener('input', updateGradient);
    });

    resetThemeBtn.addEventListener('click', () => {
        gradColor1.value = '#8a2be2';
        gradColor2.value = '#4b0082';
        gradColor3.value = '#202035';
        updateGradient();
    });

    const initTheme = () => {
        const saved = localStorage.getItem('melody_theme_colors');
        if (saved) {
            const { c1, c2, c3 } = JSON.parse(saved);
            gradColor1.value = c1;
            gradColor2.value = c2;
            gradColor3.value = c3;
            document.documentElement.style.setProperty('--grad-1', c1);
            document.documentElement.style.setProperty('--grad-2', c2);
            document.documentElement.style.setProperty('--grad-3', c3);
        }
    };
    initTheme();

    // ============================================================
    // SEARCH & FILTER
    // ============================================================
    searchInput.addEventListener('input', () => {
        renderSongList();
    });
    // Focus input when clicking anywhere in search bar or icon
    document.querySelector('.search-bar').addEventListener('click', () => searchInput.focus());

    // ============================================================
    // PLAYLIST MANAGEMENT
    // ============================================================
    createPlaylistBtnTop.addEventListener('click', () => {
        document.getElementById('playlistNameInput').value = '';
        playlistDescInput.value = '';
        playlistPhotoInput.value = '';
        playlistPhotoName.textContent = 'Pilih Gambar Cover';
        createPlaylistModal.classList.add('active');
    });

    playlistPhotoDropArea.addEventListener('click', () => playlistPhotoInput.click());
    playlistPhotoInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) playlistPhotoName.textContent = '✓ ' + file.name;
    });

    document.getElementById('savePlaylistBtn').addEventListener('click', async () => {
        const title = document.getElementById('playlistNameInput').value.trim();
        const desc = playlistDescInput.value.trim();
        const photoFile = playlistPhotoInput.files[0];
        let photoUrl = null;
        if (photoFile) photoUrl = URL.createObjectURL(photoFile);

        if (!title) {
            alert('Nama playlist harus diisi!');
            return;
        }

        const newPlaylist = {
            id: 'pl_' + Date.now().toString(),
            name: title,
            desc: desc,
            songIds: [],
            photoBlob: photoFile || null,
            photoUrl: photoUrl
        };
        playlists.push(newPlaylist);
        await dbHelper.savePlaylist(newPlaylist);

        // Reset modal fields
        playlistPhotoInput.value = '';
        playlistPhotoName.textContent = 'Pilih Gambar Cover';

        renderLibraryPlaylistsList();
        createPlaylistModal.classList.remove('active');
    });

    async function deletePlaylist() {
        if (!currentPlaylistId) return;
        if (!confirm("Yakin ingin menghapus playlist ini? Lagu di dalamnya tidak akan terhapus dari library utama.")) return;

        await dbHelper.removePlaylist(currentPlaylistId);
        playlists = playlists.filter(p => p.id !== currentPlaylistId);
        renderLibraryPlaylistsList();
        loadPlaylist(null); // Back to ALL songs
    }
    deletePlaylistBtn.addEventListener('click', deletePlaylist);

    function renderLibraryPlaylistsList() {
        libraryPlaylistsList.innerHTML = '';
        if (playlists.length === 0) {
            libraryPlaylistsList.innerHTML = `
                <div class="empty-state" style="grid-column: 1 / -1; display:flex; flex-direction:column; align-items:center; opacity:0.5; padding: 2rem;">
                    <i class="fas fa-compact-disc" style="font-size:3rem; margin-bottom:15px;"></i>
                    <p>Belum ada Playlist.</p>
                </div>
            `;
            return;
        }

        playlists.forEach(pl => {
            const card = document.createElement('div');
            card.style.cssText = `
                background: rgba(255,255,255,0.05); padding: 1.5rem; border-radius: 15px;
                border: 1px solid rgba(255,255,255,0.05); cursor: pointer; transition: 0.2s;
                text-align: center; overflow: hidden;
            `;
            card.innerHTML = `
                <div class="playlist-card-img" style="${pl.photoUrl ? `background-image: url('${pl.photoUrl}')` : ''}">
                    ${!pl.photoUrl ? '<i class="fas fa-list-music"></i>' : ''}
                </div>
                <h3 style="font-size:1.1rem; margin-top:12px; margin-bottom:5px;">${esc(pl.name)}</h3>
                ${pl.desc ? `<p style="font-size:0.85rem; color:rgba(255,255,255,0.5); margin-bottom:8px;">${esc(pl.desc)}</p>` : ''}
                <span class="meta-tag" style="background:rgba(255,255,255,0.05); border:none;">${pl.songIds.length} Lagu</span>
            `;
            card.addEventListener('mouseenter', () => card.style.background = 'rgba(255,255,255,0.1)');
            card.addEventListener('mouseleave', () => card.style.background = 'rgba(255,255,255,0.05)');
            card.addEventListener('click', () => loadPlaylist(pl.id, null));
            libraryPlaylistsList.appendChild(card);
        });
    }

    function loadPlaylist(id, element = null) {
        currentPlaylistId = id;
        document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
        // Tampilkan home, sembunyikan sisanya
        homeScreen.classList.add('active');
        libraryScreen.classList.remove('active');

        if (id === null) {
            navHome.classList.add('active');
            homeTitle.textContent = "Semua Lagu";
            currentPlaylistActions.classList.add('hidden');
        } else {
            if (element) element.classList.add('active');
            const pl = playlists.find(p => p.id === id);
            if (pl) homeTitle.textContent = pl.name;
            currentPlaylistActions.classList.remove('hidden');
        }
        searchInput.value = '';
        renderSongList();
    }

    // Menambah Lagu ke Playlist Spesifik (Modal)
    addSongsToPlaylistBtn.addEventListener('click', () => {
        if (!currentPlaylistId) return;
        const pl = playlists.find(p => p.id === currentPlaylistId);
        const listEl = document.getElementById('pickSongsList');

        // Reset Search saat membuka kembali modal
        const pickSongsSearch = document.getElementById('pickSongsSearch');
        if (pickSongsSearch) pickSongsSearch.value = '';

        listEl.innerHTML = '';

        allSongs.forEach(song => {
            const isChecked = pl.songIds.includes(song.id) ? 'checked' : '';
            const div = document.createElement('div');
            div.className = 'pick-song-item';
            div.innerHTML = `
                <input type="checkbox" id="chk_${song.id}" value="${song.id}" ${isChecked}>
                <label for="chk_${song.id}" style="cursor:inherit;">${esc(song.name)} <small style="display:block; color:#aaa; margin-top:2px;">— ${esc(song.artist)}</small></label>
            `;
            // Klik div untuk centang mempermudah UI
            div.addEventListener('click', (e) => {
                if (e.target.tagName !== 'INPUT') {
                    const chk = div.querySelector('input');
                    chk.checked = !chk.checked;
                }
            });
            listEl.appendChild(div);
        });

        document.getElementById('pickSongsModal').classList.add('active');
    });

    // Fitur Search filter saat modal "Kelola Lagu" terbuka
    document.getElementById('pickSongsSearch')?.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const listEl = document.getElementById('pickSongsList');
        if (!listEl) return;
        const items = listEl.querySelectorAll('.pick-song-item');
        items.forEach(div => {
            const text = div.textContent.toLowerCase();
            div.style.display = text.includes(query) ? 'flex' : 'none';
        });
    });

    // Simpan lagu picker
    document.getElementById('savePickedSongsBtn').addEventListener('click', async () => {
        if (!currentPlaylistId) return;
        const pl = playlists.find(p => p.id === currentPlaylistId);

        const checkboxes = document.querySelectorAll('#pickSongsList input[type="checkbox"]');
        pl.songIds = [];
        checkboxes.forEach(chk => {
            if (chk.checked) pl.songIds.push(chk.value);
        });

        await dbHelper.savePlaylist(pl);
        pickSongsModal.classList.remove('active');
        renderSongList();
    });


    // ============================================================
    // RENDERING SONG LIST (HOME)
    // ============================================================
    function renderSongList() {
        const query = searchInput.value.toLowerCase().trim();

        // Filter by playlist
        if (currentPlaylistId) {
            const pl = playlists.find(p => p.id === currentPlaylistId);
            activeSongList = allSongs.filter(s => pl.songIds.includes(s.id));
        } else {
            activeSongList = [...allSongs];
        }

        // Filter by search
        if (query) {
            activeSongList = activeSongList.filter(s =>
                (s.name && s.name.toLowerCase().includes(query)) ||
                (s.artist && s.artist.toLowerCase().includes(query))
            );
        }

        playlistEl.innerHTML = '';

        if (activeSongList.length === 0) {
            playlistEl.innerHTML = `
                <li class="empty-state">
                    <i class="fas fa-folder-open"></i>
                    <p>${query ? "Lagu tidak ditemukan." : "Daftar putar ini masih kosong."}</p>
                </li>`;
            return;
        }

        activeSongList.forEach((song, i) => {
            const isPlayingThis = (currentIndex === i && isPlaying);
            const li = document.createElement('li');
            if (currentIndex === i) li.classList.add('active');

            const hasPhoto = song.photo !== null && song.photo !== '';
            const iconHTML = hasPhoto
                ? `<img src="${song.photo}" alt="Cover">`
                : `<i class="fas ${isPlayingThis ? 'fa-spinner fa-spin' : 'fa-music'}"></i>`;

            const readingBadge = song.reading ? `<span class="reading-badge">Loading...</span>` : '';
            const lrcBadge = !song.reading && song.lyrics && parseLRC(song.lyrics).length > 0 ? `<span class="lrc-badge">LRC</span>` : '';

            li.innerHTML = `
                <div class="col-hashtag"><span class="number">${i + 1}</span></div>
                <div class="col-title">
                    <div class="song-icon">${iconHTML}</div>
                    <div class="song-name-wrap">
                        <span class="song-name-text">${esc(song.name)}</span>
                        <span class="song-meta-text">${readingBadge}${lrcBadge}</span>
                    </div>
                </div>
                <div class="col-artist">${esc(song.artist || 'Tidak diketahui')}</div>
                <div class="col-options">
                    <button class="song-action-btn edit-btn" title="Edit"><i class="fas fa-pen"></i></button>
                    <button class="song-action-btn delete-btn" title="${currentPlaylistId ? 'Hapus dari Playlist' : 'Hapus Permanen'}" data-song-id="${song.id}"><i class="fas fa-trash"></i></button>
                </div>
            `;

            // Row click = play song and switch to player
            li.addEventListener('click', (e) => {
                if (e.target.closest('.col-options')) return;
                if (currentIndex === i) togglePlay();
                else { loadTrack(i); playTrack(); }
            });

            // Actions
            li.querySelector('.edit-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                // Find absolute index in allSongs
                const absoluteIndex = allSongs.findIndex(s => s.id === song.id);
                openModal('edit', absoluteIndex);
            });

            const delBtn = li.querySelector('.delete-btn');
            if (delBtn) {
                delBtn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    const songId = e.currentTarget.dataset.songId;

                    if (currentPlaylistId) {
                        // Hapus dari playlist saja
                        if (!confirm('Hapus lagu dari playlist ini?')) return;

                        const pl = playlists.find(p => p.id === currentPlaylistId);
                        if (pl) {
                            const idx = pl.songIds.indexOf(songId);
                            if (idx >= 0) {
                                pl.songIds.splice(idx, 1);
                                await dbHelper.savePlaylist(pl);

                                // Jika lagu yang sedang diputar dihapus dari playlist
                                const playingSongId = activeSongList[currentIndex]?.id;
                                if (playingSongId === songId && isPlaying) {
                                    // Stop atau skip ke lagu berikutnya
                                    if (activeSongList.length > 1) {
                                        nextTrack();
                                    } else {
                                        stopPlayer();
                                    }
                                }

                                renderSongList();
                            }
                        }
                    } else {
                        // Hapus permanen dari library
                        const absoluteIndex = allSongs.findIndex(s => s.id === songId);
                        deleteSong(absoluteIndex);
                    }
                });
            }

            playlistEl.appendChild(li);
        });
    }

    async function deleteSong(absoluteIndex) {
        const song = allSongs[absoluteIndex];
        if (!song) return;

        if (!confirm(`Hapus "${song.name}" secara permanen dari library?\n\nLagu juga akan dihapus dari semua playlist.`)) return;

        URL.revokeObjectURL(song.url);
        if (song.photo) URL.revokeObjectURL(song.photo);

        await dbHelper.removeSong(song.id);

        // Hapus lagu dari semua playlist yang menyimpannya
        let modifiedPl = false;
        playlists.forEach(pl => {
            const idx = pl.songIds.indexOf(song.id);
            if (idx >= 0) {
                pl.songIds.splice(idx, 1);
                modifiedPl = true;
                dbHelper.savePlaylist(pl);
            }
        });

        allSongs.splice(absoluteIndex, 1);

        // Jika sedang play lagu ini... stop.
        const isActiveInCurrentList = activeSongList[currentIndex] && activeSongList[currentIndex].id === song.id;
        if (isActiveInCurrentList) {
            if (activeSongList.length > 1) {
                nextTrack();
            } else {
                stopPlayer();
            }
        }

        renderSongList();
    }


    // ============================================================
    // PLAYER CORE
    // ============================================================
    async function loadTrack(index) {
        if (index < 0 || index >= activeSongList.length) return;
        currentIndex = index;
        const song = activeSongList[currentIndex];

        audioPlayer.src = song.url;
        activeLrcIndex = -1;

        updatePlayerDisplay(song);
        renderSongList(); // Untuk update highlight list

        // Extract metadata if not extracted yet
        if (!song.metaRead && song.file) {
            song.reading = true;
            renderSongList();

            // Read metadata
            try {
                const meta = await readMP3Metadata(song.file);
                if (meta.title && !song.name) song.name = meta.title;
                if (meta.artist && !song.artist) song.artist = meta.artist;
                if (meta.lyrics && !song.lyrics) song.lyrics = meta.lyrics;
                if (meta.photoUrl) {
                    song.photo = meta.photoUrl;
                    song.photoBlob = meta.photoBlob;
                }
            } catch (err) {
                console.log('Error reading metadata:', err);
            }

            song.metaRead = true;
            song.reading = false;
            await dbHelper.saveSong(song);

            // Perbarui tampilan jika masih lagu yg sama
            if (activeSongList[currentIndex] === song) {
                updatePlayerDisplay(song);
                renderSongList();
            }
        }
    }

    function updatePlayerDisplay(song) {
        // Album Art Photo
        if (song.photo) {
            albumArt.style.backgroundImage = `url('${song.photo}')`;
            albumArt.classList.add('has-photo');
            // Dynamic blur background
            if (playerBgBlur) playerBgBlur.style.backgroundImage = `url('${song.photo}')`;
        } else {
            albumArt.style.backgroundImage = '';
            albumArt.classList.remove('has-photo');
            if (playerBgBlur) playerBgBlur.style.backgroundImage = '';
        }

        // Track Info
        trackTitle.textContent = song.name;
        trackArtist.textContent = song.artist || 'Artis Tidak Diketahui';

        // Meta Tags
        if (trackMetaTags) {
            const hasLrc = song.lyrics && parseLRC(song.lyrics).length > 0;
            trackMetaTags.innerHTML = `
                <span class="meta-tag">${song.ext || 'MP3'}</span>
                ${hasLrc ? '<span class="meta-tag lrc"><i class="fas fa-align-left"></i> LRC Sync</span>' : ''}
            `;
        }

        // Background Blur Sync
        if (lyricsBgBlur) lyricsBgBlur.style.backgroundImage = song.photo ? `url('${song.photo}')` : '';

        // Fullscreen Lyrics Header Sync
        if (lyricsFullscreen.classList.contains('active')) {
            fsTitle.textContent = song.name;
            fsArtist.textContent = song.artist || 'Artis Tidak Diketahui';
            fsArt.style.backgroundImage = song.photo ? `url('${song.photo}')` : '';
            if (song.photo) {
                fsArt.classList.add('has-photo');
            } else {
                fsArt.classList.remove('has-photo');
            }
            buildLyricsPanel(song, true);
        } else {
            // Build lyrics panel for non-fullscreen (parses and stores lrcLines)
            buildLyricsPanel(song, false);
        }

        // Mini Player Bawah
        miniTitle.textContent = song.name;
        miniArtist.textContent = song.artist || 'Artis Tidak Diketahui';
        miniArt.innerHTML = song.photo ? `<img src="${song.photo}">` : `<i class="fas fa-compact-disc"></i>`;

        // Up Next Preview
        updateUpNextPreview();

        progressBar.style.width = '0%';
        currentTimeEl.textContent = '0:00';
        totalTimeEl.textContent = '0:00';
    }

    function updateUpNextPreview() {
        if (!upNextContainer) return;

        const nextIdx = currentIndex + 1;
        if (nextIdx < activeSongList.length) {
            const nextSong = activeSongList[nextIdx];
            nextTitleSmall.textContent = nextSong.name;
            nextArtistSmall.textContent = nextSong.artist || 'Artis Tidak Diketahui';
            if (nextSong.photo) {
                nextArtSmall.style.backgroundImage = `url('${nextSong.photo}')`;
            } else {
                nextArtSmall.style.backgroundImage = '';
                nextArtSmall.innerHTML = '<i class="fas fa-music" style="font-size:1rem; opacity:0.3;"></i>';
            }
            upNextContainer.style.display = 'block';
        } else {
            upNextContainer.style.display = 'none';
        }
    }

    function stopPlayer() {
        audioPlayer.pause(); audioPlayer.src = '';
        isPlaying = false; currentIndex = -1;
        playIcon.classList.replace('fa-pause', 'fa-play');
        albumArt.classList.remove('playing', 'has-photo');
        if (visualizer) visualizer.classList.remove('playing');
        albumArt.style.backgroundImage = '';
        if (trackMetaTags) trackMetaTags.innerHTML = '';
        if (upNextContainer) upNextContainer.style.display = 'none';
        if (lyricsBgBlur) lyricsBgBlur.style.backgroundImage = '';

        trackTitle.textContent = 'Pilih Lagu';
        trackArtist.textContent = 'Belum ada lagu dipilih';
        miniTitle.textContent = 'Belum diputar';
        miniArtist.textContent = '—';
        miniArt.innerHTML = '<i class="fas fa-music"></i>';

        progressBar.style.width = '0%';
        currentTimeEl.textContent = '0:00';
        totalTimeEl.textContent = '0:00';

        lrcLines = [];
        activeLrcIndex = -1;
    }

    function playTrack() {
        if (currentIndex === -1 && activeSongList.length > 0) loadTrack(0);
        if (currentIndex === -1) return;

        audioPlayer.play().then(() => {
            isPlaying = true;
            playIcon.classList.replace('fa-play', 'fa-pause');
            albumArt.classList.add('playing');   // breathing animation
            if (visualizer) visualizer.classList.add('playing');
            renderSongList();
        }).catch(e => console.log('Pending play...', e));
    }

    function pauseTrack() {
        audioPlayer.pause();
        isPlaying = false;
        playIcon.classList.replace('fa-pause', 'fa-play');
        albumArt.classList.remove('playing');
        if (visualizer) visualizer.classList.remove('playing');
        renderSongList();
    }

    function togglePlay() { isPlaying ? pauseTrack() : playTrack(); }

    function nextTrack() {
        if (!activeSongList.length) return;
        loadTrack((currentIndex + 1) % activeSongList.length);
        playTrack();
    }

    function prevTrack() {
        if (!activeSongList.length) return;
        loadTrack(currentIndex <= 0 ? activeSongList.length - 1 : currentIndex - 1);
        playTrack();
    }

    playBtn.addEventListener('click', togglePlay);
    nextBtn.addEventListener('click', nextTrack);
    prevBtn.addEventListener('click', prevTrack);


    // ============================================================
    // PROGRESS & TIME
    // ============================================================
    audioPlayer.addEventListener('timeupdate', () => {
        const { duration, currentTime } = audioPlayer;
        if (!isNaN(duration) && duration > 0) {
            progressBar.style.width = `${(currentTime / duration) * 100}%`;
            currentTimeEl.textContent = fmt(currentTime);
        }
        if (lrcLines.length > 0) updateActiveLyric(currentTime);
    });

    audioPlayer.addEventListener('ended', nextTrack);
    audioPlayer.addEventListener('loadedmetadata', () => { totalTimeEl.textContent = fmt(audioPlayer.duration); });

    progressWrapper.addEventListener('click', (e) => {
        if (currentIndex < 0) return;
        audioPlayer.currentTime = (e.offsetX / progressWrapper.clientWidth) * audioPlayer.duration;
    });

    // ============================================================
    // VOLUME
    // ============================================================
    volumeSlider.addEventListener('input', (e) => {
        const vol = parseFloat(e.target.value);
        audioPlayer.volume = vol;
        updateVolumeIcon(vol);
    });

    let lastVolume = 0.7;
    volumeIcon.addEventListener('click', () => {
        if (audioPlayer.volume > 0) {
            lastVolume = audioPlayer.volume;
            audioPlayer.volume = 0;
            volumeSlider.value = 0;
        } else {
            audioPlayer.volume = lastVolume || 0.7;
            volumeSlider.value = audioPlayer.volume;
        }
        updateVolumeIcon(audioPlayer.volume);
    });

    function updateVolumeIcon(vol) {
        volumeIcon.className = vol === 0 ? 'fas fa-volume-mute'
            : vol < 0.5 ? 'fas fa-volume-down' : 'fas fa-volume-up';
    }


    // ============================================================
    // ADD FILES QUICK (Global Drag, Folder Btn)
    // ============================================================
    document.addEventListener('dragenter', (e) => {
        if (songModal.classList.contains('active') || pickSongsModal.classList.contains('active') || createPlaylistModal.classList.contains('active')) return;
        dragCounter++;
        if ([...e.dataTransfer.items].some(i => i.kind === 'file')) {
            const dropOverlay = document.querySelector('.drop-overlay');
            if (dropOverlay) dropOverlay.classList.add('active');
        }
    });
    document.addEventListener('dragleave', () => {
        dragCounter--;
        if (dragCounter <= 0) {
            dragCounter = 0;
            const dropOverlay = document.querySelector('.drop-overlay');
            if (dropOverlay) dropOverlay.classList.remove('active');
        }
    });
    document.addEventListener('dragover', (e) => e.preventDefault());
    document.addEventListener('drop', async (e) => {
        e.preventDefault();
        dragCounter = 0;
        const dropOverlay = document.querySelector('.drop-overlay');
        if (dropOverlay) dropOverlay.classList.remove('active');
        if (songModal.classList.contains('active')) return;
        const files = [...e.dataTransfer.files].filter(f => f.type.startsWith('audio/') || f.name.match(/\.(mp3|wav|ogg|flac|m4a)$/i));
        if (files.length > 0) await addFilesQuick(files);
    });

    quickAddBtn.addEventListener('click', () => quickAddInput.click());
    quickAddInput.addEventListener('change', async (e) => {
        const files = [...e.target.files];
        await addFilesQuick(files);
        quickAddInput.value = '';
    });

    async function addFilesQuick(files) {
        for (const file of files) {
            const songId = 's_' + Date.now().toString() + Math.random().toString(36).substr(2, 5);
            const song = {
                id: songId,
                name: file.name.replace(/\.[^/.]+$/, ''),
                artist: '',
                lyrics: '',
                ext: file.name.split('.').pop().toUpperCase(),
                url: URL.createObjectURL(file),
                file: file,
                photo: null,
                photoBlob: null,
                metaRead: false,
                reading: true, // will trigger loading badge
            };
            allSongs.push(song);

            // If we drop inside a particular playlist, auto add to it
            if (currentPlaylistId) {
                const pl = playlists.find(p => p.id === currentPlaylistId);
                if (pl) {
                    pl.songIds.push(song.id);
                    await dbHelper.savePlaylist(pl);
                }
            }

            await dbHelper.saveSong(song);
        }

        renderSongList();

        // Auto play first song if needed
        if (activeSongList.length > 0 && currentIndex === -1) {
            loadTrack(0);
        }
    }


    // ============================================================
    // LRC & LYRICS PARSER
    // ============================================================
    function parseLRC(text) {
        if (!text || !text.trim()) return [];
        const lines = text.split('\n');
        const result = [];
        const timeRegex = /\[(\d{1,2}):(\d{2}(?:\.\d+)?)\]/g;
        let hasTimestamps = false;

        for (const line of lines) {
            const times = [];
            let match;
            let lastEnd = 0;
            timeRegex.lastIndex = 0;
            while ((match = timeRegex.exec(line)) !== null) {
                hasTimestamps = true;
                times.push(parseInt(match[1]) * 60 + parseFloat(match[2]));
                lastEnd = timeRegex.lastIndex;
            }
            const lyricText = line.slice(lastEnd).trim();
            if (times.length > 0) {
                for (const t of times) result.push({ time: t, text: lyricText });
            }
        }
        if (!hasTimestamps) return [];
        return result.sort((a, b) => a.time - b.time);
    }

    // ============================================================
    // LYRICS ENGINE (FULLSCREEN & SIDEBAR)
    // ============================================================
    function buildLyricsPanel(song, isFullscreen = false) {
        const targetLines = isFullscreen ? fsLyricsLines : null;
        const targetEmpty = isFullscreen ? fsLyricsEmpty : null;

        // For non-fullscreen mode (sidebar), just parse and store lrcLines
        if (!isFullscreen) {
            if (!song || !song.lyrics) {
                lrcLines = [];
                return;
            }
            const parsed = parseLRC(song.lyrics);
            lrcLines = parsed.length > 0 ? parsed : [];
            return;
        }

        // Fullscreen mode - build the UI
        if (!targetLines || !targetEmpty) return;

        targetLines.innerHTML = '';
        targetLines.style.transform = 'translateY(0)';
        if (!song || !song.lyrics) {
            targetEmpty.classList.remove('hidden');
            targetLines.style.display = 'none';
            lrcLines = [];
            return;
        }

        const parsed = parseLRC(song.lyrics);
        lrcLines = parsed;

        if (parsed.length > 0) {
            targetEmpty.classList.add('hidden');
            targetLines.style.display = 'block';
            lrcLines.forEach((line, i) => {
                const li = document.createElement('li');
                li.textContent = line.text || '';
                li.addEventListener('click', () => {
                    if (currentIndex >= 0 && audioPlayer.src) {
                        audioPlayer.currentTime = lrcLines[i].time;
                        if (!isPlaying) playTrack();
                    }
                });
                targetLines.appendChild(li);
            });
        } else {
            // Plain text lyrics
            targetEmpty.classList.add('hidden');
            targetLines.style.display = 'block';
            song.lyrics.split('\n').forEach(lineText => {
                const li = document.createElement('li');
                li.textContent = lineText;
                li.classList.add('plain-text');
                targetLines.appendChild(li);
            });
        }
    }

    function updateActiveLyric(currentTime) {
        if (!lrcLines.length || !lyricsFullscreen.classList.contains('active')) return;

        let newIndex = -1;
        for (let i = 0; i < lrcLines.length; i++) {
            if (lrcLines[i].time <= currentTime) newIndex = i;
            else break;
        }

        if (newIndex !== activeLrcIndex) {
            activeLrcIndex = newIndex;
            const items = fsLyricsLines.querySelectorAll('li');

            items.forEach((li, i) => {
                li.classList.remove('active', 'near');
                if (i === activeLrcIndex) li.classList.add('active');
                else if (Math.abs(i - activeLrcIndex) <= 2) li.classList.add('near');
            });

            if (activeLrcIndex >= 0 && items[activeLrcIndex]) {
                const el = items[activeLrcIndex];
                const stageH = fsLyricsStage.offsetHeight;
                const offset = stageH / 2 - el.offsetTop - (el.offsetHeight / 2);
                fsLyricsLines.style.transform = `translateY(${offset}px)`;
            } else if (activeLrcIndex === -1) {
                fsLyricsLines.style.transform = `translateY(0)`;
            }
        }
    }


    // ============================================================
    // MODAL LOGIC (ADD / EDIT)
    // ============================================================
    function openModal(mode = 'add', absoluteIndex = -1) {
        songForm.reset(); hidePhotoPreview();
        switchTab('info');

        if (mode === 'edit' && absoluteIndex >= 0) {
            const song = allSongs[absoluteIndex];
            modalTitle.textContent = 'Edit Lagu';
            editIndexInput.value = absoluteIndex;
            songNameInput.value = song.name || '';
            songArtistInput.value = song.artist || '';
            songLyricsInput.value = song.lyrics || '';
            songAudioInput.removeAttribute('required');
            audioFileName.textContent = '✓ Audio sudah ada'; audioDropArea.classList.add('has-file');
            if (song.photo) { showPhotoPreview(song.photo); photoFileName.textContent = '✓ Foto siap'; }
        } else {
            modalTitle.textContent = 'Tambah Lagu Manual';
            editIndexInput.value = -1;
            songAudioInput.setAttribute('required', '');
            audioFileName.textContent = 'Pilih atau drag file MP3'; audioDropArea.classList.remove('has-file');
            photoFileName.textContent = 'Pilih Gambar (Opsional)'; photoDropArea.classList.remove('has-file');
        }
        songModal.classList.add('active');
    }

    openModalBtn.addEventListener('click', () => openModal('add'));
    closeModalBtn.addEventListener('click', () => songModal.classList.remove('active'));

    // File inputs inside modal
    audioDropArea.addEventListener('click', () => songAudioInput.click());
    photoDropArea.addEventListener('click', () => songPhotoInput.click());

    audioDropArea.addEventListener('dragover', (e) => { e.preventDefault(); audioDropArea.classList.add('dragover'); });
    audioDropArea.addEventListener('dragleave', () => audioDropArea.classList.remove('dragover'));
    audioDropArea.addEventListener('drop', (e) => {
        e.preventDefault(); audioDropArea.classList.remove('dragover');
        const f = e.dataTransfer.files[0];
        if (f && f.type.startsWith('audio/')) setAudioFile(f);
    });

    songPhotoInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) { showPhotoPreview(URL.createObjectURL(file)); photoFileName.textContent = file.name; }
    });

    songAudioInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) setAudioFile(file);
    });

    async function setAudioFile(file) {
        audioFileName.textContent = file.name;
        audioDropArea.classList.add('has-file');
        if (!songNameInput.value) songNameInput.value = file.name.replace(/\.[^/.]+$/, '');

        try {
            const meta = await readMP3Metadata(file);
            if (meta.title && !songNameInput.value) songNameInput.value = meta.title;
            if (meta.artist && !songArtistInput.value) songArtistInput.value = meta.artist;
            if (meta.lyrics && !songLyricsInput.value) songLyricsInput.value = meta.lyrics;
            if (meta.photoUrl) {
                showPhotoPreview(meta.photoUrl);
                photoFileName.textContent = 'Dari MP3';
                songAudioInput._metaPhotoUrl = meta.photoUrl;
                songAudioInput._metaPhotoBlob = meta.photoBlob;
            }
        } catch (e) {
            console.log('Error reading metadata:', e);
        }

        // Let's store the File object itself in the input wrapper dynamically for submission 
        // to bypass the empty input.files issue if dragged and dropped
        songAudioInput._draggedFile = file;
    }

    function showPhotoPreview(url) {
        photoPreviewImg.src = url; photoPreviewImg.classList.remove('hidden');
        photoPlaceholderIcon.style.display = 'none'; photoDropArea.classList.add('has-file');
    }
    function hidePhotoPreview() {
        photoPreviewImg.src = ''; photoPreviewImg.classList.add('hidden');
        photoPlaceholderIcon.style.display = ''; photoDropArea.classList.remove('has-file');
    }

    // Tab toggle inside modal
    document.querySelectorAll('.tab-btn').forEach(btn => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
    function switchTab(tabId) {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        document.querySelector(`.tab-btn[data-tab="${tabId}"]`).classList.add('active');
        document.getElementById(`tab-${tabId}`).classList.add('active');
    }

    songForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const absIdx = parseInt(editIndexInput.value);
        const isEdit = absIdx >= 0;

        const audioFile = songAudioInput._draggedFile || songAudioInput.files[0];
        const photoFile = songPhotoInput.files[0];

        const name = songNameInput.value.trim();
        const artist = songArtistInput.value.trim();
        const lyrics = songLyricsInput.value.trim();

        if (!isEdit && !audioFile) return;

        if (isEdit) {
            const song = allSongs[absIdx];
            song.name = name || song.name;
            song.artist = artist;
            song.lyrics = lyrics;
            song.metaRead = true;
            if (photoFile) {
                if (song.photo) URL.revokeObjectURL(song.photo);
                song.photo = URL.createObjectURL(photoFile);
                song.photoBlob = photoFile;
            }
            if (audioFile) {
                URL.revokeObjectURL(song.url);
                song.url = URL.createObjectURL(audioFile);
                song.file = audioFile;
                song.ext = audioFile.name.split('.').pop().toUpperCase();
            }
            await dbHelper.saveSong(song);

            // Check if playing
            const actIdx = activeSongList.findIndex(s => s.id === song.id);
            if (actIdx === currentIndex && currentIndex >= 0) {
                if (audioFile) {
                    const tempTime = audioPlayer.currentTime;
                    audioPlayer.src = song.url;
                    audioPlayer.currentTime = tempTime;
                    if (isPlaying) audioPlayer.play();
                }
                updatePlayerDisplay(song);
            }

        } else {
            let photoUrl = null; let finalPhotoBlob = null;
            if (photoFile) {
                photoUrl = URL.createObjectURL(photoFile); finalPhotoBlob = photoFile;
            } else if (songAudioInput._metaPhotoBlob) {
                photoUrl = songAudioInput._metaPhotoUrl; finalPhotoBlob = songAudioInput._metaPhotoBlob;
            }

            const songId = 's_' + Date.now().toString() + Math.random().toString(36).substr(2, 5);
            const finalName = name || (audioFile ? audioFile.name.replace(/\.[^/.]+$/, '') : 'Tanpa Judul');
            const song = {
                id: songId, name: finalName, artist, lyrics,
                ext: audioFile.name.split('.').pop().toUpperCase(),
                url: URL.createObjectURL(audioFile),
                file: audioFile,
                photo: photoUrl, photoBlob: finalPhotoBlob,
                metaRead: true, reading: false,
            };
            allSongs.push(song);

            if (currentPlaylistId) {
                const pl = playlists.find(p => p.id === currentPlaylistId);
                if (pl) {
                    pl.songIds.push(song.id);
                    await dbHelper.savePlaylist(pl);
                }
            }

            await dbHelper.saveSong(song);
        }

        songAudioInput._draggedFile = null;
        songAudioInput._metaPhotoUrl = null;
        songAudioInput._metaPhotoBlob = null;

        songModal.classList.remove('active');
        renderSongList();
    });


    // ID3 Reader
    function readMP3Metadata(file) {
        return new Promise((resolve) => {
            if (typeof jsmediatags === 'undefined') { resolve({}); return; }
            jsmediatags.read(file, {
                onSuccess: (tag) => {
                    const tags = tag.tags;
                    const result = {};
                    if (tags.title) result.title = tags.title;
                    if (tags.artist) result.artist = tags.artist;
                    if (tags.lyrics) result.lyrics = tags.lyrics;
                    else if (tags.USLT) result.lyrics = (typeof tags.USLT === 'string') ? tags.USLT : (tags.USLT.data?.lyrics || '');

                    if (tags.picture) {
                        const pic = tags.picture;
                        const blob = new Blob([new Uint8Array(pic.data)], { type: pic.format });
                        result.photoUrl = URL.createObjectURL(blob);
                        result.photoBlob = blob;
                    }
                    resolve(result);
                },
                onError: () => resolve({})
            });
        });
    }

    // Helpers
    function fmt(t) {
        if (isNaN(t) || t < 0) return '0:00';
        return `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
    }
    function esc(str) {
        if (!str) return '';
        return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }


    // ============================================================
    // BOOT UP / INIT
    // ============================================================
    (async function initApp() {
        audioPlayer.volume = parseFloat(volumeSlider.value);

        if (window.location.protocol === 'file:') {
            console.warn("PERINGATAN: Fitur Database Playlist & Lagu Lokal tidak menyala penuh di mode local file://. Gunakan VSCode Live Server (http://127.0.0.1:5500/) agar memori tidak hilang saat direfresh.");
        }

        try {
            await dbHelper.init();

            const savedSongs = await dbHelper.getAllSongs();
            if (savedSongs && savedSongs.length > 0) {
                allSongs = savedSongs.map(s => {
                    const audFile = s.fileData ? new File([s.fileData], s.fileName || 'audio.mp3', { type: s.fileData.type }) : s.file;
                    return {
                        ...s,
                        file: audFile,
                        url: audFile ? URL.createObjectURL(audFile) : '',
                        photo: s.photoBlob ? URL.createObjectURL(s.photoBlob) : null
                    };
                });
            }

            const savedPlaylists = await dbHelper.getAllPlaylists();
            playlists = (savedPlaylists || []).map(p => ({
                ...p,
                photoUrl: p.photoBlob ? URL.createObjectURL(p.photoBlob) : null
            }));

        } catch (e) {
            console.error("Gagal inisialisasi lokal DB", e);
        }

        // Mini player art click -> Open Lyrics
        miniArt.style.cursor = 'pointer';
        miniArt.addEventListener('click', (e) => {
            e.stopPropagation();
            if (currentIndex >= 0 && activeSongList[currentIndex]) {
                lyricsFullscreen.classList.add('active');
                buildLyricsPanel(activeSongList[currentIndex], true);
            }
        });

        renderLibraryPlaylistsList();
        loadPlaylist(null); // Load Semua Lagu initially
    })();
});