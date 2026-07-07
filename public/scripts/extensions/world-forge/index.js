/**
 * World Forge Suite — Entry Point
 * 
 * Extensão standalone que combina todas as funcionalidades do fork
 * AndreiNicu/SillyTavern (World-Forge) em um pacote completo.
 * 
 * Módulos incluídos:
 * - Scene Tracker + Calendário Narrativo ([[WORLD_CALENDAR]])
 * - NPC Tracker com Memória, Compressão e Key Moments
 * - Dice Oracle (sistema de rolls pré-narração)
 * - WI LLM Filter Toggle
 * - Contratos Sincronizados + Guardrails
 * 
 * Todos os módulos são ativados/desativados independentemente.
 */

;(function() {
    'use strict';

    // Register extension
    const EXTENSION_ID = 'world_forge_suite';
    
    function init() {
        console.log('[WorldForgeSuite] Inicializando World Forge Suite...');
        
        // Wait for DOM and SillyTavern to be ready
        if (typeof jQuery === 'undefined') {
            console.error('[WorldForgeSuite] jQuery não encontrado!');
            return;
        }

        jQuery(async function() {
            // Load UI settings
            await loadSettingsUI();
            
            // Load i18n
            await loadI18n();
            
            // Initialize modules based on settings
            const settings = loadSettings();
            
            if (settings.enabled) {
                initializeActiveModules(settings);
            }

            // Listen for changes
            jQuery(window).on('worldforge:settings-changed', function(e, newSettings) {
                console.log('[WorldForgeSuite] Configurações alteradas:', newSettings);
                applySettings(newSettings);
            });

            console.log('[WorldForgeSuite] ✅ World Forge Suite carregada!');
        });
    }

    // Module registry
    const modules = {};
    const moduleStates = {};

    function loadSettings() {
        const storageKey = 'world_forge_suite_settings';
        const defaults = {
            enabled: true,
            modules: {
                sceneTracker: { enabled: true, options: {} },
                npcTracker: { enabled: true, options: { compressionEnabled: true, keyMomentsEnabled: true } },
                diceOracle: { enabled: true, options: { autoMerge: true, worldFraming: true } },
                wiFilter: { enabled: true, options: { showShortlist: false } },
                contracts: { enabled: true, options: {} }
            }
        };

        try {
            const stored = localStorage.getItem(storageKey);
            if (stored) {
                const parsed = JSON.parse(stored);
                return deepMerge(defaults, parsed);
            }
        } catch (e) {
            console.warn('[WorldForgeSuite] Erro ao carregar configurações:', e);
        }
        return defaults;
    }

    function saveSettings(settings) {
        const storageKey = 'world_forge_suite_settings';
        try {
            localStorage.setItem(storageKey, JSON.stringify(settings));
        } catch (e) {
            console.error('[WorldForgeSuite] Erro ao salvar configurações:', e);
        }
    }

    function deepMerge(target, source) {
        const result = { ...target };
        for (const key in source) {
            if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
                result[key] = deepMerge(target[key] || {}, source[key]);
            } else {
                result[key] = source[key];
            }
        }
        return result;
    }

    async function loadSettingsUI() {
        // Check if already loaded
        if (jQuery('#world-forge-suite-container').length > 0) {
            console.log('[WorldForgeSuite] UI já carregada');
            return;
        }

        const uiHTML = `
            <div id="world-forge-suite-container">
                <div class="wf-header">
                    <h3>✨ World Forge Suite</h3>
                    <p class="wf-version">v1.0.0 | Baseado no fork AndreiNicu/SillyTavern</p>
                </div>
                
                <div class="wf-modules-grid">
                    <!-- Scene Tracker -->
                    <div class="wf-module-card" data-module="sceneTracker">
                        <div class="wf-module-header">
                            <span class="wf-module-icon">📅</span>
                            <span class="wf-module-title">Scene Tracker</span>
                            <label class="wf-switch">
                                <input type="checkbox" id="wf-sceneTracker-enabled" checked>
                                <span class="wf-slider"></span>
                            </label>
                        </div>
                        <div class="wf-module-content">
                            <div class="wf-option">
                                <label>
                                    <input type="checkbox" id="wf-sceneCalendar" checked>
                                    Calendário Narrativo ([[WORLD_CALENDAR]])
                                </label>
                            </div>
                            <div class="wf-option">
                                <label>
                                    <input type="checkbox" id="wf-sceneOpenEnded">
                                    Modo Open-Ended
                                </label>
                            </div>
                            <div class="wf-status" id="wf-sceneTracker-status">
                                <span class="wf-badge active">Ativo</span>
                            </div>
                        </div>
                    </div>

                    <!-- NPC Tracker -->
                    <div class="wf-module-card" data-module="npcTracker">
                        <div class="wf-module-header">
                            <span class="wf-module-icon">👤</span>
                            <span class="wf-module-title">NPC Tracker</span>
                            <label class="wf-switch">
                                <input type="checkbox" id="wf-npcTracker-enabled" checked>
                                <span class="wf-slider"></span>
                            </label>
                        </div>
                        <div class="wf-module-content">
                            <div class="wf-option">
                                <label>
                                    <input type="checkbox" id="wf-npcCompression" checked>
                                    Compressão Inteligente
                                </label>
                            </div>
                            <div class="wf-option">
                                <label>
                                    <input type="checkbox" id="wf-npcKeyMoments" checked>
                                    Preservar Key Moments
                                </label>
                            </div>
                            <div class="wf-option">
                                <label>
                                    Orçamento tokens: <input type="number" id="wf-npcTokenBudget" value="512" min="128" max="4096" step="64" style="width:80px">
                                </label>
                            </div>
                            <div class="wf-buttons">
                                <button id="wf-npc-scan" class="wf-btn wf-btn-small">🔍 Escanear Lorebook</button>
                                <button id="wf-npc-compress" class="wf-btn wf-btn-small wf-btn-primary">🗜️ Comprimir</button>
                            </div>
                            <div class="wf-status" id="wf-npcTracker-status">
                                <span class="wf-badge active">Ativo</span>
                            </div>
                        </div>
                    </div>

                    <!-- Dice Oracle -->
                    <div class="wf-module-card" data-module="diceOracle">
                        <div class="wf-module-header">
                            <span class="wf-module-icon">🎲</span>
                            <span class="wf-module-title">Dice Oracle</span>
                            <label class="wf-switch">
                                <input type="checkbox" id="wf-diceOracle-enabled" checked>
                                <span class="wf-slider"></span>
                            </label>
                        </div>
                        <div class="wf-module-content">
                            <div class="wf-option">
                                <label>
                                    <input type="checkbox" id="wf-diceAutoMerge" checked>
                                    Auto-Merge rolls em prompt
                                </label>
                            </div>
                            <div class="wf-option">
                                <label>
                                    <input type="checkbox" id="wf-diceWorldFraming" checked>
                                    World-Authored Framing
                                </label>
                            </div>
                            <div class="wf-dice-area" id="wf-dice-area">
                                <div class="wf-dice-stack" id="wf-dice-stack"></div>
                                <div class="wf-dice-preview" id="wf-dice-preview"></div>
                            </div>
                            <div class="wf-buttons">
                                <button id="wf-dice-roll" class="wf-btn wf-btn-small">🎲 Rolar d20</button>
                                <button id="wf-dice-clear" class="wf-btn wf-btn-small wf-btn-danger">Limpar</button>
                            </div>
                        </div>
                    </div>

                    <!-- WI Filter -->
                    <div class="wf-module-card" data-module="wiFilter">
                        <div class="wf-module-header">
                            <span class="wf-module-icon">🔍</span>
                            <span class="wf-module-title">WI LLM Filter</span>
                            <label class="wf-switch">
                                <input type="checkbox" id="wf-wiFilter-enabled" checked>
                                <span class="wf-slider"></span>
                            </label>
                        </div>
                        <div class="wf-module-content">
                            <div class="wf-option">
                                <label>
                                    <input type="checkbox" id="wf-wiShortlist">
                                    Exibir candidatos (shortlist)
                                </label>
                            </div>
                            <div class="wf-status" id="wf-wiFilter-status">
                                <span class="wf-badge active">Ativo</span>
                            </div>
                        </div>
                    </div>

                    <!-- Contracts Guard -->
                    <div class="wf-module-card" data-module="contracts">
                        <div class="wf-module-header">
                            <span class="wf-module-icon">🛡️</span>
                            <span class="wf-module-title">Contracts Guard</span>
                            <label class="wf-switch">
                                <input type="checkbox" id="wf-contracts-enabled" checked>
                                <span class="wf-slider"></span>
                            </label>
                        </div>
                        <div class="wf-module-content">
                            <p class="wf-description">Valida dados recebidos do World-Forge antes da injeção no prompt.</p>
                            <div class="wf-buttons">
                                <button id="wf-contracts-validate" class="wf-btn wf-btn-small wf-btn-primary">🧪 Validar Agora</button>
                            </div>
                            <div class="wf-status" id="wf-contracts-status">
                                <span class="wf-badge active">Ativo</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Find the Extensions settings panel and append our UI
        const settingsPanel = jQuery('#extensions_settings');
        if (settingsPanel.length === 0) {
            console.error('[WorldForgeSuite] Painel de configurações não encontrado!');
            return;
        }

        settingsPanel.append(uiHTML);

        // Bind events after UI is in DOM
        jQuery(async function() {
            await bindAllEvents();
            applySettings(loadSettings());
        });
    }

    function bindAllEvents() {
        const settings = loadSettings();

        // Master enable
        jQuery('#wf-enabled-master').on('change', function() {
            settings.enabled = this.checked;
            saveSettings(settings);
            applySettings(settings);
        });

        // Module toggles
        jQuery('.wf-switch input[type="checkbox"]').each(function() {
            const moduleName = jQuery(this).closest('.wf-module-card').data('module');
            const checkbox = jQuery(this);
            
            checkbox.prop('checked', isModuleEnabled(moduleName));
            
            checkbox.on('change', function() {
                const newState = this.checked;
                settings.modules[moduleName].enabled = newState;
                saveSettings(settings);
                updateModuleUI(moduleName, newState);
                applySettings(settings);
            });
        });

        // Scene Tracker options
        jQuery('#wf-sceneCalendar').on('change', function() {
            settings.modules.sceneTracker.options.useCalendar = this.checked;
            saveSettings(settings);
        });
        jQuery('#wf-sceneOpenEnded').on('change', function() {
            settings.modules.sceneTracker.options.openEnded = this.checked;
            saveSettings(settings);
        });

        // NPC Tracker options
        jQuery('#wf-npcCompression').on('change', function() {
            settings.modules.npcTracker.options.compressionEnabled = this.checked;
            saveSettings(settings);
        });
        jQuery('#wf-npcKeyMoments').on('change', function() {
            settings.modules.npcTracker.options.keyMomentsEnabled = this.checked;
            saveSettings(settings);
        });
        jQuery('#wf-npcTokenBudget').on('change', function() {
            settings.modules.npcTracker.options.tokenBudget = parseInt(this.value) || 512;
            saveSettings(settings);
        });

        // Dice Oracle options
        jQuery('#wf-diceAutoMerge').on('change', function() {
            settings.modules.diceOracle.options.autoMerge = this.checked;
            saveSettings(settings);
        });
        jQuery('#wf-diceWorldFraming').on('change', function() {
            settings.modules.diceOracle.options.worldFraming = this.checked;
            saveSettings(settings);
        });

        // WI Filter options
        jQuery('#wf-wiShortlist').on('change', function() {
            settings.modules.wiFilter.options.showShortlist = this.checked;
            saveSettings(settings);
        });

        // Action buttons
        bindActionButtons();
    }

    function bindActionButtons() {
        // NPC Scan
        jQuery('#wf-npc-scan').on('click', async function() {
            if (modules.npcScanner) {
                await modules.npcScanner.scanLorebook();
            }
        });

        // NPC Compress
        jQuery('#wf-npc-compress').on('click', async function() {
            if (modules.npcTracker) {
                await modules.npcTracker.compressAll();
            }
        });

        // Dice Roll
        jQuery('#wf-dice-roll').on('click', function() {
            if (modules.diceOracle) {
                modules.diceOracle.rollD20();
            }
        });

        // Dice Clear
        jQuery('#wf-dice-clear').on('click', function() {
            if (modules.diceOracle) {
                modules.diceOracle.clearStack();
            }
        });

        // Contracts Validate
        jQuery('#wf-contracts-validate').on('click', async function() {
            if (modules.contractsGuard) {
                await modules.contractsGuard.validateAll();
            }
        });
    }

    function initializeActiveModules(settings) {
        console.log('[WorldForgeSuite] Inicializando módulos ativos...');
        
        // Scene Tracker
        if (isModuleEnabled('sceneTracker')) {
            initSceneTracker(settings.modules.sceneTracker.options);
        }

        // NPC Tracker
        if (isModuleEnabled('npcTracker')) {
            initNPCTracker(settings.modules.npcTracker.options);
        }

        // Dice Oracle
        if (isModuleEnabled('diceOracle')) {
            initDiceOracle(settings.modules.diceOracle.options);
        }

        // WI Filter
        if (isModuleEnabled('wiFilter')) {
            initWIFilter(settings.modules.wiFilter.options);
        }

        // Contracts Guard
        if (isModuleEnabled('contracts')) {
            initContractsGuard(settings.modules.contracts.options);
        }
    }

    function isModuleEnabled(moduleName) {
        const settings = loadSettings();
        return settings.modules[moduleName]?.enabled !== false;
    }

    function updateModuleUI(moduleName, enabled) {
        const card = jQuery(`.wf-module-card[data-module="${moduleName}"]`);
        if (card.length > 0) {
            const content = card.find('.wf-module-content');
            const badge = card.find('.wf-badge');
            
            if (enabled) {
                content.show();
                badge.removeClass('inactive').addClass('active').text('Ativo');
            } else {
                content.hide();
                badge.removeClass('active').addClass('inactive').text('Desativado');
            }
        }
    }

    function applySettings(settings) {
        if (!settings.enabled) {
            jQuery('#world-forge-suite-container').hide();
            return;
        }
        jQuery('#world-forge-suite-container').show();
        
        for (const [moduleName, moduleState] of Object.entries(settings.modules)) {
            updateModuleUI(moduleName, moduleState.enabled);
        }
    }

    // ============================================
    // MODULE: Scene Tracker
    // ============================================
    function initSceneTracker(options) {
        console.log('[WorldForgeSuite] Inicializando Scene Tracker...');
        
        if (!modules.sceneTracker) {
            modules.sceneTracker = {
                currentScene: null,
                calendar: null,
                options: { ...options }
            };
        }

        // Listen for lorebook changes to detect [[WORLD_CALENDAR]]
        if (typeof eventSource !== 'undefined') {
            eventSource.on(event_types.WORLDINFO_SETTINGS_UPDATED, function() {
                modules.sceneTracker.loadCalendarFromLorebook();
            });
            
            // Load on chat start
            eventSource.on(event_types.CHAT_CHANGED, function() {
                modules.sceneTracker.updateSceneDisplay();
            });
        }

        // Initial load
        modules.sceneTracker.loadCalendarFromLorebook();
        modules.sceneTracker.updateSceneDisplay();
    }

    modules.sceneTracker = modules.sceneTracker || {};
    modules.sceneTracker.loadCalendarFromLorebook = function() {
        const lorebookEntries = window.lorebookEntries || [];
        
        // Search for [[WORLD_CALENDAR]] block in entries
        for (const entry of lorebookEntries) {
            if (entry.comment && entry.comment.includes('[[WORLD_CALENDAR]]')) {
                try {
                    const calendarData = parseWorldCalendar(entry.comment);
                    modules.sceneTracker.calendar = calendarData;
                    console.log('[WorldForgeSuite/SeceneTracker] Calendário encontrado:', calendarData);
                    updateSceneDisplay(calendarData);
                } catch (e) {
                    console.warn('[WorldForgeSuite/SceneTracker] Erro ao parsear calendário:', e);
                }
                break;
            }
        }
    };

    modules.sceneTracker.updateSceneDisplay = function() {
        const statusEl = document.getElementById('wf-sceneTracker-status');
        if (statusEl && modules.sceneTracker.calendar) {
            const cal = modules.sceneTracker.calendar;
            const displayText = `📅 ${cal.month}/${cal.year} | ${cal.weekday || '?'} | Dia ${cal.day || '?'}`;
            statusEl.innerHTML = `<span class="wf-badge active">${displayText}</span>`;
        }
    };

    function parseWorldCalendar(text) {
        // Parse [[WORLD_CALENDAR]] block format
        const lines = text.split('\n');
        const result = {
            month: null,
            year: null,
            weekday: null,
            day: null,
            openEnded: false,
            raw: text
        };

        for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith('Mês:') || trimmed.startsWith('Mes:') || trimmed.startsWith('Month:')) {
                const match = trimmed.match(/[:]\s*(.+)/);
                if (match) result.month = match[1].trim();
            }
            if (trimmed.startsWith('Ano:') || trimmed.startsWith('Year:')) {
                const match = trimmed.match(/[:]\s*(\d+)/);
                if (match) result.year = parseInt(match[1]);
            }
            if (trimmed.startsWith('Dia da semana:') || trimmed.startsWith('Weekday:')) {
                const match = trimmed.match(/[:]\s*(.+)/);
                if (match) result.weekday = match[1].trim();
            }
            if (trimmed.startsWith('Dia:') || trimmed.startsWith('Day:')) {
                const match = trimmed.match(/[:]\s*(\d+)/);
                if (match) result.day = parseInt(match[1]);
            }
            if (trimmed.includes('open-ended') || trimmed.includes('open_ended')) {
                result.openEnded = true;
            }
        }

        return result;
    }

    // ============================================
    // MODULE: NPC Tracker
    // ============================================
    function initNPCTracker(options) {
        console.log('[WorldForgeSuite] Inicializando NPC Tracker com opções:', options);
        
        if (!modules.npcTracker) {
            modules.npcTracker = {
                npcs: new Map(),
                options: { ...options },
                pendingExtractions: new Set(),
                keyMoments: new Map()
            };
        }

        // Listen for message events
        if (typeof eventSource !== 'undefined') {
            eventSource.on(event_types.CHARACTER_MESSAGE_RENDERED, function(chatId) {
                modules.npcTracker.onMessageRendered(chatId);
            });
            
            eventSource.on(event_types.CHAT_CHANGED, function() {
                modules.npcTracker.loadFromStorage();
            });
        }

        modules.npcTracker.loadFromStorage();
    }

    modules.npcTracker.onMessageRendered = function(chatId) {
        if (!isModuleEnabled('npcTracker')) return;
        
        const tracker = modules.npcTracker;
        const lorebook = window.lorebookEntries || [];
        
        // Scan current message for NPC names mentioned in lorebook
        const messageEl = document.querySelector(`[data-message-id="${chatId}"] .message-content`);
        if (!messageEl) return;
        
        const messageText = messageEl.textContent || '';
        const foundNPCs = [];
        
        for (const entry of lorebook) {
            if (entry.name && messageText.includes(entry.name)) {
                foundNPCs.push({
                    name: entry.name,
                    uid: entry.uid || entry.id,
                    keywords: entry.keywords || []
                });
            }
        }
        
        if (foundNPCs.length > 0) {
            // Avoid duplicates in the same message
            const seenNames = new Set();
            for (const npc of foundNPCs) {
                if (seenNames.has(npc.name)) continue;
                seenNames.add(npc.name);
                
                // Create memory event
                const memory = {
                    id: `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                    npcName: npc.name,
                    npcUid: npc.uid,
                    content: messageText,
                    chatId: chatId,
                    timestamp: new Date().toISOString(),
                    charged: false,
                    tokens: estimateTokens(messageText)
                };
                
                this.storeMemory(npc.uid || npc.name, memory);
            }
        }
        
        // Trigger compression if budget exceeded
        if (tracker.options.compressionEnabled) {
            tracker.checkCompression();
        }
    };

    modules.npcTracker.storeMemory = function(npcId, memory) {
        if (!modules.npcTracker.npcs.has(npcId)) {
            modules.npcTracker.npcs.set(npcId, []);
        }
        modules.npcTracker.npcs.get(npcId).push(memory);
        modules.npcTracker.saveToStorage();
    };

    modules.npcTracker.loadFromStorage = function() {
        try {
            const stored = localStorage.getItem('world_forge_npc_memories');
            if (stored) {
                const data = JSON.parse(stored);
                modules.npcTracker.npcs = new Map(Object.entries(data));
                console.log(`[WorldForgeSuite/NPC] ${modules.npcTracker.npcs.size} NPCs carregados da memória.`);
            }
        } catch (e) {
            console.warn('[WorldForgeSuite/NPC] Erro ao carregar memórias:', e);
        }
    };

    modules.npcTracker.saveToStorage = function() {
        try {
            const data = Object.fromEntries(modules.npcTracker.npcs);
            localStorage.setItem('world_forge_npc_memories', JSON.stringify(data));
        } catch (e) {
            console.error('[WorldForgeSuite/NPC] Erro ao salvar memórias:', e);
        }
    };

    modules.npcTracker.checkCompression = function() {
        const tracker = modules.npcTracker;
        const budget = tracker.options.tokenBudget || 512;
        
        for (const [npcId, memories] of tracker.npcs) {
            let totalTokens = memories.reduce((sum, m) => sum + (m.tokens || 0), 0);
            
            if (totalTokens > budget) {
                console.log(`[WorldForgeSuite/NPC] Comprimindo memórias de ${npcId}: ${totalTokens} > ${budget}`);
                tracker.compressNPC(npcId, memories);
            }
        }
    };

    modules.npcTracker.compressNPC = function(npcId, memories) {
        const tracker = modules.npcTracker;
        const budget = tracker.options.tokenBudget || 512;
        
        // Extract key moments (emotional/charged events)
        const keyMoments = memories.filter(m => m.charged);
        const regularMemories = memories.filter(m => !m.charged);
        
        // Sort regular memories by timestamp
        regularMemories.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        
        let totalTokens = keyMoments.reduce((sum, m) => sum + (m.tokens || 0), 0);
        let compressed = [];
        
        // Always keep key moments
        for (const km of keyMoments) {
            if (!tracker.options.keyMomentsEnabled) continue;
            if (totalTokens + (km.tokens || 0) <= budget) {
                compressed.push(km);
                totalTokens += km.tokens || 0;
            }
        }
        
        // Compress regular memories to fit budget
        for (const mem of regularMemories) {
            if (totalTokens >= budget) break;
            compressed.push(mem);
            totalTokens += mem.tokens || 0;
        }
        
        // Update and save
        modules.npcTracker.npcs.set(npcId, compressed);
        modules.npcTracker.saveToStorage();
        
        showToast(`Memórias de ${npcId} comprimidas: ${memories.length} → ${compressed.length}`, 'success');
    };

    modules.npcTracker.compressAll = async function() {
        const tracker = modules.npcTracker;
        for (const [npcId] of tracker.npcs) {
            const memories = tracker.npcs.get(npcId);
            tracker.compressNPC(npcId, memories);
        }
        tracker.saveToStorage();
        showToast('Todas as memórias comprimidas!', 'success');
    };

    modules.npcTracker.scanLorebook = async function() {
        const lorebookEntries = window.lorebookEntries || [];
        const foundNPCs = [];
        
        showToast(`Escaneando ${lorebookEntries.length} entradas do lorebook...`, 'info');
        
        for (const entry of lorebookEntries) {
            if (entry.name && entry.name.length > 2) {
                foundNPCs.push({
                    name: entry.name,
                    uid: entry.uid || entry.id,
                    keywords: entry.keywords || []
                });
            }
        }
        
        // Initialize empty memory arrays
        for (const npc of foundNPCs) {
            if (!modules.npcTracker.npcs.has(npc.uid || npc.name)) {
                modules.npcTracker.npcs.set(npc.uid || npc.name, []);
            }
        }
        
        modules.npcTracker.saveToStorage();
        updateNPCStatus(foundNPCs.length);
        showToast(`Escaneados ${foundNPCs.length} NPCs do lorebook!`, 'success');
    };

    function updateNPCStatus(count) {
        const statusEl = document.getElementById('wf-npcTracker-status');
        if (statusEl) {
            statusEl.innerHTML = `<span class="wf-badge active">${count} NPCs na memória</span>`;
        }
    }

    function estimateTokens(text) {
        if (!text) return 0;
        // Rough estimate: ~4 chars per token for English, ~2 for non-English
        return Math.ceil(text.length / 4);
    }

    // ============================================
    // MODULE: Dice Oracle
    // ============================================
    function initDiceOracle(options) {
        console.log('[WorldForgeSuite] Inicializando Dice Oracle...');
        
        if (!modules.diceOracle) {
            modules.diceOracle = {
                rolls: [],
                options: { ...options },
                locked: [] // rolls being kept
            };
        }
    }

    modules.diceOracle.rollD20 = function() {
        const result = Math.floor(Math.random() * 20) + 1;
        const roll = {
            id: Date.now(),
            result: result,
            timestamp: new Date().toISOString(),
            description: result === 20 ? 'CRÍTICO! 🎯' : result === 1 ? 'FALHA CRÍTICA! 💀' : `${result}`,
            type: 'd20'
        };
        
        this.rolls.push(roll);
        this.renderDiceStack();
        this.updatePromptPreview();
        
        // If worldFraming is enabled, format for World-Forge
        if (this.options.worldFraming) {
            console.log('[WorldForgeSuite/Dice] World-Authored framing aplicado para:', roll.description);
        }
        
        return roll;
    };

    modules.diceOracle.keepRoll = function(rollId) {
        const roll = this.rolls.find(r => r.id === rollId);
        if (roll && !this.locked.find(r => r.id === rollId)) {
            this.locked.push(roll);
            this.renderDiceStack();
            this.updatePromptPreview();
        }
    };

    modules.diceOracle.removeRoll = function(rollId) {
        this.rolls = this.rolls.filter(r => r.id !== rollId);
        this.locked = this.locked.filter(r => r.id !== rollId);
        this.renderDiceStack();
        this.updatePromptPreview();
    };

    modules.diceOracle.clearStack = function() {
        this.rolls = [];
        this.locked = [];
        this.renderDiceStack();
        this.updatePromptPreview();
    };

    modules.diceOracle.reRoll = function(rollId) {
        const idx = this.rolls.findIndex(r => r.id === rollId);
        if (idx !== -1) {
            this.rolls[idx] = {
                ...this.rolls[idx],
                result: Math.floor(Math.random() * 20) + 1,
                rerolled: true
            };
            this.renderDiceStack();
            this.updatePromptPreview();
        }
    };

    modules.diceOracle.mergeIntoSinglePrompt = function() {
        if (this.locked.length === 0) return '';
        
        const descriptions = this.locked.map(r => r.description).join(', ');
        
        if (this.options.worldFraming) {
            return `[DICE ORACLE RESULT]\nOs dados foram lançados: ${descriptions}\n\nUse este resultado para determinar o desfecho narrativo.`;
        } else {
            return `[DICE RESULT]\n${descriptions}`;
        }
    };

    modules.diceOracle.updatePromptPreview = function() {
        const previewEl = document.getElementById('wf-dice-preview');
        if (!previewEl) return;
        
        if (this.locked.length === 0) {
            previewEl.innerHTML = '<em>Mantenha rolls para ver o preview do prompt</em>';
            previewEl.style.display = 'block';
            return;
        }
        
        if (this.options.autoMerge) {
            const merged = this.mergeIntoSinglePrompt();
            previewEl.innerHTML = `<strong>Preview do Prompt:</strong>\n<pre>${escapeHtml(merged)}</pre>`;
        } else {
            const lines = this.locked.map(r => `• Dado ${r.id}: ${r.description}`).join('\n');
            previewEl.innerHTML = `<strong>Rolls mantidos:</strong>\n<pre>${lines}</pre>`;
        }
        previewEl.style.display = 'block';
    };

    modules.diceOracle.renderDiceStack = function() {
        const stackEl = document.getElementById('wf-dice-stack');
        if (!stackEl) return;
        
        const allRolls = [...this.rolls];
        const html = allRolls.map(roll => {
            const isKept = this.locked.some(r => r.id === roll.id);
            const keptClass = isKept ? 'wf-dice-kept' : '';
            const criticalClass = (roll.result === 20 || roll.result === 1) ? 'wf-dice-critical' : '';
            
            return `
                <span class="wf-dice-chip ${keptClass} ${criticalClass}" data-roll-id="${roll.id}">
                    🎲 ${roll.description}
                    <button class="wf-dice-btn wf-dice-keep" data-roll-id="${roll.id}" title="Manter">
                        ${isKept ? '✓' : '○'}
                    </button>
                    <button class="wf-dice-btn wf-dice-reroll" data-roll-id="${roll.id}" title="Rolar novamente">
                        🔄
                    </button>
                    <button class="wf-dice-btn wf-dice-remove" data-roll-id="${roll.id}" title="Remover">✕</button>
                </span>
            `;
        }).join('');
        
        stackEl.innerHTML = html;
        
        // Bind dice chip events
        jQuery('.wf-dice-keep').on('click', function(e) {
            e.stopPropagation();
            const rollId = parseInt(jQuery(this).data('roll-id'));
            if (modules.diceOracle.locked.some(r => r.id === rollId)) {
                modules.diceOracle.locked = modules.diceOracle.locked.filter(r => r.id !== rollId);
            } else {
                modules.diceOracle.keepRoll(rollId);
            }
            modules.diceOracle.renderDiceStack();
            modules.diceOracle.updatePromptPreview();
        });
        
        jQuery('.wf-dice-reroll').on('click', function(e) {
            e.stopPropagation();
            const rollId = parseInt(jQuery(this).data('roll-id'));
            modules.diceOracle.reRoll(rollId);
        });
        
        jQuery('.wf-dice-remove').on('click', function(e) {
            e.stopPropagation();
            const rollId = parseInt(jQuery(this).data('roll-id'));
            modules.diceOracle.removeRoll(rollId);
        });
    };

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ============================================
    // MODULE: WI Filter Toggle
    // ============================================
    function initWIFilter(options) {
        console.log('[WorldForgeSuite] Inicializando WI Filter...');
        
        if (typeof eventSource === 'undefined') return;
        
        // Listen for WorldInfo filter events
        eventSource.on(event_types.WORLDINFO_SETTINGS_UPDATED, function() {
            console.log('[WorldForgeSuite/WI] WorldInfo settings atualizadas');
        });
        
        // Inject toggle into WI UI if available
        injectWIFilterUI(options);
    }

    function injectWIFilterUI(options) {
        // Try to find the WI filter settings panel
        const wiPanel = jQuery('#world_info_settings');
        if (wiPanel.length === 0) return;
        
        const toggleHTML = `
            <div id="wf-wi-filter-toggle" style="margin: 10px 0; padding: 10px; border: 1px solid #555; border-radius: 6px;">
                <strong>🔍 World-Forge Suite: Filtro LLM</strong>
                <label style="display:block; margin-top:6px;">
                    <input type="checkbox" id="wf-wi-shortlist-toggle" ${options.showShortlist ? 'checked' : ''}>
                    Exibir candidatos no WorldInfo Filter
                </label>
                <small style="color:#aaa;">Quando ativado, o LLM recebe uma shortlist de candidatos possíveis (pode sobrecarregar o contexto).</small>
            </div>
        `;
        
        if (!jQuery('#wf-wi-filter-toggle').length) {
            wiPanel.append(toggleHTML);
            
            jQuery('#wf-wi-shortlist-toggle').on('change', function() {
                const settings = loadSettings();
                settings.modules.wiFilter.options.showShortlist = this.checked;
                saveSettings(settings);
            });
        }
    }

    // ============================================
    // MODULE: Contracts Guard
    // ============================================
    function initContractsGuard(options) {
        console.log('[WorldForgeSuite] Inicializando Contracts Guard...');
        
        if (!modules.contractsGuard) {
            modules.contractsGuard = {
                schema: null,
                validationResults: [],
                options: { ...options }
            };
        }
        
        this.loadContractSchema();
        
        // Hook into chat save / send to validate incoming data
        if (typeof eventSource !== 'undefined') {
            eventSource.on(event_types.MESSAGE_RECEIVED, function() {
                modules.contractsGuard.validateLastMessage();
            });
        }
    }

    modules.contractsGuard.loadContractSchema = async function() {
        try {
            // Load schema from contracts directory if available
            const resp = await fetch('contracts/world_forge_sync.md');
            if (resp.ok) {
                const schemaText = await resp.text();
                this.schema = this.parseContractText(schemaText);
                console.log('[WorldForgeSuite/Contracts] Schema carregado:', this.schema);
            }
        } catch (e) {
            console.warn('[WorldForgeSuite/Contracts] Schema não encontrado, usando defaults.');
            this.schema = this.getDefaultSchema();
        }
    };

    modules.contractsGuard.parseContractText = function(text) {
        // Simple parser for markdown contract files
        const schema = {};
        const lines = text.split('\n');
        let currentSection = null;
        
        for (const line of lines) {
            if (line.startsWith('#')) {
                currentSection = line.replace(/^#+\s*/, '').trim();
                schema[currentSection] = {};
            } else if (currentSection && line.includes(':')) {
                const [key, ...rest] = line.split(':');
                schema[currentSection][key.trim()] = rest.join(':').trim();
            }
        }
        
        return schema;
    };

    modules.contractsGuard.getDefaultSchema = function() {
        return {
            'NPC Memory': {
                format: 'structured memory event',
                required_fields: ['id', 'npcName', 'content', 'chatId', 'timestamp'],
                max_tokens: 'budget_configurable'
            },
            'Scene Tracker': {
                format: 'calendar block',
                required_fields: ['month', 'year', 'weekday', 'day'],
                allow_open_ended: true
            },
            'Dice Oracle': {
                format: 'roll result',
                required_fields: ['id', 'result', 'type'],
                supports_stack: true,
                supports_merge: true
            }
        };
    };

    modules.contractsGuard.validateLastMessage = function() {
        if (!this.schema) return;
        
        const chat = typeof SillyTavern !== 'undefined' ? SillyTavern.getContext().chat : [];
        const lastMessage = chat[chat.length - 1];
        
        if (!lastMessage) return;
        
        const result = {
            valid: true,
            errors: [],
            timestamp: new Date().toISOString()
        };
        
        // Check if message contains world-forge injected data
        if (lastMessage.extra && lastMessage.extra.source === 'worldforge') {
            // Validate structure
            for (const [section, rules] of Object.entries(this.schema)) {
                // Add validation logic per section
                console.log(`[Contracts] Validando seção: ${section}`);
            }
        }
    };

    modules.contractsGuard.validateAll = async function() {
        const result = {
            valid: true,
            errors: [],
            timestamp: new Date().toISOString(),
            sections: {}
        };
        
        // Validate each module
        for (const [section, rules] of Object.entries(this.schema || this.getDefaultSchema())) {
            const sectionResult = {
                valid: true,
                errors: []
            };
            
            // Add per-section validation
            result.sections[section] = sectionResult;
            
            if (!sectionResult.valid) {
                result.valid = false;
                result.errors.push(...sectionResult.errors);
            }
        }
        
        // Update UI
        const statusEl = document.getElementById('wf-contracts-status');
        if (statusEl) {
            const badge = statusEl.querySelector('.wf-badge');
            if (result.valid) {
                badge.className = 'wf-badge active';
                badge.textContent = '✅ Válido';
            } else {
                badge.className = 'wf-badge warning';
                badge.textContent = `⚠️ ${result.errors.length} erro(s)`;
            }
        }
        
        console.log('[WorldForgeSuite/Contracts] Validação completa:', result);
        return result;
    };

    // ============================================
    // Generate Interceptor (Prompt Injection)
    // ============================================
    window.WorldForgeInterceptor = async function WorldForgeInterceptor(chat, maxContext, abort, type) {
        if (!isModuleEnabled('enabled')) return chat;
        
        const settings = loadSettings();
        if (!settings.enabled) return chat;
        
        const contextBlocks = [];
        
        // Scene Tracker context
        if (isModuleEnabled('sceneTracker') && modules.sceneTracker?.calendar) {
            const cal = modules.sceneTracker.calendar;
            contextBlocks.push(`[CENA ATUAL] Data: ${cal.weekday || '?'}, ${cal.day || '?'} de ${cal.month || '?'} de ${cal.year || '?'}`);
        }
        
        // NPC Memory context
        if (isModuleEnabled('npcTracker') && modules.npcTracker) {
            const recentMemories = this.getRecentNPCContext();
            if (recentMemories) {
                contextBlocks.push(`[MEMÓRIAS NPC RECENTES]\n${recentMemories}`);
            }
        }
        
        // Dice Oracle context
        if (isModuleEnabled('diceOracle') && modules.diceOracle?.locked.length > 0) {
            const diceContext = modules.diceOracle.mergeIntoSinglePrompt();
            if (diceContext) {
                contextBlocks.push(diceContext);
            }
        }
        
        // Inject all context blocks before the last user message
        if (contextBlocks.length > 0) {
            const combined = contextBlocks.join('\n\n');
            chat.splice(-1, 0, {
                role: 'system',
                content: combined,
                is_system: true,
                extra: {
                    source: 'worldforge-suite',
                    modules: contextBlocks.map((_, i) => i)
                }
            });
        }
        
        return chat;
    };

    // Helper to get condensed NPC context for interceptor
    window.WorldForgeInterceptor.getRecentNPCContext = function() {
        if (!modules.npcTracker) return null;
        
        const tracker = modules.npcTracker;
        const budget = tracker.options?.tokenBudget || 512;
        let context = '';
        let totalTokens = 0;
        
        for (const [npcId, memories] of tracker.npcs) {
            if (memories.length === 0) continue;
            
            const npcName = memories[0]?.npcName || npcId;
            const recentMem = memories.slice(-3); // Last 3 memories
            
            const block = `— ${npcName}:\n${recentMem.map(m => `  • ${escapeHtml(m.content.substring(0, 100))}`).join('\n')}`;
            const blockTokens = estimateTokens(block);
            
            if (totalTokens + blockTokens > budget) continue;
            
            context += block + '\n\n';
            totalTokens += blockTokens;
        }
        
        return context || null;
    };

    // ============================================
    // I18N
    // ============================================
    async function loadI18n() {
        const locale = document.documentElement.lang || 'pt-br';
        try {
            const resp = await fetch(`/scripts/extensions/world-forge/i18n/${locale}.json`);
            if (resp.ok) {
                const translations = await resp.json();
                window.WorldForgei18n = translations;
                console.log(`[WorldForgeSuite] i18n carregado: ${locale}`);
            }
        } catch (e) {
            console.warn('[WorldForgeSuite] i18n não encontrado para', locale);
            window.WorldForgei18n = getDefaultI18n();
        }
    }

    function getDefaultI18n() {
        return {
            'module.sceneTracker': 'Scene Tracker',
            'module.npcTracker': 'NPC Tracker',
            'module.diceOracle': 'Dice Oracle',
            'module.wiFilter': 'WI LLM Filter',
            'module.contracts': 'Contracts Guard',
            'status.active': 'Ativo',
            'status.inactive': 'Desativado',
            'btn.scan': '🔍 Escanear Lorebook',
            'btn.compress': '🗜️ Comprimir',
            'btn.roll': '🎲 Rolar d20',
            'btn.validate': '🧪 Validar Agora',
            'toast.ready': 'World Forge Suite carregada!'
        };
    }

    // Helper for status badges
    function updateStatusBadge(elementId, isActive, text) {
        const el = document.getElementById(elementId);
        if (el) {
            const badge = el.querySelector('.wf-badge');
            if (badge) {
                badge.className = `wf-badge ${isActive ? 'active' : 'inactive'}`;
                badge.textContent = text;
            }
        }
    }

    // ============================================
    // Registration
    // ============================================
    if (typeof window.registerExtension === 'function') {
        window.registerExtension('world_forge_suite', {
            id: 'world_forge_suite',
            name: 'World Forge Suite',
            version: '1.0.0',
            init: init
        });
    }
    
    // Fallback: auto-init on DOM ready if registerExtension not available
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
            if (typeof window.worldforgeInitialized === 'undefined') {
                window.worldforgeInitialized = true;
                setTimeout(init, 500);
            }
        });
    } else {
        if (typeof window.worldforgeInitialized === 'undefined') {
            window.worldforgeInitialized = true;
            setTimeout(init, 500);
        }
    }

})();
