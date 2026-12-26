(function () {
            const STORAGE_KEY = 'bloczek_wynikow_v1';
            const ROUNDS_COUNT = 15;
            const translations = {
                pl: {
                    documentTitle: 'Bloczek do liczenia punktów',
                    appTitle: 'Bloczek wyników',
                    appDescription: 'Zapisuj punkty w 15 rundach • Automatyczne sumowanie',
                    clearScores: 'Wyczyść wyniki',
                    resetAll: 'Resetuj wszystko',
                    languageSelector: 'Wybór języka',
                    playerNameLabel: 'Imię gracza',
                    playerNamePlaceholder: 'Wpisz imię gracza...',
                    addPlayer: 'Dodaj gracza',
                    playersInGame: 'Gracze w rozgrywce',
                    emptyTitle: 'Brak graczy na liście',
                    emptyDescription: 'Dodaj gracza powyżej, aby rozpocząć zapisywanie punktów.',
                    playerColumn: 'Gracz',
                    sumColumn: 'Suma',
                    footerNote: 'Wyniki zapisują się automatycznie w przeglądarce • Obsługuje liczby całkowite, ujemne oraz dziesiętne.',
                    confirmation: 'Potwierdzenie',
                    cancel: 'Anuluj',
                    confirm: 'Potwierdź',
                    emptyPlayersHint: 'Dodaj gracza powyżej, aby rozpocząć',
                    genericPlayer: 'Gracz',
                    removePlayerTitle: 'Usuń gracza {name}',
                    roundLabel: '{name}, runda {round}',
                    leaderTie: 'Remis lidera: ',
                    leader: 'Lider: ',
                    pointsSuffix: 'pkt',
                    clearConfirmTitle: 'Wyczyścić wszystkie wyniki?',
                    clearConfirmMessage: 'Wszystkie wpisane liczby zostaną usunięte, ale lista graczy pozostanie bez zmian.',
                    resetConfirmTitle: 'Zresetować wszystko?',
                    resetConfirmMessage: 'Spowoduje to usunięcie zarówno wszystkich wyników, jak i całej listy graczy.'
                },
                en: {
                    documentTitle: 'Scoreboard',
                    appTitle: 'Scoreboard',
                    appDescription: 'Track scores across 15 rounds • Automatic totals',
                    clearScores: 'Clear scores',
                    resetAll: 'Reset everything',
                    languageSelector: 'Language selection',
                    playerNameLabel: 'Player name',
                    playerNamePlaceholder: 'Enter a player name...',
                    addPlayer: 'Add player',
                    playersInGame: 'Players in game',
                    emptyTitle: 'No players on the list',
                    emptyDescription: 'Add a player above to start keeping score.',
                    playerColumn: 'Player',
                    sumColumn: 'Total',
                    footerNote: 'Scores are saved automatically in your browser • Whole, negative, and decimal numbers are supported.',
                    confirmation: 'Confirmation',
                    cancel: 'Cancel',
                    confirm: 'Confirm',
                    emptyPlayersHint: 'Add a player above to get started',
                    genericPlayer: 'Player',
                    removePlayerTitle: 'Remove player {name}',
                    roundLabel: '{name}, round {round}',
                    leaderTie: 'Tie for the lead: ',
                    leader: 'Leader: ',
                    pointsSuffix: 'pts',
                    clearConfirmTitle: 'Clear all scores?',
                    clearConfirmMessage: 'All entered scores will be deleted, but the player list will remain.',
                    resetConfirmTitle: 'Reset everything?',
                    resetConfirmMessage: 'This will delete all scores and the entire player list.'
                }
            };
            let currentLanguage = 'pl';
            const languageButtons = document.querySelectorAll('.language-button');

            function translate(key, values = {}) {
                return translations[currentLanguage][key].replace(/\{(\w+)\}/g, (_, name) => values[name]);
            }

            function applyLanguage(language) {
                currentLanguage = language;
                document.documentElement.lang = language;
                document.querySelectorAll('[data-i18n]').forEach(element => {
                    element.textContent = translate(element.dataset.i18n);
                });
                document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
                    element.placeholder = translate(element.dataset.i18nPlaceholder);
                });
                document.querySelectorAll('[data-i18n-aria-label]').forEach(element => {
                    element.setAttribute('aria-label', translate(element.dataset.i18nAriaLabel));
                });
                languageButtons.forEach(button => {
                    const isActive = button.dataset.language === language;
                    button.setAttribute('aria-pressed', String(isActive));
                });
            }


            // Stan aplikacji
            let state = {
                players: [] // { id: string, name: string, scores: string[] (15 elementów) }
            };


            // Elementy DOM
            const playerNameInput = document.getElementById('playerNameInput');
            const addPlayerBtn = document.getElementById('addPlayerBtn');
            const playersChipsContainer = document.getElementById('playersChipsContainer');
            const playerCountEl = document.getElementById('playerCount');
            const leaderBadgeTop = document.getElementById('leaderBadgeTop');
            const scoreTableBody = document.getElementById('scoreTableBody');
            const tableWrapper = document.getElementById('tableWrapper');
            const emptyState = document.getElementById('emptyState');
            const clearScoresBtn = document.getElementById('clearScoresBtn');
            const resetAllBtn = document.getElementById('resetAllBtn');


            // Elementy modala
            const confirmModal = document.getElementById('confirmModal');
            const modalTitle = document.getElementById('modalTitle');
            const modalMessage = document.getElementById('modalMessage');
            const modalCancelBtn = document.getElementById('modalCancelBtn');
            const modalConfirmBtn = document.getElementById('modalConfirmBtn');
            let pendingConfirmAction = null;


            // Funkcja pomocnicza do generowania ID
            function generateId() {
                return 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
            }


            // Odczyt z localStorage
            function loadState() {
                try {
                    const saved = localStorage.getItem(STORAGE_KEY);
                    if (saved) {
                        const parsed = JSON.parse(saved);
                        if (parsed && Array.isArray(parsed.players)) {
                            state.players = parsed.players.map(p => ({
                                id: p.id || generateId(),
                                name: String(p.name || translate('genericPlayer')),
                                scores: Array.isArray(p.scores)
                                    ? Array.from({ length: ROUNDS_COUNT }, (_, i) => (p.scores[i] !== undefined ? String(p.scores[i]) : ''))
                                    : Array(ROUNDS_COUNT).fill('')
                            }));
                            return;
                        }
                    }
                } catch (e) {
                    console.warn('Nie udało się odczytać stanu z localStorage:', e);
                }


                // Przykładowi gracze na start przy pierwszym uruchomieniu
                state.players = [
                    { id: generateId(), name: 'Anna', scores: Array(ROUNDS_COUNT).fill('') },
                    { id: generateId(), name: 'Bartek', scores: Array(ROUNDS_COUNT).fill('') },
                    { id: generateId(), name: 'Kasia', scores: Array(ROUNDS_COUNT).fill('') }
                ];
                saveState();
            }


            // Zapis do localStorage
            function saveState() {
                try {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
                } catch (e) {
                    console.warn('Nie udało się zapisać stanu w localStorage:', e);
                }
            }


            // Obliczanie sumy dla gracza
            function calculatePlayerSum(player) {
                let sum = 0;
                let hasAnyScore = false;
                for (let i = 0; i < ROUNDS_COUNT; i++) {
                    const raw = player.scores[i];
                    if (raw !== '' && raw !== null && raw !== undefined) {
                        const normalized = String(raw).replace(',', '.');
                        const num = parseFloat(normalized);
                        if (!isNaN(num)) {
                            sum += num;
                            hasAnyScore = true;
                        }
                    }
                }
                // Zaokrąglenie eliminujące błędy zmiennoprzecinkowe (np. 0.1 + 0.2)
                sum = Math.round(sum * 10000) / 10000;
                return { sum, hasAnyScore };
            }


            // Formatowanie wyświetlanej sumy
            function formatSum(val) {
                const value = val.toString();
                return Number.isInteger(val) || currentLanguage === 'en'
                    ? value
                    : value.replace('.', ',');
            }


            // Aktualizacja podświetlenia lidera i sum bez przebudowywania całej tabeli (zachowuje fokus w inpucie)
            function updateTotalsAndLeader() {
                let maxScore = -Infinity;
                let anyScoreEntered = false;
                const playerTotals = state.players.map(p => {
                    const res = calculatePlayerSum(p);
                    if (res.hasAnyScore) {
                        anyScoreEntered = true;
                        if (res.sum > maxScore) maxScore = res.sum;
                    }
                    return { id: p.id, name: p.name, ...res };
                });


                const leaders = anyScoreEntered
                    ? playerTotals.filter(t => t.hasAnyScore && t.sum === maxScore)
                    : [];


                // Aktualizacja badge'a lidera nad tabelą
                if (leaders.length > 0 && state.players.length > 1) {
                    const names = leaders.map(l => l.name).join(', ');
                    const leaderText = leaders.length > 1 ? translate('leaderTie') : translate('leader');
                    leaderBadgeTop.textContent = `${leaderText}${names} (${formatSum(maxScore)} ${translate('pointsSuffix')})`;
                    leaderBadgeTop.classList.remove('hidden');
                } else {
                    leaderBadgeTop.classList.add('hidden');
                }


                // Aktualizacja komórek z sumą i klasy lidera w wierszach
                playerTotals.forEach(t => {
                    const row = scoreTableBody.querySelector(`tr[data-player-id="${t.id}"]`);
                    const sumCell = scoreTableBody.querySelector(`td[data-sum-for="${t.id}"]`);
                    const isLeader = anyScoreEntered && state.players.length > 1 && t.hasAnyScore && t.sum === maxScore;


                    if (sumCell) {
                        sumCell.textContent = formatSum(t.sum);
                        if (isLeader) {
                            sumCell.classList.add('text-amber-700', 'font-extrabold');
                            sumCell.classList.remove('text-slate-900', 'font-bold');
                        } else {
                            sumCell.classList.remove('text-amber-700', 'font-extrabold');
                            sumCell.classList.add('text-slate-900', 'font-bold');
                        }
                    }


                    if (row) {
                        if (isLeader) {
                            row.classList.add('leader-row');
                        } else {
                            row.classList.remove('leader-row');
                        }
                    }
                });
            }


            // Renderowanie listy graczy i głównej tabeli
            function render() {
                playerCountEl.textContent = state.players.length;


                // Renderowanie tagów z imionami graczy
                playersChipsContainer.innerHTML = '';
                if (state.players.length === 0) {
                    const hint = document.createElement('span');
                    hint.className = 'text-sm text-slate-400 italic';
                    hint.textContent = translate('emptyPlayersHint');
                    playersChipsContainer.appendChild(hint);
                } else {
                    state.players.forEach(player => {
                        const chip = document.createElement('div');
                        chip.className = 'inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200/80 border border-slate-300 text-slate-800 px-3 py-1.5 rounded-full text-sm font-medium transition';


                        const nameSpan = document.createElement('span');
                        nameSpan.textContent = player.name;


                        const removeBtn = document.createElement('button');
                        removeBtn.type = 'button';
                        removeBtn.title = translate('removePlayerTitle', { name: player.name });
                        removeBtn.className = 'text-slate-400 hover:text-rose-600 focus:outline-none cursor-pointer transition rounded-full p-0.5';
                        removeBtn.innerHTML = `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>`;
                        removeBtn.addEventListener('click', () => removePlayer(player.id));


                        chip.appendChild(nameSpan);
                        chip.appendChild(removeBtn);
                        playersChipsContainer.appendChild(chip);
                    });
                }


                // Pokaż pusty stan lub tabelę
                if (state.players.length === 0) {
                    emptyState.classList.remove('hidden');
                    tableWrapper.classList.add('hidden');
                    leaderBadgeTop.classList.add('hidden');
                    return;
                } else {
                    emptyState.classList.add('hidden');
                    tableWrapper.classList.remove('hidden');
                }


                // Renderowanie wierszy tabeli
                scoreTableBody.innerHTML = '';
                state.players.forEach(player => {
                    const tr = document.createElement('tr');
                    tr.className = 'notepad-row transition-colors';
                    tr.setAttribute('data-player-id', player.id);


                    // Pierwsza kolumna: Imię gracza (przyklejona po lewej)
                    const nameTd = document.createElement('td');
                    nameTd.className = 'sticky-col-left py-2.5 px-4 font-semibold text-slate-900 border-r-2 border-slate-500 whitespace-nowrap overflow-hidden text-ellipsis max-w-[190px]';
                    nameTd.textContent = player.name;
                    nameTd.title = player.name;
                    tr.appendChild(nameTd);


                    // 15 kolumn z polami liczbowymi
                    for (let i = 0; i < ROUNDS_COUNT; i++) {
                        const td = document.createElement('td');
                        td.className = 'p-0 border-r border-slate-400/70';


                        const input = document.createElement('input');
                        input.type = 'number';
                        input.step = 'any';
                        input.inputMode = 'decimal';
                        input.value = player.scores[i];
                        input.placeholder = '–';
                        input.setAttribute('aria-label', translate('roundLabel', { name: player.name, round: i + 1 }));
                        input.className = 'w-full h-11 px-1.5 text-center bg-transparent text-slate-900 font-medium placeholder:text-slate-400/60 focus:outline-none focus:bg-sky-50 focus:ring-2 focus:ring-inset focus:ring-slate-700 transition';


                        input.addEventListener('input', (e) => {
                            player.scores[i] = e.target.value;
                            saveState();
                            updateTotalsAndLeader();
                        });


                        td.appendChild(input);
                        tr.appendChild(td);
                    }


                    // Ostatnia kolumna: Suma (przyklejona po prawej)
                    const sumTd = document.createElement('td');
                    sumTd.setAttribute('data-sum-for', player.id);
                    sumTd.className = 'sticky-col-right py-2.5 px-4 text-center text-base font-bold text-slate-900 border-l-2 border-slate-500';
                    sumTd.textContent = '0';
                    tr.appendChild(sumTd);


                    scoreTableBody.appendChild(tr);
                });


                updateTotalsAndLeader();
            }


            // Dodawanie nowego gracza
            function addPlayer() {
                const name = playerNameInput.value.trim();
                if (!name) {
                    playerNameInput.focus();
                    return;
                }


                state.players.push({
                    id: generateId(),
                    name: name,
                    scores: Array(ROUNDS_COUNT).fill('')
                });


                playerNameInput.value = '';
                saveState();
                render();
                playerNameInput.focus();
            }


            // Usuwanie pojedynczego gracza
            function removePlayer(playerId) {
                state.players = state.players.filter(p => p.id !== playerId);
                saveState();
                render();
            }


            // Modal potwierdzenia
            function openConfirmModal(title, message, onConfirm) {
                modalTitle.textContent = title;
                modalMessage.textContent = message;
                pendingConfirmAction = onConfirm;
                confirmModal.classList.remove('hidden');
            }


            function closeConfirmModal() {
                confirmModal.classList.add('hidden');
                pendingConfirmAction = null;
            }


            // Zdarzenia
            addPlayerBtn.addEventListener('click', addPlayer);
            playerNameInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    addPlayer();
                }
            });


            clearScoresBtn.addEventListener('click', () => {
                if (state.players.length === 0) return;
                openConfirmModal(
                    translate('clearConfirmTitle'),
                    translate('clearConfirmMessage'),
                    () => {
                        state.players.forEach(p => {
                            p.scores = Array(ROUNDS_COUNT).fill('');
                        });
                        saveState();
                        render();
                    }
                );
            });


            resetAllBtn.addEventListener('click', () => {
                if (state.players.length === 0) return;
                openConfirmModal(
                    translate('resetConfirmTitle'),
                    translate('resetConfirmMessage'),
                    () => {
                        state.players = [];
                        saveState();
                        render();
                    }
                );
            });


            modalCancelBtn.addEventListener('click', closeConfirmModal);
            modalConfirmBtn.addEventListener('click', () => {
                if (pendingConfirmAction) pendingConfirmAction();
                closeConfirmModal();
            });
            confirmModal.addEventListener('click', (e) => {
                if (e.target === confirmModal) closeConfirmModal();
            });

            languageButtons.forEach(button => {
                button.addEventListener('click', () => {
                    const language = button.dataset.language;
                    if (language !== currentLanguage) {
                        applyLanguage(language);
                        render();
                    }
                });
            });


            // Start aplikacji
            loadState();
            applyLanguage(currentLanguage);
            render();
        })();
